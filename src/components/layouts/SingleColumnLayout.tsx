import React from "react";
import type { ResumeV2 } from "@/types/resume-schema-v2";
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
import type { ExperienceSectionV2, EducationSectionV2, SkillsSectionV2, ProjectsSectionV2, LanguagesSectionV2, CertificatesSectionV2, SummarySection, ContactSectionV2, CustomSectionV2 } from "@/types/resume-schema-v2";

export interface ThemeConfig {
    accentColor: string;
    fontFamily: string;
    headingCase?: "upper" | "normal";
    headingSize?: "L" | "M" | "S";
    bulletStyle?: "dot" | "dash" | "square" | "none";
}

export interface SingleColumnLayoutProps {
    resume: ResumeV2;
    theme: ThemeConfig;
    /** Override section order — defaults to resume.sections order */
    sectionOrder?: string[];
    className?: string;
}

/**
 * SingleColumnLayout — wraps all shared section components into a clean
 * single-column layout. Fully ATS safe: linear DOM order, semantic HTML.
 *
 * Templates that use this layout just provide a theme config and optionally
 * a custom sectionOrder array.
 */
export function SingleColumnLayout({
    resume,
    theme,
    className = "",
}: SingleColumnLayoutProps) {
    const { accentColor, fontFamily, headingCase = "upper", headingSize = "M", bulletStyle = "dot" } = theme;

    const sorted = [...resume.sections].sort((a, b) => a.order - b.order);

    const sectionTheme = { accentColor, fontFamily, headingCase, headingSize, bulletStyle };

    return (
        <div
            className={`bg-white text-gray-900 ${className}`}
            style={{ fontFamily }}
        >
            {sorted.map((section) => {
                switch (section.type) {
                    case "contact":
                        return (
                            <ContactHeaderComponent
                                key={section.id}
                                section={section as ContactSectionV2}
                                theme={{ accentColor, fontFamily }}
                                className="mb-6"
                            />
                        );

                    case "summary":
                        return (
                            <div key={section.id} className="mb-4">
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
                                className="mb-4"
                            />
                        );

                    case "education":
                        return (
                            <EducationSectionComponent
                                key={section.id}
                                section={section as EducationSectionV2}
                                theme={sectionTheme}
                                className="mb-4"
                            />
                        );

                    case "skills":
                        return (
                            <SkillsSectionComponent
                                key={section.id}
                                section={section as SkillsSectionV2}
                                theme={sectionTheme}
                                className="mb-4"
                            />
                        );

                    case "projects":
                        return (
                            <ProjectsSectionComponent
                                key={section.id}
                                section={section as ProjectsSectionV2}
                                theme={sectionTheme}
                                className="mb-4"
                            />
                        );

                    case "languages":
                        return (
                            <LanguagesSectionComponent
                                key={section.id}
                                section={section as LanguagesSectionV2}
                                theme={sectionTheme}
                                className="mb-4"
                            />
                        );

                    case "certificates":
                        return (
                            <CertificationsSectionComponent
                                key={section.id}
                                section={section as CertificatesSectionV2}
                                theme={sectionTheme}
                                className="mb-4"
                            />
                        );

                    case "custom": {
                        const custom = section as CustomSectionV2;
                        return (
                            <div key={section.id} className="mb-4">
                                <SectionTitle label={custom.title} accentColor={accentColor} size={headingSize} headingCase={headingCase} />
                                <div className="space-y-1">
                                    {custom.content.map((line, i) => (
                                        <p key={i} className="text-[11.5px] text-gray-600 leading-snug">{line}</p>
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
}
