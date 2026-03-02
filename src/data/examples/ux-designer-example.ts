import { ResumeV2 } from "@/types/resume-schema-v2";

export const uxDesignerExample: ResumeV2 = {
    "resumeId": "ux-designer-example",
    "schemaVersion": "2.0",
    "templateId": "minimal-pro",
    "metadata": {
        "createdAt": "2024-01-01T00:00:00.000Z",
        "updatedAt": "2024-01-01T00:00:00.000Z"
    },
    "design": {
        "accentColor": "#0D9488",
        "fontFamily": "Inter, sans-serif",
        "fontSize": 10.5
    },
    "sections": [
        {
            "id": "contact",
            "type": "contact",
            "order": 0,
            "name": "Aiko Nakamura",
            "email": "aiko.nakamura@email.com",
            "phone": "(503) 555-0174",
            "location": "Portland, OR",
            "linkedin": "linkedin.com/in/aikonakamuradesign"
        },
        {
            "id": "summary",
            "type": "summary",
            "order": 1,
            "content": "Senior UX Designer with 7+ years crafting intuitive digital products for 10M+ users. Led end-to-end design on mobile apps achieving 4.8 App Store ratings. Expertise in design systems, accessibility WCAG 2.1 AA, and data-informed design decisions."
        },
        {
            "id": "experience",
            "type": "experience",
            "order": 2,
            "items": [
                {
                    "id": "e1",
                    "role": "Senior UX Designer",
                    "company": "Figma",
                    "location": "Portland, OR",
                    "startDate": "2021-01",
                    "endDate": "Present",
                    "bullets": [
                        "Led redesign of component library UI reducing user task completion time by 28%.",
                        "Built design system with 400+ components used by 60+ product teams.",
                        "Conducted 80+ user interviews informing 3 major product launches.",
                        "Improved accessibility from 74% to 100% WCAG 2.1 AA compliance across core flows."
                    ]
                },
                {
                    "id": "e2",
                    "role": "UX Designer",
                    "company": "Nike Digital",
                    "location": "Portland, OR",
                    "startDate": "2018-03",
                    "endDate": "2020-12",
                    "bullets": [
                        "Designed mobile checkout flow reducing cart abandonment by 22%.",
                        "Created responsive design system adopted across Nike.com and 4 sub-brands.",
                        "Ran moderated usability studies with 120+ participants across 3 countries."
                    ]
                },
                {
                    "id": "e3",
                    "role": "UI/UX Designer",
                    "company": "Wieden+Kennedy",
                    "location": "Portland, OR",
                    "startDate": "2016-06",
                    "endDate": "2018-02",
                    "bullets": [
                        "Designed digital campaign experiences for Coca-Cola and Delta Airlines.",
                        "Produced interactive prototypes in Figma and InVision for client presentations."
                    ]
                }
            ]
        },
        {
            "id": "education",
            "type": "education",
            "order": 3,
            "items": [
                {
                    "id": "edu1",
                    "school": "Rhode Island School of Design",
                    "degree": "B.F.A. Graphic Design & Interaction Design",
                    "date": "2016-05",
                    "honors": "Distinction"
                }
            ]
        },
        {
            "id": "skills",
            "type": "skills",
            "order": 4,
            "categories": [
                {
                    "id": "s1",
                    "label": "Design",
                    "skills": [
                        "Figma",
                        "Sketch",
                        "Adobe XD",
                        "Principle",
                        "Framer"
                    ]
                },
                {
                    "id": "s2",
                    "label": "Research",
                    "skills": [
                        "User Interviews",
                        "Usability Testing",
                        "Card Sorting",
                        "Journey Mapping"
                    ]
                },
                {
                    "id": "s3",
                    "label": "Technical",
                    "skills": [
                        "HTML/CSS",
                        "Design Systems",
                        "WCAG 2.1 AA",
                        "Storybook",
                        "Zeplin"
                    ]
                }
            ]
        },
        {
            "id": "projects",
            "type": "projects",
            "order": 5,
            "items": [
                {
                    "id": "p1",
                    "name": "DesignBase — Free Component Library",
                    "description": "Open-source Figma component library with 600+ accessible components. 12,000+ community duplicates.",
                    "techStack": [
                        "Figma",
                        "Auto Layout",
                        "Tokens"
                    ]
                }
            ]
        }
    ]
};
