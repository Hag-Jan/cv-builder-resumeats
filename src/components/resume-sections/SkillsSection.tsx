import React from "react";
import type { SkillsSectionV2 as SkillsSection } from "@/types/resume-schema-v2";
import { parseSkillLevel } from "@/lib/utils/skill-parser";
import { SectionTitle, type HeadingSize, type HeadingCase } from "./SectionTitle";

export interface SkillsSectionProps {
    section: SkillsSection;
    theme: {
        accentColor: string;
        headingCase?: HeadingCase;
        headingSize?: HeadingSize;
        /** Visual style for skill pills */
        pillStyle?: "filled" | "outline" | "plain";
        /** If true, renders categories on a dark (sidebar) background */
        darkBackground?: boolean;
    };
    hideTitle?: boolean;
    className?: string;
}

/**
 * Shared Skills section. Skills rendered as text pills — fully parseable by ATS.
 * Supports dark-sidebar mode for two-column templates.
 */
export function SkillsSectionComponent({
    section,
    theme,
    hideTitle = false,
    className = "",
}: SkillsSectionProps) {
    const {
        accentColor,
        headingCase = "upper",
        headingSize = "M",
        pillStyle = "filled",
        darkBackground = false,
    } = theme;

    const allCategories = section.categories.filter((cat) => {
        const cleaned = cat.skills.map((s) => s.trim()).filter(Boolean);
        return cleaned.length > 0;
    });

    if (allCategories.length === 0) return null;

    const pillClass =
        pillStyle === "outline"
            ? "border border-gray-200 text-gray-700 bg-transparent"
            : pillStyle === "plain"
                ? "text-gray-700"
                : darkBackground
                    ? "text-white/80"
                    : "bg-gray-50 border border-gray-100 text-gray-700";

    const pillStyle2 = darkBackground
        ? { backgroundColor: "rgba(255,255,255,0.1)" }
        : {};

    return (
        <div className={className}>
            {!hideTitle && (
                <SectionTitle
                    label="Skills"
                    accentColor={accentColor}
                    size={headingSize}
                    headingCase={headingCase}
                />
            )}
            <div className="space-y-4">
                {allCategories.map((category) => {
                    const cleaned = category.skills.map((s) => s.trim()).filter(Boolean);
                    return (
                        <div key={category.id}>
                            {category.label && category.label !== "Skills" && (
                                <p
                                    className={`text-[9px] font-black uppercase tracking-[0.18em] mb-1.5 ${darkBackground ? "text-white/40" : "text-gray-400"
                                        }`}
                                >
                                    {category.label}
                                </p>
                            )}
                            <div className="flex flex-wrap gap-1.5">
                                {cleaned.map((rawSkill, i) => {
                                    const { name, level } = parseSkillLevel(rawSkill);
                                    return (
                                        <span
                                            key={i}
                                            className={`text-[10px] font-medium px-2 py-0.5 rounded ${pillClass}`}
                                            style={pillStyle2}
                                        >
                                            {name}
                                            {level && (
                                                <span
                                                    className={`ml-1 text-[8px] ${darkBackground ? "text-white/50" : "text-gray-400"
                                                        }`}
                                                >
                                                    {level}
                                                </span>
                                            )}
                                        </span>
                                    );
                                })}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
