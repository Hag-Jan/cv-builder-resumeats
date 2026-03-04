import React from "react";
import type { EducationSectionV2 as EducationSection } from "@/types/resume-schema-v2";
import { formatDate } from "@/lib/utils/date-formatter";
import { SectionTitle, type HeadingSize, type HeadingCase } from "./SectionTitle";

export interface EducationSectionProps {
    section: EducationSection;
    theme: {
        accentColor: string;
        headingCase?: HeadingCase;
        headingSize?: HeadingSize;
    };
    hideTitle?: boolean;
    className?: string;
}

/**
 * Shared Education section. Uses h3 for institution name, semantic <time> for dates.
 */
export function EducationSectionComponent({
    section,
    theme,
    hideTitle = false,
    className = "",
}: EducationSectionProps) {
    const { accentColor, headingCase = "upper", headingSize = "M" } = theme;

    if (!section.items || section.items.length === 0) return null;

    return (
        <div className={className}>
            {!hideTitle && (
                <SectionTitle
                    label="Education"
                    accentColor={accentColor}
                    size={headingSize}
                    headingCase={headingCase}
                />
            )}
            <div className="space-y-4">
                {section.items.map((item) => (
                    <div key={item.id}>
                        <div className="flex justify-between items-baseline gap-2 flex-wrap">
                            <h3 className="text-[13px] font-bold text-gray-900 tracking-tight">
                                {item.school}
                            </h3>
                            <time className="text-[10px] text-gray-400 font-semibold shrink-0 whitespace-nowrap">
                                {formatDate(item.date)}
                            </time>
                        </div>
                        <p className="text-[11px] text-gray-500 font-medium mt-0.5">
                            {item.degree}
                            {item.location ? `, ${item.location}` : ""}
                        </p>
                        {(item.gpa || item.honors) && (
                            <p className="text-[10px] text-gray-400 italic mt-0.5">
                                {[item.gpa && `GPA: ${item.gpa}`, item.honors]
                                    .filter(Boolean)
                                    .join(" · ")}
                            </p>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
}
