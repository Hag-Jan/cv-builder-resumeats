"use client";

import React, { createContext, useContext, useEffect, useState, useCallback, useRef, useMemo } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { db } from "@/lib/firebase.client";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { v4 as uuidv4 } from "uuid";
import { nanoid } from "nanoid";

// Import Schema v2
import type { ResumeV2, ResumeSectionV2, ResumeDesignSettings } from "@/types/resume-schema-v2";
import { migrateV1toV2, isV1Resume } from "@/lib/schema/migrate-v1-to-v2";

interface ResumeContextType {
    resume: ResumeV2 | null;
    loading: boolean;
    updateSection: (sectionId: string, updater: ResumeSectionV2 | ((prev: ResumeSectionV2) => ResumeSectionV2)) => void;
    updateSections: (newSections: ResumeSectionV2[]) => void;
    addSection: (type: ResumeSectionV2["type"]) => void;
    removeSection: (id: string) => void;
    saveResume: () => Promise<void>;
    updateTemplate: (templateId: ResumeV2["templateId"]) => void;
    updateDesign: (settings: Partial<ResumeDesignSettings>) => void;
    loadResume: (incoming: ResumeV2) => void;
    togglePublic: (isPublic: boolean) => Promise<void>;
    lastUpdate: number;
}

const ResumeContext = createContext<ResumeContextType | null>(null);

export const useResume = () => {
    const context = useContext(ResumeContext);
    if (!context) throw new Error("useResume must be used within a ResumeProvider");
    return context;
};

const INITIAL_RESUME_V2: ResumeV2 = {
    resumeId: "",
    schemaVersion: "2.0",
    templateId: "classic",
    metadata: {
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
    },
    sections: [
        { id: "summary", type: "summary", order: 0, content: "" },
        { id: "contact", type: "contact", order: 1, name: "", email: "" },
        { id: "edu", type: "education", order: 2, items: [] },
        { id: "exp", type: "experience", order: 3, items: [] },
        { id: "projects", type: "projects", order: 4, items: [] },
        { id: "skills", type: "skills", order: 5, categories: [] },
    ],
};

