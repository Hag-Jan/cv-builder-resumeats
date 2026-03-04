// ─────────────────────────────────────────────────────────
// Template system type definitions
// ─────────────────────────────────────────────────────────

export type TemplateLayout =
    | "single"
    | "two-column"
    | "sidebar-left"
    | "sidebar-right"
    | "timeline";

export type TemplateCategory =
    | "professional"
    | "modern"
    | "creative"
    | "minimal"
    | "academic"
    | "executive";

/**
 * Static metadata describing a template.
 * Used by the template picker UI and ATS scorer.
 */
export interface TemplateConfig {
    id: string;
    label: string;
    description: string;
    thumbnail: string;            // relative path to preview image
    supportsPdf: boolean;
    supportsHtmlPreview: boolean;
    /** Structural layout — used by ATS scorer */
    layout?: TemplateLayout;
    /** Visual category — used for filtering in the template picker */
    category?: TemplateCategory;
    /** Pre-computed ATS score (0–100). Populated by atsScorer.ts */
    atsScore?: number;
    /** Whether this template requires a paid plan */
    isPremium?: boolean;
}

/**
 * Theme tokens for a template.
 * Consumed by both HTML preview and PDF render components.
 */
export interface TemplateTheme {
    fontFamily: string;
    fontSize: {
        heading: number;  // px (HTML) or pt (PDF)
        subheading: number;
        body: number;
        small: number;
    };
    colors: {
        primary: string;
        text: string;
        muted: string;
        border: string;
        background: string;
    };
    spacing: {
        section: number;  // gap between sections in px
        item: number;     // gap between items within a section
    };
}
