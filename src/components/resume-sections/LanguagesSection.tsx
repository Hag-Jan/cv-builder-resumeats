import React from "react";
import type { LanguagesSectionV2 as LanguagesSection } from "@/types/resume-schema-v2";
import { SectionTitle, type HeadingSize, type HeadingCase } from "./SectionTitle";

export interface LanguagesSectionProps {
    section: LanguagesSection;
    theme: {
        accentColor: string;
        headingCase?: HeadingCase;
        headingSize?: HeadingSize;
        darkBackground?: boolean;
    };
    hideTitle?: boolean;
    className?: string;
}

/**
 * Shared Languages section. Plain text list — fully ATS parseable.
 */
export function LanguagesSectionComponent({
    section,
    theme,
    hideTitle = false,
    className = "",
}: LanguagesSectionProps) {
    const { accentColor, headingCase = "upper", headingSize = "M", darkBackground = false } = theme;

    if (!section.items || section.items.length === 0) return null;

    const textColor = darkBackground ? "text-white/80" : "text-gray-700";
    const mutedColor = darkBackground ? "text-white/50" : "text-gray-400";

    return (
        <div className={className}>
            {!hideTitle && (
                <SectionTitle
                    label="Languages"
                    accentColor={accentColor}
                    size={headingSize}
                    headingCase={headingCase}
                />
            )}
            <div className="flex flex-wrap gap-x-6 gap-y-2">
                {section.items.map((item) => (
                    <div key={item.id} className="flex items-center gap-1.5">
                        <span className={`text-[11px] font-semibold ${textColor}`}>
                            {item.language}
                        </span>
                        {item.proficiency && (
                            <span className={`text-[10px] ${mutedColor}`}>
                                ({item.proficiency})
                            </span>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
}
