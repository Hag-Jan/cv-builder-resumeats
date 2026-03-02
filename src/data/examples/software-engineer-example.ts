import { ResumeV2 } from "@/types/resume-schema-v2";

export const softwareEngineerExample: ResumeV2 = {
    "resumeId": "software-engineer-example",
    "schemaVersion": "2.0",
    "templateId": "tech-clean",
    "metadata": {
        "createdAt": "2024-01-01T00:00:00.000Z",
        "updatedAt": "2024-01-01T00:00:00.000Z"
    },
    "design": {
        "accentColor": "#2563EB",
        "fontFamily": "Inter, sans-serif",
        "fontSize": 10.5
    },
    "sections": [
        {
            "id": "contact",
            "type": "contact",
            "order": 0,
            "name": "Sarah Chen",
            "email": "sarah.chen@email.com",
            "phone": "(415) 555-0198",
            "location": "San Francisco, CA",
            "linkedin": "linkedin.com/in/sarahchen"
        },
        {
            "id": "summary",
            "type": "summary",
            "order": 1,
            "content": "Senior Software Engineer with 7+ years architecting scalable web applications on AWS. Led React/Next.js migrations cutting Lighthouse scores from 65 to 98. Expert in TypeScript, microservices, and CI/CD pipelines."
        },
        {
            "id": "experience",
            "type": "experience",
            "order": 2,
            "items": [
                {
                    "id": "e1",
                    "role": "Senior Software Engineer",
                    "company": "Stripe",
                    "location": "San Francisco, CA",
                    "startDate": "2021-03",
                    "endDate": "Present",
                    "bullets": [
                        "Architected React/Next.js frontend improving Lighthouse performance from 65 to 98.",
                        "Migrated Node.js backend to Go microservices, reducing AWS costs by 30%.",
                        "Built GraphQL validation pipeline eliminating 100% of type regressions.",
                        "Mentored 4 junior engineers on API design and TypeScript best practices."
                    ]
                },
                {
                    "id": "e2",
                    "role": "Software Engineer",
                    "company": "DataSync",
                    "location": "Seattle, WA",
                    "startDate": "2018-06",
                    "endDate": "2021-02",
                    "bullets": [
                        "Built Kafka/Python pipelines processing 2M+ events daily with 99.9% uptime.",
                        "Developed React + WebSockets dashboard lifting DAU by 15%.",
                        "Reduced PostgreSQL query latency by 55% through indexing."
                    ]
                },
                {
                    "id": "e3",
                    "role": "Junior Software Engineer",
                    "company": "Accenture",
                    "location": "Austin, TX",
                    "startDate": "2016-07",
                    "endDate": "2018-05",
                    "bullets": [
                        "Delivered 12 REST API endpoints for Fortune 500 insurance client.",
                        "Wrote Jest test suite achieving 88% code coverage."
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
                    "school": "University of Washington",
                    "degree": "B.S. Computer Science",
                    "date": "2016-05",
                    "gpa": "3.9",
                    "honors": "Summa Cum Laude"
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
                    "label": "Languages",
                    "skills": [
                        "TypeScript",
                        "JavaScript",
                        "Python",
                        "Go",
                        "SQL"
                    ]
                },
                {
                    "id": "s2",
                    "label": "Frameworks",
                    "skills": [
                        "React",
                        "Next.js",
                        "Node.js",
                        "GraphQL",
                        "Express"
                    ]
                },
                {
                    "id": "s3",
                    "label": "Tools & Cloud",
                    "skills": [
                        "AWS",
                        "Docker",
                        "Kubernetes",
                        "Redis",
                        "PostgreSQL"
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
                    "name": "OpenMetrics — OSS APM Tool",
                    "description": "Lightweight APM tool with real-time dashboards. 2,400+ GitHub stars.",
                    "techStack": [
                        "TypeScript",
                        "React",
                        "ClickHouse"
                    ]
                }
            ]
        }
    ]
};
