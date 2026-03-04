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
}

export interface TwoColumnLayoutProps {
    resume: ResumeV2;
    theme: ThemeConfig;
    /** Width of the sidebar in px — defaults to 220 */
    sidebarWidth?: number;
    /** Sidebar is on the right instead of left */
    sidebarRight?: boolean;
    className?: string;
}

// Which sections go to main content vs sidebar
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

const MAIN_SECTION_TYPES = [
    "summary",
    "experience",
    "education",
    "projects",
    "publications",
    "organisations",
];

/**
 * TwoColumnLayout — renders a sidebar + main content layout.
 * Uses shared section components for consistent, ATS-safe output.
 *
 * ATS safety: DOM order always puts main content first (contact → summary → experience),
 * then sidebar (skills, languages, etc.). Visual order is achieved via CSS flex-row.
 * This means ATS parsers reading top-to-bottom get the most important content first.
 */
export function TwoColumnLayout({
    resume,
    theme,
    sidebarWidth = 220,
    sidebarRight = false,
    className = "",
}: TwoColumnLayoutProps) {
    const {
        accentColor,
        fontFamily,
        headingCase = "upper",
        headingSize = "M",
    } = theme;

    const sorted = [...resume.sections].sort((a, b) => a.order - b.order);

    const contact = sorted.find((s) => s.type === "contact") as ContactSectionV2 | undefined;
    const mainSections = sorted.filter((s) => MAIN_SECTION_TYPES.includes(s.type));
    const sidebarSections = sorted.filter((s) => SIDEBAR_SECTION_TYPES.includes(s.type));

    const sectionTheme = { accentColor, fontFamily, headingCase, headingSize };

    const sidebarEl = (
        <div
            className="shrink-0 py-6 px-5 space-y-4"
            style={{
                width: `${sidebarWidth}px`,
                backgroundColor: `${accentColor}08`,
                borderLeft: sidebarRight ? "none" : `1px solid ${accentColor}18`,
                borderRight: sidebarRight ? `1px solid ${accentColor}18` : "none",
            }}
        >
            {sidebarSections.map((section) => {
                switch (section.type) {
                    case "skills":
                        return (
                            <SkillsSectionComponent
                                key={section.id}
                                section={section as SkillsSectionV2}
                                theme={{ ...sectionTheme, pillStyle: "outline" }}
                            />
                        );
                    case "languages":
                        return (
                            <LanguagesSectionComponent
                                key={section.id}
                                section={section as LanguagesSectionV2}
                                theme={sectionTheme}
                            />
                        );
                    case "certificates":
                        return (
                            <CertificationsSectionComponent
                                key={section.id}
                                section={section as CertificatesSectionV2}
                                theme={sectionTheme}
                            />
                        );
                    case "custom": {
                        const custom = section as CustomSectionV2;
                        return (
                            <div key={section.id}>
                                <SectionTitle label={custom.title} accentColor={accentColor} size="S" headingCase={headingCase} />
                                <div className="space-y-1 mt-1">
                                    {custom.content.map((line, i) => (
                                        <p key={i} className="text-[10.5px] text-gray-600 leading-snug">{line}</p>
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
    );

    const mainEl = (
        <div className="flex-1 min-w-0 py-6 px-6 space-y-4">
            {mainSections.map((section) => {
                switch (section.type) {
                    case "summary":
                        return (
                            <div key={section.id}>
                                <SectionTitle label="Summary" accentColor={accentColor} size={headingSize} headingCase={headingCase} />
                                <SummarySectionComponent section={section as SummarySection} theme={{ accentColor }} />
                            </div>
                        );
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
    );

    return (
        <div
            className={`bg-white text-gray-900 ${className}`}
            style={{ fontFamily }}
        >
            {/* Contact header spans full width */}
            {contact && (
                <ContactHeaderComponent
                    section={contact}
                    theme={{ accentColor, fontFamily }}
                    className="px-6 py-6 border-b border-gray-100"
                />
            )}

            {/* Two-column body — sidebar on left or right */}
            <div className={`flex ${sidebarRight ? "flex-row-reverse" : "flex-row"}`}>
                {sidebarEl}
                {mainEl}
            </div>
        </div>
    );
}
