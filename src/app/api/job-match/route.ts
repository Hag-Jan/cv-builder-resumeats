import { NextRequest, NextResponse } from "next/server";

const JOB_MATCH_PROMPT = `Compare this resume against this job description.
Return ONLY a JSON object with no explanation:

{
  "matchScore": 0-100 number,
  "matchedKeywords": ["keyword1", "keyword2"],
  "missingKeywords": ["keyword1", "keyword2"],
  "partialMatches": ["keyword1", "keyword2"],
  "topSuggestions": [
    {
      "issue": "short description of issue",
      "fix": "specific actionable fix suggestion"
    }
  ],
  "summaryFeedback": "2-3 sentence overall assessment"
}

RESUME:
{resumeText}

JOB DESCRIPTION:
{jobDescription}`;

export async function POST(request: NextRequest) {
    try {
        const apiKey = process.env.GEMINI_API_KEY;
        if (!apiKey) {
            return NextResponse.json(
                { error: "AI API Key not configured." },
                { status: 500 }
            );
        }

        const { resumeText, jobDescription } = await request.json();

        if (!resumeText || !jobDescription) {
            return NextResponse.json(
                { error: "resumeText and jobDescription are required." },
                { status: 400 }
            );
        }

        const response = await fetch(
            'https://api.anthropic.com/v1/messages',
            {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'x-api-key': process.env.ANTHROPIC_API_KEY!,
                    'anthropic-version': '2023-06-01',
                },
                body: JSON.stringify({
                    model: 'claude-haiku-4-5-20251001',
                    max_tokens: 2000,
                    messages: [
                        {
                            role: 'user',
                            content: prompt
                        }
                    ]
                })
            }
        );

        if (!response.ok) {
            const err = await response.text();
            throw new Error(`Anthropic API error: ${err}`);
        }

        const resultData = await response.json();
        const responseText = resultData.content?.[0]?.text || '';
        const cleaned = responseText.replace(/```json\n?|```/g, "").trim();

        let data: any;
        try {
            data = JSON.parse(cleaned);
        } catch {
            return NextResponse.json(
                { error: "AI returned an invalid response. Please try again." },
                { status: 500 }
            );
        }

        return NextResponse.json(data);
    } catch (error: any) {
        console.error("[job-match] Error:", error);
        return NextResponse.json(
            { error: error.message || "An unexpected error occurred." },
            { status: 500 }
        );
    }
}
