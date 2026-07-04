import { NextRequest, NextResponse } from "next/server";
import { client } from "@/lib/openai";

export async function POST(req: NextRequest) {
    try {
        // Read request body
        const body = await req.json();

        // Basic validation
        if (!body.tools || body.tools.length === 0) {
            return NextResponse.json(
                {
                    success: false,
                    error: "Please provide at least one tool.",
                },
                {
                    status: 400,
                }
            );
        }

        // Create prompt
        const prompt = `
You are an expert AI SaaS cost optimization consultant.

Analyze the user's AI subscriptions and generate a professional SaaS audit report.

Rules:

- Only analyze the tools provided by the user.
- Never invent tools that were not submitted.
- Recommend cheaper plans only when they genuinely make sense.
- Detect overlapping subscriptions.
- Detect duplicate functionality.
- Be realistic with pricing.
- Never invent impossible pricing.
- If a setup is already optimal, clearly say so.
- Return ONLY valid JSON.
- No markdown.
- No explanation.
- No code block.

Return EXACTLY this JSON structure:

{
  "overview": {
    "currentMonthlySpend": number,
    "optimizedMonthlySpend": number,
    "totalSavingsPerMonth": number,
    "totalSavingsPerYear": number,
    "toolsReviewed": number,
    "teamSize": number,
    "primaryUseCase": string
  },

  "tools": [
    {
      "tool": string,
      "currentPlan": string,
      "currentSpend": number,
      "seats": number,

      "recommendation": string,

      "estimatedSavings": number,

      "recommendationType": "save" | "review"
    }
  ],

  "summary": string
}

Guidelines:

- currentMonthlySpend = sum of all monthly costs.
- optimizedMonthlySpend = currentMonthlySpend - totalSavingsPerMonth.
- toolsReviewed = number of submitted tools.
- teamSize = use the user's team size.
- primaryUseCase = use the user's primary use case.
- recommendationType must be:
  - "save" if money can be saved.
  - "review" if usage should be investigated instead.

User data:

${JSON.stringify(body, null, 2)}
`;

        // Call Gemini
        const response = await client.chat.completions.create({
            model: "gemini-2.5-flash",

            messages: [
                {
                    role: "system",
                    content: "You are a SaaS cost optimization consultant.",
                },
                {
                    role: "user",
                    content: prompt,
                },
            ],

            response_format: {
                type: "json_object",
            },
        });

        const content = response.choices[0].message.content;

        if (!content) {
            throw new Error("Gemini returned an empty response.");
        }

        const audit = JSON.parse(content);

        return NextResponse.json({
            success: true,
            audit,
        });
    } catch (error) {
        console.error("Audit API Error:", error);

        return NextResponse.json(
            {
                success: false,
                error: "Failed to generate AI audit.",
            },
            {
                status: 500,
            }
        );
    }
}