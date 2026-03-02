import { ResumeV2 } from "@/types/resume-schema-v2";

export const productManagerExample: ResumeV2 = {
    "resumeId": "product-manager-example",
    "schemaVersion": "2.0",
    "templateId": "modern",
    "metadata": {
        "createdAt": "2024-01-01T00:00:00.000Z",
        "updatedAt": "2024-01-01T00:00:00.000Z"
    },
    "design": {
        "accentColor": "#0F766E",
        "fontFamily": "Inter, sans-serif",
        "fontSize": 10.5
    },
    "sections": [
        {
            "id": "contact",
            "type": "contact",
            "order": 0,
            "name": "Marcus Johnson",
            "email": "marcus.johnson@email.com",
            "phone": "(212) 555-0147",
            "location": "New York, NY",
            "linkedin": "linkedin.com/in/marcusjohnsonpm"
        },
        {
            "id": "summary",
            "type": "summary",
            "order": 1,
            "content": "Product Manager with 8+ years driving 0-to-1 product launches scaling platforms to 10M+ users. Increased revenue by $12M through data-driven roadmap decisions. Expert at aligning engineers, designers, and stakeholders around a unified product vision."
        },
        {
            "id": "experience",
            "type": "experience",
            "order": 2,
            "items": [
                {
                    "id": "e1",
                    "role": "Senior Product Manager",
                    "company": "Airbnb",
                    "location": "New York, NY",
                    "startDate": "2020-04",
                    "endDate": "Present",
                    "bullets": [
                        "Led instant booking feature launch driving $8M incremental revenue in Q1 2023.",
                        "Managed team of 14 engineers, 3 designers, and 2 data scientists.",
                        "Achieved 94% of OKR targets across 6 consecutive quarters.",
                        "Reduced host onboarding drop-off by 38% through A/B-tested UX improvements."
                    ]
                },
                {
                    "id": "e2",
                    "role": "Product Manager",
                    "company": "Spotify",
                    "location": "New York, NY",
                    "startDate": "2017-08",
                    "endDate": "2020-03",
                    "bullets": [
                        "Owned podcast discovery product serving 40M+ monthly active users.",
                        "Shipped recommendation engine increasing podcast consumption by 27%.",
                        "Coordinated 6 international engineering teams across 3 continents."
                    ]
                },
                {
                    "id": "e3",
                    "role": "Associate Product Manager",
                    "company": "Google",
                    "location": "Mountain View, CA",
                    "startDate": "2015-07",
                    "endDate": "2017-07",
                    "bullets": [
                        "Supported Google Maps local search ranking improvements for 1B+ users.",
                        "Ran 40+ A/B tests synthesized into quarterly strategy presentations."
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
                    "school": "Columbia Business School",
                    "degree": "MBA, Product & Strategy",
                    "date": "2015-05",
                    "honors": "Dean's List"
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
                    "label": "Product",
                    "skills": [
                        "Roadmap Planning",
                        "OKRs",
                        "A/B Testing",
                        "User Research",
                        "PRDs"
                    ]
                },
                {
                    "id": "s2",
                    "label": "Analytics",
                    "skills": [
                        "SQL",
                        "Mixpanel",
                        "Amplitude",
                        "Looker",
                        "Tableau"
                    ]
                },
                {
                    "id": "s3",
                    "label": "Tools",
                    "skills": [
                        "Jira",
                        "Figma",
                        "Notion",
                        "Linear",
                        "Confluence"
                    ]
                }
            ]
        }
    ]
};
