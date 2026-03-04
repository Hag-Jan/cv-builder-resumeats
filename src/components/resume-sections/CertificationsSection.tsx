import React from "react";
import type { CertificatesSectionV2 as CertificatesSection } from "@/types/resume-schema-v2";
import { formatDate } from "@/lib/utils/date-formatter";
import { SectionTitle, type HeadingSize, type HeadingCase } from "./SectionTitle";

export interface CertificationsSectionProps {
    section: CertificatesSection;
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
 * Shared Certifications section. h3 for cert name, plain text issuer + date.
 */
export function CertificationsSectionComponent({
    section,
    theme,
    hideTitle = false,
    className = "",
}: CertificationsSectionProps) {
    const { accentColor, headingCase = "upper", headingSize = "M", darkBackground = false } = theme;

    if (!section.items || section.items.length === 0) return null;

    const textColor = darkBackground ? "text-white/80" : "text-gray-900";
    const mutedColor = darkBackground ? "text-white/60" : "text-gray-500";
    const accentText = darkBackground ? "text-white/70" : "";

    return (
        <div className={className}>
            {!hideTitle && (
                <SectionTitle
                    label="Certifications"
                    accentColor={accentColor}
                    size={headingSize}
                    headingCase={headingCase}
                />
            )}
            <div className="space-y-3">
                {section.items.map((item) => (
                    <div key={item.id}>
                        <div className="flex justify-between items-baseline gap-2 flex-wrap">
                            <h3 className={`text-[12px] font-bold tracking-tight ${textColor}`}>
                                {item.name}
                            </h3>
                            <time className={`text-[10px] font-semibold shrink-0 whitespace-nowrap ${mutedColor}`}>
                                {formatDate(item.date)}
                            </time>
                        </div>
                        {item.issuer && (
                            <p
                                className={`text-[11px] font-semibold ${accentText}`}
                                style={darkBackground ? {} : { color: accentColor }}
                            >
                                {item.issuer}
                            </p>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
}
