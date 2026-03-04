import React from "react";
import { listTemplates, getTemplate } from "@/lib/pdf/templateEngine";
import { ResumeV2 } from "@/types/resume-schema-v2";
import { getPersonaForTemplate } from "@/components/templates/LiveMiniPreview";
import { A4Page } from "@/components/preview/A4Page";
import { getTemplateATSScore, calculateATSScore } from "@/lib/atsScorer";

interface TemplatePickerProps {
    selectedId: string;
    onSelect: (id: string) => void;
    /** Optionally pass the real resume to compute ATS score against actual content */
    resume?: ResumeV2;
}

// ─────────────────────────────────────────────────────────
// ATS Badge — shows numeric score with colour coding
// 90-100 → green  |  70-89 → yellow  |  <70 → red
// ─────────────────────────────────────────────────────────
function ATSBadge({ templateId, resume }: { templateId: string; resume?: ResumeV2 }) {
    const score = React.useMemo(() => {
        if (resume) {
            return calculateATSScore(templateId, resume).total;
        }
        return getTemplateATSScore(templateId);
    }, [templateId, resume]);

    const color =
        score >= 90
            ? "bg-emerald-500 text-white"
            : score >= 70
                ? "bg-amber-400 text-white"
                : "bg-red-500 text-white";

    const icon =
        score >= 90 ? "✓" : score >= 70 ? "~" : "✗";

    return (
        <div
            className={`absolute top-2 left-2 px-1.5 py-0.5 text-[8px] font-black rounded-full uppercase tracking-tight flex items-center gap-0.5 shadow-sm ${color}`}
            title={`ATS Compatibility Score: ${score}/100`}
        >
            <span>{icon}</span>
            <span>ATS {score}</span>
        </div>
    );
}

// ─────────────────────────────────────────────────────────
// MiniPreview — renders live template scaled to 160px wide
// scale = 160 / 794 = 0.2015
// ─────────────────────────────────────────────────────────
function MiniPreview({ templateId }: { templateId: string }) {
    const template = React.useMemo(() => {
        try { return getTemplate(templateId); } catch { return null; }
    }, [templateId]);

    const resume = React.useMemo(() => getPersonaForTemplate(templateId), [templateId]);

    if (!template?.HtmlComponent) {
        return <div className="w-full h-full bg-slate-50 dark:bg-slate-800" />;
    }

    const { HtmlComponent } = template;
    const scale = 160 / 794;

    return (
        <div className="w-full h-full overflow-hidden relative bg-white">
            <div style={{
                position: "absolute",
                top: 0,
                left: 0,
                width: "794px",
                height: "1123px",
                transformOrigin: "top left",
                transform: `scale(${scale})`,
                pointerEvents: "none",
                overflow: "hidden",
                fontFamily: resume.design?.fontFamily || "Inter, system-ui, sans-serif",
                fontSize: resume.design?.fontSize ? `${resume.design.fontSize}pt` : "10pt",
                lineHeight: "1.5",
                "--entry-space": resume.design?.entrySpace ? `${resume.design.entrySpace}px` : "16px",
            } as React.CSSProperties}>
                <A4Page pageMargins="20mm">
                    <HtmlComponent resume={resume} />
                </A4Page>
            </div>
        </div>
    );
}

// ─────────────────────────────────────────────────────────
// TemplatePicker — horizontal scrollable row of live cards
// ─────────────────────────────────────────────────────────
export function TemplatePicker({ selectedId, onSelect, resume }: TemplatePickerProps) {
    const templates = listTemplates();

    return (
        <div className="space-y-3">
            <h3 className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                Select Template
            </h3>

            <div
                className="flex gap-4 overflow-x-auto pb-4 -mx-1 px-1"
                style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
            >
                {templates.map((template) => {
                    const isSelected = selectedId === template.id;

                    return (
                        <button
                            key={template.id}
                            onClick={() => onSelect(template.id)}
                            className={`
                                flex-shrink-0 w-[160px] text-left transition-all duration-150
                                ${isSelected ? "scale-[1.02]" : "hover:scale-[1.01]"}
                            `}
                        >
                            {/* Live preview thumbnail */}
                            <div className={`
                                relative overflow-hidden rounded-lg border-2 mb-2
                                transition-all duration-150
                                ${isSelected
                                    ? "border-green-500 ring-2 ring-green-500/20 shadow-lg"
                                    : "border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-500"
                                }
                            `}
                                style={{ aspectRatio: "1 / 1.414" }}
                            >
                                <MiniPreview templateId={template.id} />

                                {/* Dynamic ATS Score Badge */}
                                <ATSBadge templateId={template.id} resume={resume} />

                                {/* Selected overlay */}
                                {isSelected && (
                                    <div className="absolute inset-0 bg-green-500/5 flex items-end justify-end p-2">
                                        <div className="bg-green-500 text-white w-6 h-6 rounded-full flex items-center justify-center shadow">
                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                                            </svg>
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Template name */}
                            <p className={`text-[11px] font-semibold truncate leading-tight ${isSelected
                                ? "text-green-600 dark:text-green-400"
                                : "text-slate-700 dark:text-slate-300"
                                }`}>
                                {template.label}
                            </p>
                        </button>
                    );
                })}
            </div>
        </div>
    );
}
