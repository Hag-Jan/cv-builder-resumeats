import React from "react";
import type { ExperienceSectionV2 as ExperienceSection } from "@/types/resume-schema-v2";
import { formatDate } from "@/lib/utils/date-formatter";
import { SectionTitle, type HeadingSize, type HeadingCase } from "./SectionTitle";

export interface ExperienceSectionProps {
    section: ExperienceSection;
    theme: {
        accentColor: string;
        fontFamily?: string;
        headingCase?: HeadingCase;
        headingSize?: HeadingSize;
        /** Bullet marker style */
        bulletStyle?: "dot" | "dash" | "square" | "none";
    };
    /** If true, hides the section heading (e.g. when template renders its own) */
    hideTitle?: boolean;
    className?: string;
}

/**
 * Shared Experience section. ATS safe: uses semantic h3, time, ul, li.
 * All content is plain selectable text — no SVG or images for content.
 */
export function ExperienceSectionComponent({
    section,
    theme,
    hideTitle = false,
    className = "",
}: ExperienceSectionProps) {
    const {
        accentColor,
        headingCase = "upper",
        headingSize = "M",
        bulletStyle = "dot",
    } = theme;

    if (!section.items || section.items.length === 0) return null;

    const bulletMark =
        bulletStyle === "dash"
            ? "–"
            : bulletStyle === "square"
                ? "▪"
                : bulletStyle === "none"
                    ? ""
                    : "•";

    return (
        <div className={className}>
            {!hideTitle && (
                <SectionTitle
                    label="Experience"
                    accentColor={accentColor}
                    size={headingSize}
                    headingCase={headingCase}
                />
            )}
            <div className="space-y-5">
                {section.items.map((item) => (
                    <div key={item.id}>
                        {/* Role + Dates */}
                        <div className="flex justify-between items-baseline gap-2 flex-wrap">
                            <h3 className="text-[13px] font-bold text-gray-900 tracking-tight">
                                {item.role}
                            </h3>
                            <time className="text-[10px] text-gray-400 font-semibold shrink-0 whitespace-nowrap">
                                {formatDate(item.startDate)} – {formatDate(item.endDate || "Present")}
                            </time>
                        </div>
                        {/* Company + Location */}
                        <div className="flex justify-between items-baseline gap-2 mt-0.5 mb-2">
                            <p className="text-[11px] font-semibold" style={{ color: accentColor }}>
                                {item.company}
                                {item.location && (
                                    <span className="text-gray-400 font-normal ml-2">· {item.location}</span>
                                )}
                            </p>
                        </div>
                        {/* Bullets */}
                        {item.bullets && item.bullets.length > 0 && (
                            <ul className="space-y-1">
                                {item.bullets.map((bullet, i) => (
                                    <li
                                        key={i}
                                        className="text-[11.5px] text-gray-600 leading-snug flex gap-2"
                                    >
                                        {bulletMark && (
                                            <span
                                                className="shrink-0 mt-[4px] text-[8px]"
                                                style={{ color: accentColor }}
                                                aria-hidden="true"
                                            >
                                                {bulletMark}
                                            </span>
                                        )}
                                        <span>{bullet}</span>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
}
