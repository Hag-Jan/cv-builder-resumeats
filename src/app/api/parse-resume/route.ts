import { NextRequest, NextResponse } from 'next/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get('file') as File | null;
    const pastedText = formData.get('text') as string | null;

    let resumeText = '';

    if (pastedText && pastedText.trim().length > 0) {
      resumeText = pastedText;
    } else if (file) {
      const bytes = await file.arrayBuffer();
      const buffer = Buffer.from(bytes);

      if (file.name.endsWith('.docx') ||
        file.type.includes('wordprocessingml')) {
        // Use mammoth for DOCX
        const mammoth = await import('mammoth');
        const result = await mammoth.extractRawText({ buffer });
        resumeText = result.value;
      } else if (file.name.endsWith('.pdf') ||
        file.type === 'application/pdf') {
        // Convert PDF buffer to base64 and send to AI vision
        // OR extract text using a raw buffer text scan
        // Simple approach: scan buffer for readable text
        resumeText = extractReadableText(buffer);

        if (resumeText.trim().length < 100) {
          return NextResponse.json(
            { error: 'Could not read PDF. Please use "Paste Text" tab instead — copy all text from your PDF and paste it there.' },
            { status: 400 }
          );
        }
      } else {
        return NextResponse.json(
          { error: 'Please upload a PDF or DOCX file.' },
          { status: 400 }
        );
      }
    } else {
      return NextResponse.json(
        { error: 'No file or text provided.' },
        { status: 400 }
      );
    }

    if (resumeText.trim().length < 50) {
      return NextResponse.json(
        { error: 'Could not extract enough text. Try the Paste Text tab.' },
        { status: 400 }
      );
    }

    // Get AI API key
    const anthropicKey = process.env.ANTHROPIC_API_KEY;

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let parsedData: any = null;

    if (anthropicKey) {
      parsedData = await parseWithAnthropic(resumeText, anthropicKey);
    } else {
      return NextResponse.json(
        { error: 'No AI API key configured. Add ANTHROPIC_API_KEY to .env.local' },
        { status: 500 }
      );
    }

    // Transform to ResumeV2 sections
    const sections = transformToSections(parsedData);
    return NextResponse.json({ sections });

  } catch (error: any) {
    console.error('Parse resume error:', error);
    return NextResponse.json(
      { error: `Failed to parse resume: ${error.message}` },
      { status: 500 }
    );
  }
}

function extractReadableText(buffer: Buffer): string {
  // Extract readable ASCII text from PDF buffer
  const text = buffer.toString('latin1');
  const readable = text
    .replace(/[^\x20-\x7E\n\r\t]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return readable;
}

async function parseWithOpenAI(
  resumeText: string,
  apiKey: string
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
): Promise<any> {
  const response = await fetch(
    'https://api.openai.com/v1/chat/completions',
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        temperature: 0,
        messages: [
          {
            role: 'system',
            content: 'You are a resume parser. Return ONLY valid JSON, no markdown fences, no explanation, no extra text.'
          },
          {
            role: 'user',
            content: buildParsePrompt(resumeText)
          }
        ]
      })
    }
  );

  if (!response.ok) {
    const err = await response.text();
    throw new Error(`OpenAI error: ${err}`);
  }

  const data = await response.json();
  const content = data.choices?.[0]?.message?.content || '';
  return JSON.parse(content.replace(/```json|```/g, '').trim());
}

async function parseWithAnthropic(
  resumeText: string,
  apiKey: string
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
): Promise<any> {
  const response = await fetch(
    'https://api.anthropic.com/v1/messages',
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-haiku-4-5-20251001',
        max_tokens: 2000,
        messages: [
          {
            role: 'user',
            content: buildParsePrompt(resumeText)
          }
        ]
      })
    }
  );

  if (!response.ok) {
    const err = await response.text();
    throw new Error(`Anthropic error: ${err}`);
  }

  const data = await response.json();
  const content = data.content?.[0]?.text || '';
  return JSON.parse(content.replace(/```json|```/g, '').trim());
}



function buildParsePrompt(resumeText: string): string {
  return `Extract all information from this resume. 
Return ONLY this JSON structure, no other text:
{
  "contact": {
    "name": "",
    "email": "",
    "phone": "",
    "location": "",
    "linkedin": "",
    "github": ""
  },
  "summary": "",
  "experience": [
    {
      "company": "",
      "role": "",
      "location": "",
      "startDate": "YYYY-MM",
      "endDate": "YYYY-MM or Present",
      "bullets": []
    }
  ],
  "education": [
    {
      "school": "",
      "degree": "",
      "field": "",
      "date": "YYYY-MM",
      "location": ""
    }
  ],
  "skills": [
    {
      "label": "category name",
      "skills": []
    }
  ],
  "projects": [
    {
      "name": "",
      "description": "",
      "techStack": []
    }
  ]
}

Resume text:
${resumeText.substring(0, 6000)}`;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function transformToSections(parsed: any): any[] {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const sections: any[] = [];
  let order = 0;

  if (parsed?.contact) {
    sections.push({
      id: 'contact', type: 'contact',
      order: order++, ...parsed.contact
    });
  }
  if (parsed?.summary) {
    sections.push({
      id: 'summary', type: 'summary',
      order: order++, content: parsed.summary
    });
  }
  if (parsed?.experience?.length) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    sections.push({
      id: 'experience', type: 'experience', order: order++,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      items: parsed.experience.map((e: any, i: number) => ({
        id: `exp-${i}`, ...e
      }))
    });
  }
  if (parsed?.education?.length) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    sections.push({
      id: 'education', type: 'education', order: order++,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      items: parsed.education.map((e: any, i: number) => ({
        id: `edu-${i}`, ...e
      }))
    });
  }
  if (parsed?.skills?.length) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    sections.push({
      id: 'skills', type: 'skills', order: order++,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      categories: parsed.skills.map((s: any, i: number) => ({
        id: `skill-${i}`, ...s
      }))
    });
  }
  if (parsed?.projects?.length) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    sections.push({
      id: 'projects', type: 'projects', order: order++,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      items: parsed.projects.map((p: any, i: number) => ({
        id: `proj-${i}`, ...p
      }))
    });
  }

  return sections;
}
