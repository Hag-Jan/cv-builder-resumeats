import React from "react";
import type { ResumeV2 } from "@/types/resume-schema-v2";
import type {
    ExperienceSectionV2,
    EducationSectionV2,
    SkillsSectionV2,
    ProjectsSectionV2,
    LanguagesSectionV2,
    CertificatesSectionV2,
    ContactSectionV2,
    CustomSectionV2,
    SummarySection,
} from "@/types/resume-schema-v2";
import {
    ContactHeaderComponent,
    SummarySectionComponent,
    ExperienceSectionComponent,
    EducationSectionComponent,
    SkillsSectionComponent,
    ProjectsSectionComponent,
    LanguagesSectionComponent,
    CertificationsSectionComponent,
    SectionTitle,
} from "@/components/resume-sections";

export interface ThemeConfig {
    accentColor: string;
    fontFamily: string;
    headingCase?: "upper" | "normal";
    headingSize?: "L" | "M" | "S";
    /** Sidebar background colour — defaults to dark accent */
    sidebarBackground?: string;
    sidebarTextColor?: string;
}

export interface SidebarLeftLayoutProps {
    resume: ResumeV2;
    theme: ThemeConfig;
    /** Width of the dark sidebar in px — defaults to 240 */
    sidebarWidth?: number;
    className?: string;
}

const SIDEBAR_SECTION_TYPES = [
    "skills",
    "languages",
    "certificates",
    "awards",
    "interests",
    "courses",
    "references",
    "custom",
];

/**
 * SidebarLeftLayout — dark-coloured sidebar on the left, white main content on the right.
 * This is the "Prism-style" layout used by designs with a contrasting sidebar.
 *
 * ATS safety note: Two-column layouts score slightly lower (~15/25 for layout) vs single (25/25).
 * The DOM order is: sidebar (skills/contact) → main (experience/education), which means ATS
 * parsers see contact info and skills first, then the main narrative. This is acceptable because
 * contact + skills are short and parsing continues linearly into experience.
 */
export function SidebarLeftLayout({
    resume,
    theme,
    sidebarWidth = 240,
    className = "",
}: SidebarLeftLayoutProps) {
    const {
        accentColor,
        fontFamily,
        headingCase = "upper",
        headingSize = "S",
        sidebarBackground,
        sidebarTextColor = "#ffffff",
    } = theme;

    const bgColor = sidebarBackground || accentColor;
    const sorted = [...resume.sections].sort((a, b) => a.order - b.order);

    const contact = sorted.find((s) => s.type === "contact") as ContactSectionV2 | undefined;
    const summary = sorted.find((s) => s.type === "summary") as SummarySection | undefined;
    const mainSections = sorted.filter((s) => !SIDEBAR_SECTION_TYPES.includes(s.type) && s.type !== "contact" && s.type !== "summary");
    const sidebarSections = sorted.filter((s) => SIDEBAR_SECTION_TYPES.includes(s.type));

    const sectionTheme = { accentColor, fontFamily, headingCase, headingSize };
    const darkTheme = { accentColor: sidebarTextColor, fontFamily, headingCase, headingSize: "S" as const };

    return (
        <div
            className={`bg-white text-gray-900 flex min-h-full ${className}`}
            style={{ fontFamily }}
        >
            {/* ── Dark Sidebar ── */}
            <div
                className="shrink-0 py-8 px-5 flex flex-col gap-6"
                style={{
                    width: `${sidebarWidth}px`,
                    backgroundColor: bgColor,
                    color: sidebarTextColor,
                }}
            >
                {/* Contact in sidebar */}
                {contact && (
                    <ContactHeaderComponent
                        section={contact}
                        theme={{
                            accentColor: sidebarTextColor,
                            fontFamily,
                            align: "left",
                            showInitialsAvatar: true,
                            darkBackground: true,
                        }}
                    />
                )}

                <div className="w-full h-px opacity-20" style={{ backgroundColor: sidebarTextColor }} />

                {/* Sidebar sections */}
                {sidebarSections.map((section) => {
                    switch (section.type) {
                        case "skills":
                            return (
                                <SkillsSectionComponent
                                    key={section.id}
                                    section={section as SkillsSectionV2}
                                    theme={{ ...darkTheme, pillStyle: "plain", darkBackground: true }}
                                />
                            );
                        case "languages":
                            return (
                                <LanguagesSectionComponent
                                    key={section.id}
                                    section={section as LanguagesSectionV2}
                                    theme={{ ...darkTheme, darkBackground: true }}
                                />
                            );
                        case "certificates":
                            return (
                                <CertificationsSectionComponent
                                    key={section.id}
                                    section={section as CertificatesSectionV2}
                                    theme={{ ...darkTheme, darkBackground: true }}
                                />
                            );
                        case "custom": {
                            const custom = section as CustomSectionV2;
                            return (
                                <div key={section.id}>
                                    <p
                                        className="text-[9px] font-black uppercase tracking-[0.18em] mb-2 opacity-40"
                                        style={{ color: sidebarTextColor }}
                                    >
                                        {custom.title}
                                    </p>
                                    <div className="space-y-1">
                                        {custom.content.map((line, i) => (
                                            <p key={i} className="text-[10px] leading-snug opacity-70" style={{ color: sidebarTextColor }}>{line}</p>
                                        ))}
                                    </div>
                                </div>
                            );
                        }
                        default:
                            return null;
                    }
                })}
            </div>

            {/* ── White Main Content ── */}
            <div className="flex-1 min-w-0 py-8 px-7 space-y-4">
                {/* Summary floats at top of main content */}
                {summary && (
                    <div className="mb-2">
                        <SectionTitle label="Summary" accentColor={accentColor} size={headingSize} headingCase={headingCase} />
                        <SummarySectionComponent section={summary} theme={{ accentColor }} />
                    </div>
                )}

                {mainSections.map((section) => {
                    switch (section.type) {
                        case "experience":
                            return (
                                <ExperienceSectionComponent
                                    key={section.id}
                                    section={section as ExperienceSectionV2}
                                    theme={sectionTheme}
                                />
                            );
                        case "education":
                            return (
                                <EducationSectionComponent
                                    key={section.id}
                                    section={section as EducationSectionV2}
                                    theme={sectionTheme}
                                />
                            );
                        case "projects":
                            return (
                                <ProjectsSectionComponent
                                    key={section.id}
                                    section={section as ProjectsSectionV2}
                                    theme={sectionTheme}
                                />
                            );
                        default:
                            return null;
                    }
                })}
            </div>
        </div>
    );
}
