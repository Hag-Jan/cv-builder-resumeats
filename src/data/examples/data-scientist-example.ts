import { ResumeV2 } from "@/types/resume-schema-v2";

export const dataScientistExample: ResumeV2 = {
    "resumeId": "data-scientist-example",
    "schemaVersion": "2.0",
    "templateId": "resumify-modern",
    "metadata": {
        "createdAt": "2024-01-01T00:00:00.000Z",
        "updatedAt": "2024-01-01T00:00:00.000Z"
    },
    "design": {
        "accentColor": "#0F4C81",
        "fontFamily": "Inter, sans-serif",
        "fontSize": 10.5
    },
    "sections": [
        {
            "id": "contact",
            "type": "contact",
            "order": 0,
            "name": "Dr. James Park",
            "email": "james.park@email.com",
            "phone": "(617) 555-0163",
            "location": "Boston, MA",
            "linkedin": "linkedin.com/in/jamesparkds"
        },
        {
            "id": "summary",
            "type": "summary",
            "order": 1,
            "content": "Data Scientist with 6+ years applying machine learning to solve high-impact business problems. Built fraud detection models saving $18M annually. Deep expertise in Python, PyTorch, and distributed computing on Spark. PhD in Applied Mathematics from MIT."
        },
        {
            "id": "experience",
            "type": "experience",
            "order": 2,
            "items": [
                {
                    "id": "e1",
                    "role": "Senior Data Scientist",
                    "company": "PayPal",
                    "location": "Boston, MA",
                    "startDate": "2020-06",
                    "endDate": "Present",
                    "bullets": [
                        "Built real-time fraud detection model reducing fraud losses by $18M annually.",
                        "Designed A/B testing framework processing 50M+ daily transactions with 99.95% uptime.",
                        "Led ML platform migration to Databricks cutting model training time by 70%.",
                        "Mentored 4 junior data scientists and established MLOps best practices."
                    ]
                },
                {
                    "id": "e2",
                    "role": "Data Scientist",
                    "company": "Amazon",
                    "location": "Seattle, WA",
                    "startDate": "2018-01",
                    "endDate": "2020-05",
                    "bullets": [
                        "Developed demand forecasting models for 2M+ SKUs reducing inventory costs by 12%.",
                        "Built NLP pipeline for customer review sentiment across 14 product categories.",
                        "Published internal research on anomaly detection adopted by 3 business units."
                    ]
                },
                {
                    "id": "e3",
                    "role": "ML Research Intern",
                    "company": "Google Brain",
                    "location": "Mountain View, CA",
                    "startDate": "2017-05",
                    "endDate": "2017-08",
                    "bullets": [
                        "Implemented attention mechanism improvements for sequence-to-sequence models.",
                        "Co-authored research paper accepted at NeurIPS 2017 workshop."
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
                    "school": "MIT",
                    "degree": "PhD, Applied Mathematics",
                    "date": "2018-05",
                    "honors": "NSF Graduate Fellowship"
                },
                {
                    "id": "edu2",
                    "school": "UC Berkeley",
                    "degree": "B.S. Statistics & Computer Science",
                    "date": "2013-05",
                    "gpa": "3.95",
                    "honors": "Valedictorian"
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
                    "label": "ML & AI",
                    "skills": [
                        "PyTorch",
                        "TensorFlow",
                        "XGBoost",
                        "Scikit-learn",
                        "Hugging Face"
                    ]
                },
                {
                    "id": "s2",
                    "label": "Data & Cloud",
                    "skills": [
                        "Python",
                        "SQL",
                        "Spark",
                        "Databricks",
                        "AWS SageMaker"
                    ]
                },
                {
                    "id": "s3",
                    "label": "Statistics",
                    "skills": [
                        "Bayesian Inference",
                        "A/B Testing",
                        "Time Series",
                        "NLP",
                        "MLOps"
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
                    "name": "AnomalyNet — Open Source Anomaly Detection",
                    "description": "PyTorch library for time-series anomaly detection. 1,800+ GitHub stars.",
                    "techStack": [
                        "Python",
                        "PyTorch",
                        "NumPy"
                    ]
                }
            ]
        }
    ]
};
