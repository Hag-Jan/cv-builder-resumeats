import React from "react";
import type { ContactSectionV2 as ContactSection } from "@/types/resume-schema-v2";
import { ensureUrlScheme } from "@/lib/utils/date-formatter";

export interface ContactHeaderProps {
    section: ContactSection;
    theme: {
        accentColor: string;
        fontFamily?: string;
        /** Alignment of name/title row */
        align?: "left" | "center" | "right";
        /** Show initials avatar circle (for sidebar templates) */
        showInitialsAvatar?: boolean;
        darkBackground?: boolean;
    };
    className?: string;
}

/**
 * Shared Contact Header. Renders name as <h1>, job title as <p>.
 * Contact details as plain text for ATS parsing.
 */
export function ContactHeaderComponent({
    section,
    theme,
    className = "",
}: ContactHeaderProps) {
    const {
        accentColor,
        align = "left",
        showInitialsAvatar = false,
        darkBackground = false,
    } = theme;

    const initials = section.name
        .split(" ")
        .slice(0, 2)
        .map((n) => n[0])
        .join("");

    const textAlign =
        align === "center"
            ? "text-center"
            : align === "right"
                ? "text-right"
                : "text-left";

    const textColor = darkBackground ? "text-white" : "text-gray-900";
    const mutedColor = darkBackground ? "text-white/70" : "text-gray-500";

    return (
        <div className={`${textAlign} ${className}`}>
            {showInitialsAvatar && (
                <div
                    className="w-14 h-14 rounded-full flex items-center justify-center mb-4 text-white/80 text-lg font-black"
                    style={{ backgroundColor: "rgba(255,255,255,0.15)" }}
                    aria-hidden="true"
                >
                    {initials}
                </div>
            )}

            {/* Semantic h1 — critical for ATS name extraction */}
            <h1
                className={`text-2xl font-black tracking-tight leading-tight ${textColor}`}
            >
                {section.name}
            </h1>

            {/* Job Title */}
            {(section as any).jobTitle && (
                <p
                    className={`text-[11px] font-semibold uppercase tracking-[0.18em] mt-1 ${mutedColor}`}
                >
                    {(section as any).jobTitle}
                </p>
            )}

            {/* Contact Details — plain text for ATS */}
            <div
                className={`flex flex-wrap gap-x-4 gap-y-1 mt-3 text-[10px] font-medium ${mutedColor}`}
            >
                {section.email && <span>{section.email}</span>}
                {section.phone && <span>{section.phone}</span>}
                {section.location && <span>{section.location}</span>}
                {(section as any).linkedin && (
                    <a
                        href={ensureUrlScheme((section as any).linkedin)}
                        className="underline underline-offset-2"
                    >
                        {(section as any).linkedin.replace(/^https?:\/\/(www\.)?linkedin\.com\/in\//, "")}
                    </a>
                )}
                {section.website && (
                    <a
                        href={ensureUrlScheme(section.website)}
                        className="underline underline-offset-2"
                    >
                        {section.website.replace(/^https?:\/\/(www\.)?/, "")}
                    </a>
                )}
                {(section as any).github && (
                    <a
                        href={ensureUrlScheme((section as any).github)}
                        className="underline underline-offset-2"
                    >
                        {(section as any).github.replace(/^https?:\/\/(www\.)?github\.com\//, "")}
                    </a>
                )}
            </div>
        </div>
    );
}
