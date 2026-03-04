import { NextRequest, NextResponse } from "next/server";
import { extractResumeText } from "@/lib/ats/ats-analyzer";
import { ResumeV2 } from "@/types/resume-schema-v2";

export async function POST(req: NextRequest) {
    try {
        const { resume, jobDescription }: { resume: ResumeV2, jobDescription: string } = await req.json();

        if (!resume || !jobDescription) {
            return NextResponse.json({ error: "Resume and Job Description are required" }, { status: 400 });
        }

        const resumeText = extractResumeText(resume);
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

        const data = await response.json();
        const content = data.content?.[0]?.text || '';
        const responseData = JSON.parse(content.replace(/```json\n?|```/g, '').trim());

        return NextResponse.json(responseData);
    } catch (error) {
        console.error("Match Analyzer Error:", error);
        return NextResponse.json({
            error: "Failed to analyze match",
            details: error instanceof Error ? error.message : String(error)
        }, { status: 500 });
    }
}
