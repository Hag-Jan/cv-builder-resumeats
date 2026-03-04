import { NextRequest, NextResponse } from "next/server";
import { AIImproveRequest, AIImproveResponse } from "@/types/ai-types";

// Simple usage tracking (in-memory for MVP - reset on restart)
const usageTracker = new Map<string, number>();
const MAX_FREE_CALLS = 10; // Increased for development/testing

export async function POST(request: NextRequest) {
    try {
        const apiKey = process.env.ANTHROPIC_API_KEY;
        if (!apiKey) {
            return NextResponse.json(
                { error: "AI API Key not configured. Please add ANTHROPIC_API_KEY to your environment." },
                { status: 500 }
            );
        }

        // Parse request body
        const body: AIImproveRequest = await request.json();
        const { text: originalBullet, jobDescription, missingKeywords } = body;

        // Validate input
        if (!originalBullet) {
            return NextResponse.json(
                { error: "Missing bullet text to improve." },
                { status: 400 }
            );
        }

        // Simple usage tracking
        const userId = request.headers.get("x-user-id") || "anonymous";
        const currentUsage = usageTracker.get(userId) || 0;

        if (currentUsage >= MAX_FREE_CALLS) {
            return NextResponse.json(
                { error: "Usage limit reached. Upgrade for more AI optimizations." },
                { status: 403 }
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

        // Clean up response text to ensure it's valid JSON
        const cleanedText = responseText.replace(/```json\n?|```/g, "").trim();
        let suggestions: string[];

        try {
            suggestions = JSON.parse(cleanedText);
            if (!Array.isArray(suggestions) || suggestions.length !== 3) {
                throw new Error("Invalid suggestions format");
            }
        } catch (e) {
            console.error("AI Response Parsing Error:", responseText);
            return NextResponse.json(
                { error: "Failed to parse AI suggestions. Please try again." },
                { status: 500 }
            );
        }

        // Update usage
        usageTracker.set(userId, currentUsage + 1);
        const remainingCalls = MAX_FREE_CALLS - (currentUsage + 1);

        return NextResponse.json({
            suggestions,
            remainingCalls
        } as AIImproveResponse);

    } catch (error) {
        console.error("AI Improvement Error:", error);
        return NextResponse.json(
            { error: error instanceof Error ? error.message : "An unexpected error occurred." },
            { status: 500 }
        );
    }
}
