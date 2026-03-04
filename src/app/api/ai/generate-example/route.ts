import { NextRequest, NextResponse } from "next/server";
import { ResumeV2 } from "@/types/resume-schema-v2";

export async function POST(req: NextRequest) {
  try {
    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "AI API Key not configured. Please add ANTHROPIC_API_KEY to your environment." },
        { status: 500 }
      );
    }

    const body = await req.json();
    const role: string = body?.role?.trim();
    const templateId: string = body?.templateId || "professional-classic";

    if (!role) {
      return NextResponse.json(
        { error: "A job role is required to generate a resume example." },
        { status: 400 }
      );
    }

    if (role.length > 120) {
      return NextResponse.json(
        { error: "Role description is too long. Please limit to 120 characters." },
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
          max_tokens: 3000,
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
    const rawText = data.content?.[0]?.text || '';

    // Strip any accidental markdown fences
    const cleaned = rawText.replace(/^```json\s*/i, "").replace(/```\s*$/, "").trim();

    let resume: ResumeV2;
    try {
      resume = JSON.parse(cleaned);
    } catch {
      console.error("JSON parse error. Raw response:", rawText.substring(0, 500));
      return NextResponse.json(
        { error: "AI returned malformed JSON. Please try again." },
        { status: 500 }
      );
    }

    // Basic structural validation
    if (
      resume.schemaVersion !== "2.0" ||
      !Array.isArray(resume.sections) ||
      resume.sections.length < 4
    ) {
      return NextResponse.json(
        { error: "Generated resume failed schema validation. Please try again." },
        { status: 500 }
      );
    }

    return NextResponse.json({ resume });

  } catch (error) {
    console.error("Generate Example Error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "An unexpected error occurred." },
      { status: 500 }
    );
  }
}
