import React from "react";
import type { ProjectsSectionV2 as ProjectsSection } from "@/types/resume-schema-v2";
import { SectionTitle, type HeadingSize, type HeadingCase } from "./SectionTitle";

export interface ProjectsSectionProps {
    section: ProjectsSection;
    theme: {
        accentColor: string;
        headingCase?: HeadingCase;
        headingSize?: HeadingSize;
        bulletStyle?: "dot" | "dash" | "square" | "none";
    };
    hideTitle?: boolean;
    className?: string;
}

/**
 * Shared Projects section. Uses h3 for project names, semantic markup throughout.
 */
export function ProjectsSectionComponent({
    section,
    theme,
    hideTitle = false,
    className = "",
}: ProjectsSectionProps) {
    const {
        accentColor,
        headingCase = "upper",
        headingSize = "M",
        bulletStyle = "dot",
    } = theme;

    if (!section.items || section.items.length === 0) return null;

    const bulletMark =
        bulletStyle === "dash" ? "–" : bulletStyle === "none" ? "" : "•";

    return (
        <div className={className}>
            {!hideTitle && (
                <SectionTitle
                    label="Projects"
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
                                {item.name}
                            </h3>
                            {item.link && (
                                <span className="text-[10px] font-medium shrink-0" style={{ color: accentColor }}>
                                    {item.link.replace(/^https?:\/\/(www\.)?/, "")}
                                </span>
                            )}
                        </div>
                        {item.techStack && item.techStack.length > 0 && (
                            <p className="text-[10px] text-gray-400 uppercase tracking-tight mt-0.5 mb-1">
                                {item.techStack.join(" · ")}
                            </p>
                        )}
                        {item.description && (
                            <p className="text-[11.5px] text-gray-600 leading-snug mb-1">
                                {item.description}
                            </p>
                        )}
                        {item.bullets && item.bullets.length > 0 && (
                            <ul className="space-y-1">
                                {item.bullets.map((bullet, i) => (
                                    <li key={i} className="text-[11.5px] text-gray-600 leading-snug flex gap-2">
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
