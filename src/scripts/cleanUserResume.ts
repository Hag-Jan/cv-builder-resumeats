import { db, auth } from "../lib/firebase.client";
import { doc, getDoc, updateDoc } from "firebase/firestore";

/**
 * cleanUserResume
 * 
 * One-time data migration script to clean up corrupted test data.
 * Designed to be called when a user is logged in.
 */
export async function cleanUserResume() {
    const user = auth.currentUser;
    if (!user) {
        console.error("[Migration] No user logged in. Aborting.");
        return;
    }

    console.log(`[Migration] Starting cleanup for user: ${user.uid} (${user.email})`);

    try {
        const docRef = doc(db, "resumes", user.uid);
        const docSnap = await getDoc(docRef);

        if (!docSnap.exists()) {
            console.error("[Migration] No resume document found for this user.");
            return;
        }

        const resume = docSnap.data();
        let changed = false;

        const testPhrases = ["performance test", "TEST_FOCUS", "autosave cycles"];

        const cleanedSections = (resume.sections || []).map((section: any) => {
            // 1. Experience: Remove items where role is empty or undefined
            if (section.type === "experience") {
                const before = section.items?.length || 0;
                section.items = (section.items || []).filter((item: any) =>
                    item.role && item.role.trim() !== ""
                );
                if (section.items.length !== before) changed = true;
            }

            // 2. Education: Remove items where school is empty or undefined
            if (section.type === "education") {
                const before = section.items?.length || 0;
                section.items = (section.items || []).filter((item: any) =>
                    item.school && item.school.trim() !== ""
                );
                if (section.items.length !== before) changed = true;
            }

            // 3. Skills: Remove empty categories or self-references
            if (section.type === "skills") {
                const before = section.categories?.length || 0;
                section.categories = (section.categories || []).filter((cat: any) => {
                    const hasSkills = cat.skills && cat.skills.length > 0;
                    const isSelfReference = cat.skills?.length === 1 && cat.skills[0] === cat.label;
                    return hasSkills && !isSelfReference;
                });
                if (section.categories.length !== before) changed = true;
            }

            // 4. Summary: Clear if it contains test phrases
            if (section.type === "summary") {
                const content = section.content || "";
                const hasTestPhrase = testPhrases.some(phrase =>
                    content.toLowerCase().includes(phrase.toLowerCase())
                );
                if (hasTestPhrase) {
                    section.content = "";
                    changed = true;
                }
            }

            return section;
        });

        if (changed) {
            console.log("[Migration] Changes detected. Updating Firestore...");
            await updateDoc(docRef, {
                sections: cleanedSections,
                "metadata.updatedAt": new Date().toISOString()
            });
            console.log("[Migration] Update successful.");
        } else {
            console.log("[Migration] No corrupted data found. No changes made.");
        }
    } catch (error) {
        console.error("[Migration] Error during cleanup:", error);
    }
}