export const ResumeProvider = ({ children }: { children: React.ReactNode }) => {
    const { user } = useAuth();
    const [resume, setResumeState] = useState<ResumeV2 | null>(null);
    /**
     * resumeRef provides a synchronous, up-to-date look at the resume state.
     * This is CRITICAL for asynchronous operations like saveResume, where
     * the standard 'resume' state from a closure might be stale.
     */
    const resumeRef = useRef<ResumeV2 | null>(null);
    const [loading, setLoading] = useState(true);

    /**
     * lastUpdateRef tracks the timestamp of the most recent LOCAL modification.
     * We use this to prevent asynchronous Firestore saves from rehydrating 
     * the UI with old data if the user has typed something newer while 
     * the network request was in flight.
     */
    const lastUpdateRef = useRef<number>(0);

    const setResume = useCallback((updater: ResumeV2 | null | ((prev: ResumeV2 | null) => ResumeV2 | null)) => {
        const next = typeof updater === "function" ? updater(resumeRef.current) : updater;
        resumeRef.current = next;
        setResumeState(next);
    }, []);

    // Cleanup function for corrupted resume data
    const cleanResumeData = useCallback((resume: any): ResumeV2 => {
        return {
            ...resume,
            sections: resume.sections?.map((section: any) => {
                if (section.type === "experience") {
                    return {
                        ...section,
                        items: (section.items || []).filter((item: any) =>
                            (item.role && item.role.trim() !== "") ||
                            (item.company && item.company.trim() !== "")
                        )
                    };
                }
                if (section.type === "skills") {
                    return {
                        ...section,
                        categories: (section.categories || []).filter((cat: any) =>
                            cat.label && cat.label.trim() !== "" &&
                            cat.skills && cat.skills.length > 0 &&
                            cat.skills[0] !== cat.label
                        )
                    };
                }
                if (section.type === "education") {
                    return {
                        ...section,
                        items: (section.items || []).filter((item: any) =>
                            item.school && item.school.trim() !== ""
                        )
                    };
                }
                return section;
            }) || []
        };
    }, []);

    // Load Resume
    useEffect(() => {
        if (!user) {
            setLoading(false);
            return;
        }

        const loadResume = async () => {
            try {
                const docRef = doc(db, "resumes", user.uid);
                const docSnap = await getDoc(docRef);

                if (docSnap.exists()) {
                    const data = docSnap.data();

                    // Handle Migration v1 -> v2
                    if (isV1Resume(data)) {
                        console.log("Migrating resume from v1 to v2...");
                        const migrated = migrateV1toV2(data);
                        setResume(cleanResumeData(migrated));
                    } else {
                        const resumeData = data as ResumeV2;
                        // Granular cleanup for corrupted data (e.g. Jan Walker's)
                        if (resumeData && resumeData.sections) {
                            resumeData.sections = resumeData.sections.map((section: any) => {
                                if (section.type === "experience") {
                                    return {
                                        ...section,
                                        items: (section.items || []).filter((item: any) =>
                                            item.role?.trim() && item.company?.trim()
                                        )
                                    };
                                }
                                if (section.type === "education") {
                                    return {
                                        ...section,
                                        items: (section.items || []).filter((item: any) => {
                                            const school = item.school || "";
                                            const degree = item.degree || "";
                                            // Remove obviously fake/test entries
                                            return school.length > 2 &&
                                                !school.toLowerCase().includes("harverd") &&
                                                degree.length > 1 &&
                                                degree.toLowerCase() !== "it";
                                        })
                                    };
                                }
                                if (section.type === "skills") {
                                    return {
                                        ...section,
                                        categories: (section.categories || []).filter((cat: any) =>
                                            cat.label?.trim() && Array.isArray(cat.skills) &&
                                            cat.skills.length > 0 &&
                                            !cat.skills[0].includes("Full-Stack Java")
                                        )
                                    };
                                }
                                if (section.type === "summary") {
                                    const badPhrases = ["inter ak", "performance test", "TEST_FOCUS", "autosave", "inter ak"];
                                    const isBad = badPhrases.some(p => section.content?.includes(p));
                                    return { ...section, content: isBad ? "" : section.content };
                                }
                                return section;
                            }) || [];
                        }

                        setResume(resumeData);
                    }
                } else {
                    const newResume: any = {
                        ...INITIAL_RESUME_V2,
                        resumeId: user.uid,
                        sections: INITIAL_RESUME_V2.sections.map(s => ({ ...s })),
                        shareSlug: nanoid(8),
                        isPublic: false,
                        viewCount: 0,
                    };
                    setResume(newResume);
                }
            } catch (error) {
                console.error("Error loading resume:", error);
            } finally {
                setLoading(false);
            }
        };

        loadResume();
    }, [user, setResume]);

    const updateSection = useCallback((sectionId: string, updater: ResumeSectionV2 | ((prev: ResumeSectionV2) => ResumeSectionV2)) => {
        const now = Date.now();
        lastUpdateRef.current = now;

        setResume((prev) => {
            if (!prev) return null;
            let changed = false;
            const newSections = prev.sections.map((s) => {
                if (s.id !== sectionId) return s;
                const next = typeof updater === "function" ? updater(s) : updater;

                // Shallow equality check to avoid redundant renders
                if (JSON.stringify(s) === JSON.stringify(next)) return s;

                changed = true;
                console.log(`[ResumeContext] Section Update (${s.type}:${sectionId}) keystroke captured`);
                return next;
            });

            if (!changed) return prev;

            return {
                ...prev,
                sections: newSections,
                metadata: { ...prev.metadata, updatedAt: new Date(now).toISOString() }
            };
        });
    }, [setResume]);

    const updateSections = useCallback((newSections: ResumeSectionV2[]) => {
        const now = Date.now();
        lastUpdateRef.current = now;
        setResume(prev => prev ? {
            ...prev,
            sections: newSections,
            metadata: { ...prev.metadata, updatedAt: new Date(now).toISOString() }
        } : prev);
    }, [setResume]);

    const addSection = useCallback((type: ResumeSectionV2["type"]) => {
        setResume((prev) => {
            if (!prev) return null;
            const maxOrder = prev.sections.reduce((max, s) => Math.max(max, s.order), -1);
            const newSection: ResumeSectionV2 = {
                id: uuidv4(),
                type,
                order: maxOrder + 1,
                ...(type === "experience" ? { items: [] } : {}),
                ...(type === "education" ? { items: [] } : {}),
                ...(type === "skills" ? { categories: [] } : {}),
                ...(type === "projects" ? { items: [] } : {}),
                ...(type === "custom" ? { title: "New Section", content: [] } : {}),
                ...(type === "contact" ? { name: "", email: "" } : {}),
                ...(type === "summary" ? { content: "" } : {}),
            } as ResumeSectionV2;

            return { ...prev, sections: [...prev.sections, newSection] };
        });
    }, [setResume]);

    const removeSection = useCallback((id: string) => {
        setResume((prev) => {
            if (!prev) return null;
            return { ...prev, sections: prev.sections.filter(s => s.id !== id) };
        });
    }, [setResume]);

    const saveResume = useCallback(async () => {
        const currentResume = resumeRef.current;
        if (!currentResume || !user) return;

        const startTime = Date.now();
        const toSave: ResumeV2 = {
            ...currentResume,
            metadata: { ...currentResume.metadata, updatedAt: new Date(startTime).toISOString() }
        };

        // 1. Fallback to LocalStorage immediately
        try {
            localStorage.setItem(`resume_backup_${user.uid}`, JSON.stringify(toSave));
        } catch (e) {
            console.warn("LocalStorage save failed:", e);
        }

        // 2. Deep copy and sanitize (avoid heavy JSON.parse(JSON.stringify) on main thread)
        // We can do a simpler shallow copy + deep map for sections
        const sanitized = {
            ...currentResume,
            sections: currentResume.sections.map((section: any) => {
                const s = { ...section };
                if (s.type === 'contact') {
                    if (typeof s.email === 'string') s.email = s.email.trim();
                    if (typeof s.phone === 'string') s.phone = s.phone.trim();
                    if (typeof s.linkedin === 'string') s.linkedin = s.linkedin.trim();
                    if (typeof s.github === 'string') s.github = s.github.trim();
                    if (typeof s.website === 'string') s.website = s.website.trim();
                } else if (s.type === 'summary') {
                    if (typeof s.content === 'string') s.content = s.content.trim();
                } else if (s.type === 'experience' || s.type === 'education' || s.type === 'projects') {
                    if (Array.isArray(s.items)) {
                        s.items = s.items.map((item: any) => {
                            const newItem = { ...item };
                            if (typeof newItem.company === 'string') newItem.company = newItem.company.trim();
                            if (typeof newItem.school === 'string') newItem.school = newItem.school.trim();
                            if (typeof newItem.role === 'string') newItem.role = newItem.role.trim();
                            if (typeof newItem.degree === 'string') newItem.degree = newItem.degree.trim();
                            if (typeof newItem.name === 'string') newItem.name = newItem.name.trim(); // for projects
                            if (typeof newItem.startDate === 'string') newItem.startDate = newItem.startDate.trim();
                            if (typeof newItem.endDate === 'string') newItem.endDate = newItem.endDate.trim();
                            if (typeof newItem.date === 'string') newItem.date = newItem.date.trim(); // for education
                            return newItem;
                        });
                    }
                }
                return s;
            })
        };

        try {
            console.log("[Autosave] Save Start...");
            await setDoc(doc(db, "resumes", user.uid), sanitized);
            console.log(`[Autosave] Save Success (duration: ${Date.now() - startTime}ms)`);

            // Only update local state if no newer local changes happened during the save.
            if (lastUpdateRef.current <= startTime) {
                setResume(prev => {
                    if (!prev) return prev;
                    return { ...prev, metadata: toSave.metadata };
                });
            } else if (process.env.NODE_ENV === "development") {
                console.warn("[Autosave] Prevented DB rehydration: newer local changes detected.");
            }
        } catch (error) {
            console.error("[Autosave] Save Error:", error);
            throw error;
        }
    }, [user, setResume]);

    const updateTemplate = useCallback((templateId: ResumeV2["templateId"]) => {
        const now = Date.now();
        lastUpdateRef.current = now;
        const prev = resumeRef.current;
        if (!prev) return;
        const next: ResumeV2 = {
            ...prev,
            templateId,
            metadata: { ...prev.metadata, updatedAt: new Date(now).toISOString() }
        };
        resumeRef.current = next;
        setResumeState(next);
    }, []);

    const loadResume = useCallback((incoming: ResumeV2) => {
        const now = Date.now();
        lastUpdateRef.current = now;
        const cleaned = cleanResumeData(incoming);
        const stamped: ResumeV2 = {
            ...cleaned,
            metadata: { ...cleaned.metadata, updatedAt: new Date(now).toISOString() }
        };
        setResume(stamped);
    }, [setResume, cleanResumeData]);

    const updateDesign = useCallback((settings: Partial<ResumeDesignSettings>) => {
        const now = Date.now();
        lastUpdateRef.current = now;
        setResume((prev) => {
            if (!prev) return null;
            return {
                ...prev,
                design: { ...prev.design, ...settings },
                metadata: { ...prev.metadata, updatedAt: new Date(now).toISOString() }
            };
        });
    }, [setResume]);

    const togglePublic = useCallback(async (isPublic: boolean) => {
        const currentResume = resumeRef.current;
        if (!currentResume || !user) return;
        // Ensure shareSlug exists
        const slug = (currentResume as any).shareSlug || nanoid(8);
        setResume((prev: any) => prev ? { ...prev, isPublic, shareSlug: slug } : null);
        try {
            const docRef = doc(db, "resumes", user.uid);
            await setDoc(docRef, { isPublic, shareSlug: slug }, { merge: true });
            // Also update public index for lookup by slug
            const slugRef = doc(db, "resume_slugs", slug);
            await setDoc(slugRef, { uid: user.uid, isPublic }, { merge: true });
        } catch (e) {
            console.error("[togglePublic] Error:", e);
        }
    }, [user, setResume]);

    // Restore Backup on mount
    useEffect(() => {
        if (typeof window === 'undefined') return;
        const backupKey = user ? `resume_backup_${user.uid}` : 'resume_backup_anon';
        const backup = localStorage.getItem(backupKey);

        if (backup && !resumeRef.current) {
            try {
                const parsed = JSON.parse(backup);
                console.log("Restored resume from local backup");
                setResume(parsed);
                setLoading(false);
            } catch (e) {
                console.error("Failed to parse local backup:", e);
            }
        }
    }, [user, setResume]);

    const contextValue = useMemo(() => ({
        resume,
        loading,
        updateSection,
        updateSections,
        addSection,
        removeSection,
        lastUpdate: lastUpdateRef.current,
        saveResume,
        updateTemplate,
        updateDesign,
        loadResume,
        togglePublic,
    }), [resume, loading, updateSection, updateSections, addSection, removeSection, saveResume, updateTemplate, updateDesign, loadResume, togglePublic]);


    return (
        <ResumeContext.Provider value={contextValue}>
            {children}
        </ResumeContext.Provider>
    );
};
