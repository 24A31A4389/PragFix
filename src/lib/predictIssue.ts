// src/lib/predictIssue.ts
import { issueModel } from "@/lib/gemini";

export type PredictedSeverity = "low" | "medium" | "high" | "critical";
export type PredictedCategory =
  | "electrical"
  | "plumbing"
  | "housekeeping"
  | "security"
  | "other";
export type PredictedType =
  | "breakdown"
  | "leak"
  | "safety"
  | "maintenance"
  | "other";

export interface IssuePrediction {
  severity: PredictedSeverity;
  category: PredictedCategory;
  type: PredictedType;
  explanation: string;
}

export async function predictIssue(
  issueTitle: string,
  issueDescription: string
): Promise<IssuePrediction> {
  const prompt = `
You are helping categorize campus maintenance issues.

Given the issue title and description, respond ONLY as JSON with:
- severity: one of ["low","medium","high","critical"]
- category: one of ["electrical","plumbing","housekeeping","security","other"]
- type: one of ["breakdown","leak","safety","maintenance","other"]
- explanation: short human-readable explanation.

Example response:
{"severity":"high","category":"electrical","type":"safety","explanation":"Exposed live wire near student walkway"}

Now analyze:

Title: ${issueTitle}
Description: ${issueDescription}
`;

  const result = await issueModel.generateContent({
    contents: [{ role: "user", parts: [{ text: prompt }] }],
    generationConfig: {
      temperature: 0.2,
      maxOutputTokens: 256,
      // responseMimeType removed because current endpoint rejects it. [web:183][web:193]
    },
  });

  const text = result.response.text().trim();

  // Strip ``` or ```json fences if Gemini wraps the JSON in a code block. [web:255][web:257]
  const fencedMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const jsonString = fencedMatch ? fencedMatch[1].trim() : text;

  let parsed: any;

  try {
    parsed = JSON.parse(jsonString);
  } catch (e) {
    console.error("Failed to parse Gemini JSON:", e, {
      raw: text,
      cleaned: jsonString,
    });
    return {
      severity: "medium",
      category: "other",
      type: "maintenance",
      explanation: "Fallback prediction because JSON parsing failed.",
    };
  }

  const prediction: IssuePrediction = {
    severity: (parsed.severity as PredictedSeverity) ?? "medium",
    category: (parsed.category as PredictedCategory) ?? "other",
    type: (parsed.type as PredictedType) ?? "maintenance",
    explanation:
      typeof parsed.explanation === "string" && parsed.explanation.length > 0
        ? parsed.explanation
        : "Automatically categorized by the AI assistant.",
  };

  return prediction;
}
