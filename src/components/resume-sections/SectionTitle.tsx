import React from "react";

export type HeadingSize = "L" | "M" | "S";
export type HeadingCase = "upper" | "normal";
export type DividerStyle = "line" | "bar" | "none";

interface SectionTitleProps {
    label: string;
    accentColor: string;
    size?: HeadingSize;
    headingCase?: HeadingCase;
    divider?: DividerStyle;
    className?: string;
}

/**
 * Shared section heading component used by all templates.
 * Supports size/case/divider variants so each template can style it differently
 * while keeping the same semantic HTML structure for ATS compatibility.
 */
export function SectionTitle({
    label,
    accentColor,
    size = "M",
    headingCase = "upper",
    divider = "line",
    className = "",
}: SectionTitleProps) {
    const fontSize =
        size === "L" ? "text-base" : size === "S" ? "text-[10px]" : "text-xs";
    const displayLabel =
        headingCase === "upper" ? label.toUpperCase() : label;

    return (
        <div className={`flex items-center gap-3 mb-3 mt-6 first:mt-0 ${className}`}>
            {divider === "bar" && (
                <div
                    className="w-1 h-5 rounded-sm shrink-0"
                    style={{ backgroundColor: accentColor }}
                />
            )}
            <h2
                className={`${fontSize} font-black tracking-tight shrink-0`}
                style={{ color: accentColor }}
            >
                {displayLabel}
            </h2>
            {divider === "line" && (
                <div className="flex-grow h-px bg-gray-100" />
            )}
        </div>
    );
}
