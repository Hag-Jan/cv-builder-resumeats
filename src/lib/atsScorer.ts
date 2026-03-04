import type { ResumeV2 as Resume } from "@/types/resume-schema-v2";
import type { TemplateConfig } from "@/types/template-types";

export interface ATSScore {
    total: number;
    grade: "excellent" | "good" | "needs_work" | "poor";
    breakdown: {
        layout: number;      // max 25
        semantics: number;   // max 25
        headings: number;    // max 20
        sections: number;    // max 15
        fonts: number;       // max 15
    };
    warnings: string[];
    passed: boolean;
    badge: "green" | "yellow" | "red";
    badgeLabel: string;
}

/** Maps template IDs to their structural layout type */
const LAYOUT_MAP: Record<string, "single" | "two-column" | "sidebar-left" | "sidebar-right" | "timeline"> = {
    // Single column — highest ATS safety
    "classic": "single",
    "modern": "single",
    "minimal": "single",
    "academic": "single",
    "creative": "single",
    "minimalist": "single",
    "executive": "single",
    "business-modern": "single",
    "business-minimal": "single",
    "nova": "single",
    "brijr-minimal": "single",
    "resumify-modern": "single",
    "universal-formal": "single",
    "resumave-clean": "single",
    "adiian-simple": "single",
    "executive-classic": "single",
    "tech-clean": "single",
    "minimal-pro": "single",
    // Two-column / sidebar
    "prism": "sidebar-left",
    "sidebar-pro": "sidebar-left",
    // Timeline
    "chronicle": "timeline",
};

const SAFE_FONTS = [
    "inter", "arial", "calibri", "helvetica",
    "times", "georgia", "roboto", "lato",
    "garamond", "verdana", "trebuchet", "system-ui",
];

/**
 * Calculates an ATS compatibility score for a given template + resume combination.
 *
 * Scoring breakdown (100 pts total):
 *  - Layout (25):    Single-column = 25, timeline = 20, two-col/sidebar = 15
 *  - Semantics (25): Checks for essential resume sections in the data
 *  - Headings (20):  Always 20 — all templates use semantic h1/h2/h3
 *  - Sections (15):  Standard section names recognized by ATS
 *  - Fonts (15):     Safe ATS fonts that parse reliably
 */
export function calculateATSScore(
    templateId: string,
    resume: Resume,
    templateConfig?: TemplateConfig
): ATSScore {
    const warnings: string[] = [];

    // ── Layout Score ───────────────────────────────────────────
    const layout = LAYOUT_MAP[templateId] || "single";
    let layoutScore = 0;
    if (layout === "single") {
        layoutScore = 25;
    } else if (layout === "timeline") {
        layoutScore = 20;
        // Timeline is largely single-column, very ATS safe
    } else if (layout === "two-column" || layout === "sidebar-left" || layout === "sidebar-right") {
        layoutScore = 15;
        warnings.push("Two-column layouts may confuse older ATS systems. Skills and contact info in the sidebar may not be parsed correctly by all systems.");
    } else {
        layoutScore = 10;
    }

    // ── Semantics Score ────────────────────────────────────────
    // Check which essential sections exist in the resume data
    const sections = resume.sections;
    const hasContact = sections.some((s) => s.type === "contact");
    const hasExperience = sections.some((s) => s.type === "experience");
    const hasEducation = sections.some((s) => s.type === "education");
    const hasSkills = sections.some((s) => s.type === "skills");
    const hasSummary = sections.some((s) => s.type === "summary");

    const semanticScore =
        (hasContact ? 7 : 0) +
        (hasExperience ? 7 : 0) +
        (hasEducation ? 5 : 0) +
        (hasSkills ? 4 : 0) +
        (hasSummary ? 2 : 0);

    if (!hasContact) warnings.push("Missing contact information section.");
    if (!hasExperience) warnings.push("Missing Work Experience section — critical for ATS parsing.");
    if (!hasSkills) warnings.push("Missing Skills section — ATS uses this to match keywords.");

    // ── Headings Score ─────────────────────────────────────────
    // All templates use semantic h1/h2/h3 (enforced by shared components)
    const headingsScore = 20;

    // ── Standard Section Names Score ──────────────────────────
    // ATS parsers recognize standard section labels
    const sectionTypes = sections.map((s) => s.type);
    const recognizedTypes = ["contact", "experience", "education", "skills", "summary", "projects"] as const;
    const hasRecognizedSections = recognizedTypes.some((t) => (sectionTypes as string[]).includes(t));
    const sectionsScore = hasRecognizedSections ? 15 : 8;

    if (!hasRecognizedSections) {
        warnings.push("No standard section types detected. ATS may not recognize your resume structure.");
    }

    // ── Font Safety Score ─────────────────────────────────────
    const fontFamily = (resume.design?.fontFamily || "inter").toLowerCase();
    const isSafeFont = SAFE_FONTS.some((f) => fontFamily.includes(f));
    const fontsScore = isSafeFont ? 15 : 8;

    if (!isSafeFont) {
        warnings.push(`Font "${resume.design?.fontFamily}" may not render correctly in all ATS systems. Consider Inter, Arial, Helvetica, or Georgia.`);
    }

    // ── Total ─────────────────────────────────────────────────
    const total = layoutScore + semanticScore + headingsScore + sectionsScore + fontsScore;
    const clamped = Math.max(0, Math.min(100, total));

    const grade: ATSScore["grade"] =
        clamped >= 90 ? "excellent" :
            clamped >= 70 ? "good" :
                clamped >= 50 ? "needs_work" : "poor";

    const badge: ATSScore["badge"] =
        clamped >= 90 ? "green" :
            clamped >= 70 ? "yellow" : "red";

    const badgeLabel =
        clamped >= 90 ? `ATS ${clamped}` :
            clamped >= 70 ? `ATS ${clamped}` :
                `ATS ${clamped}`;

    return {
        total: clamped,
        grade,
        breakdown: {
            layout: layoutScore,
            semantics: semanticScore,
            headings: headingsScore,
            sections: sectionsScore,
            fonts: fontsScore,
        },
        warnings,
        passed: clamped >= 70,
        badge,
        badgeLabel,
    };
}

/**
 * Quick helper: returns just the numeric ATS score for a template.
 * Uses empty resume skeleton if no resume provided.
 */
export function getTemplateATSScore(templateId: string): number {
    // Cast through unknown to avoid strict union-type checks on the skeleton
    const skeletonResume = {
        id: "skeleton",
        version: 2,
        design: { fontFamily: "Inter, sans-serif" },
        sections: [
            { id: "c1", type: "contact" as const, name: "Name", email: "e@e.com", phone: "", location: "", order: 0 },
            { id: "s1", type: "summary" as const, content: "Summary text", order: 1 },
            { id: "e1", type: "experience" as const, items: [{ id: "ei1", role: "Dev", company: "Co", startDate: "2020-01", bullets: ["Built things"] }], order: 2 },
            { id: "ed1", type: "education" as const, items: [{ id: "edu1", school: "Uni", degree: "BS", date: "2019" }], order: 3 },
            { id: "sk1", type: "skills" as const, categories: [{ id: "cat1", label: "Skills", skills: ["JavaScript"] }], order: 4 },
        ],
    } as unknown as Resume;

    return calculateATSScore(templateId, skeletonResume).total;
}
