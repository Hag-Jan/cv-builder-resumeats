import { ResumeV2 } from "@/types/resume-schema-v2";

export const projectManagerExample: ResumeV2 = {
    "resumeId": "project-manager-example",
    "schemaVersion": "2.0",
    "templateId": "executive-classic",
    "metadata": {
        "createdAt": "2024-01-01T00:00:00.000Z",
        "updatedAt": "2024-01-01T00:00:00.000Z"
    },
    "design": {
        "accentColor": "#3730A3",
        "fontFamily": "Georgia, serif",
        "fontSize": 10.5
    },
    "sections": [
        {
            "id": "contact",
            "type": "contact",
            "order": 0,
            "name": "Rachel Torres",
            "email": "rachel.torres@email.com",
            "phone": "(312) 555-0129",
            "location": "Chicago, IL",
            "linkedin": "linkedin.com/in/racheltorrespmp"
        },
        {
            "id": "summary",
            "type": "summary",
            "order": 1,
            "content": "PMP-certified Project Manager with 9+ years delivering complex enterprise programs on time and under budget. Managed portfolios exceeding $25M across healthcare, fintech, and SaaS. Consistent record of 95%+ on-time delivery across 30+ projects."
        },
        {
            "id": "experience",
            "type": "experience",
            "order": 2,
            "items": [
                {
                    "id": "e1",
                    "role": "Senior Project Manager",
                    "company": "Deloitte",
                    "location": "Chicago, IL",
                    "startDate": "2019-03",
                    "endDate": "Present",
                    "bullets": [
                        "Led $14M ERP implementation for Fortune 500 healthcare client, delivered 3 weeks early.",
                        "Managed cross-functional team of 28 across 4 time zones with zero critical escalations.",
                        "Introduced Agile ceremonies reducing scope creep incidents by 62%.",
                        "Achieved 97% client satisfaction score across 6 consecutive quarterly reviews."
                    ]
                },
                {
                    "id": "e2",
                    "role": "Project Manager",
                    "company": "JPMorgan Chase",
                    "location": "Chicago, IL",
                    "startDate": "2016-05",
                    "endDate": "2019-02",
                    "bullets": [
                        "Managed regulatory compliance program across 12 business units with $8M budget.",
                        "Delivered payment processing upgrade serving 4M+ daily transactions 8% under budget.",
                        "Implemented PMO governance framework adopted across 3 departments."
                    ]
                },
                {
                    "id": "e3",
                    "role": "Associate Project Manager",
                    "company": "Accenture",
                    "location": "Chicago, IL",
                    "startDate": "2014-07",
                    "endDate": "2016-04",
                    "bullets": [
                        "Coordinated 5 concurrent projects totaling $3.2M for retail and logistics clients.",
                        "Maintained project dashboards and risk registers for executive steering committee."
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
                    "school": "Northwestern University",
                    "degree": "B.S. Industrial Engineering",
                    "date": "2014-05",
                    "gpa": "3.8"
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
                    "label": "Methodologies",
                    "skills": [
                        "Agile",
                        "Scrum",
                        "Waterfall",
                        "SAFe",
                        "PRINCE2"
                    ]
                },
                {
                    "id": "s2",
                    "label": "Tools",
                    "skills": [
                        "MS Project",
                        "Jira",
                        "Smartsheet",
                        "Confluence",
                        "Monday.com"
                    ]
                },
                {
                    "id": "s3",
                    "label": "Certifications",
                    "skills": [
                        "PMP",
                        "PMI-ACP",
                        "Scrum Master CSM",
                        "ITIL v4"
                    ]
                }
            ]
        }
    ]
};
