/**
 * Unified template exports.
 *
 * Previously this file maintained a separate registry of 3 templates.
 * Now it re-exports from the canonical templateEngine so all consumers
 * (editor, PDF export, template picker) share a single source of truth.
 */

export {
    getTemplate,
    listTemplates,
    registerTemplate,
    getAvailableTemplateIds,
    AVAILABLE_TEMPLATES,
} from "@/lib/pdf/templateEngine";

export type { TemplateEntry } from "@/lib/pdf/templateEngine";
export type { TemplateConfig, TemplateTheme, TemplateLayout, TemplateCategory } from "@/types/template-types";

// Individual component exports retained for backward compatibility
export { default as ClassicTemplate } from "./ClassicTemplate";
export { default as ModernTemplate } from "./ModernTemplate";
export { default as MinimalTemplate } from "./MinimalTemplate";
