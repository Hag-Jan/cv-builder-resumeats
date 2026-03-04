import React from "react";
import type { SummarySection } from "@/types/resume-schema-v2";

export interface SummarySectionProps {
    section: SummarySection;
    theme: {
        accentColor: string;
        fontFamily?: string;
    };
    className?: string;
}

/**
 * Shared Summary / Professional Profile section.
 * Plain paragraph text — maximally ATS-parseable.
 */
export function SummarySectionComponent({
    section,
    theme,
    className = "",
}: SummarySectionProps) {
    if (!section.content || section.content.trim().length === 0) return null;

    return (
        <div className={className}>
            <p className="text-[12px] text-gray-600 leading-relaxed">
                {section.content}
            </p>
        </div>
    );
}
