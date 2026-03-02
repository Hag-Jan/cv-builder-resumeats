import { ResumeV2 } from "@/types/resume-schema-v2";

export const marketingSpecialistExample: ResumeV2 = {
    "resumeId": "marketing-specialist-example",
    "schemaVersion": "2.0",
    "templateId": "brijr-minimal",
    "metadata": {
        "createdAt": "2024-01-01T00:00:00.000Z",
        "updatedAt": "2024-01-01T00:00:00.000Z"
    },
    "design": {
        "accentColor": "#7C3AED",
        "fontFamily": "Inter, sans-serif",
        "fontSize": 10.5
    },
    "sections": [
        {
            "id": "contact",
            "type": "contact",
            "order": 0,
            "name": "Priya Patel",
            "email": "priya.patel@email.com",
            "phone": "(310) 555-0182",
            "location": "Los Angeles, CA",
            "linkedin": "linkedin.com/in/priyapatelmarketing"
        },
        {
            "id": "summary",
            "type": "summary",
            "order": 1,
            "content": "Growth Marketing Manager with 6+ years scaling B2C brands from $1M to $50M ARR. Managed $4M+ annual ad spend across Google, Meta, and TikTok with average ROAS of 4.2x. Expert in performance marketing, SEO, and content strategy."
        },
        {
            "id": "experience",
            "type": "experience",
            "order": 2,
            "items": [
                {
                    "id": "e1",
                    "role": "Growth Marketing Manager",
                    "company": "Glossier",
                    "location": "Los Angeles, CA",
                    "startDate": "2021-02",
                    "endDate": "Present",
                    "bullets": [
                        "Scaled paid social from $400K to $2.4M annual spend maintaining 4.1x ROAS.",
                        "Led SEO overhaul increasing organic traffic by 210% and 18 new first-page rankings.",
                        "Built influencer program generating $3.2M attributed revenue in 12 months.",
                        "Managed team of 5 specialists and 3 agency partners across paid, organic, and CRM."
                    ]
                },
                {
                    "id": "e2",
                    "role": "Digital Marketing Specialist",
                    "company": "Allbirds",
                    "location": "San Francisco, CA",
                    "startDate": "2018-09",
                    "endDate": "2021-01",
                    "bullets": [
                        "Managed Google Ads with $800K annual budget achieving 3.8x ROAS.",
                        "Launched email automation improving repeat purchase rate by 34%.",
                        "Ran 60+ A/B tests lifting conversion rate from 2.1% to 3.8%."
                    ]
                },
                {
                    "id": "e3",
                    "role": "Marketing Coordinator",
                    "company": "Revolve",
                    "location": "Los Angeles, CA",
                    "startDate": "2017-06",
                    "endDate": "2018-08",
                    "bullets": [
                        "Supported social strategy growing Instagram from 800K to 1.4M followers.",
                        "Coordinated 12 influencer partnerships resulting in $420K tracked revenue."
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
                    "school": "UCLA",
                    "degree": "B.S. Marketing & Communications",
                    "date": "2017-05",
                    "gpa": "3.7"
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
                    "label": "Paid Media",
                    "skills": [
                        "Google Ads",
                        "Meta Ads",
                        "TikTok Ads",
                        "Pinterest Ads",
                        "Programmatic"
                    ]
                },
                {
                    "id": "s2",
                    "label": "Analytics",
                    "skills": [
                        "Google Analytics 4",
                        "Mixpanel",
                        "Triple Whale",
                        "Looker",
                        "SQL"
                    ]
                },
                {
                    "id": "s3",
                    "label": "Tools",
                    "skills": [
                        "HubSpot",
                        "Klaviyo",
                        "Semrush",
                        "Figma",
                        "Notion"
                    ]
                }
            ]
        }
    ]
};
