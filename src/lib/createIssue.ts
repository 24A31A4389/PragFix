// src/lib/createIssue.ts
import { db } from "@/lib/firebase";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { predictIssue } from "./predictIssue";

interface CreateIssueInput {
  issueTypeLabel: string; // e.g. "Equipment", "Water Leak"
  location: string;
  description: string;
}

interface CreateIssueResult {
  id: string;
  prediction: Awaited<ReturnType<typeof predictIssue>>;
}

export async function createIssue(
  userId: string,
  data: CreateIssueInput
): Promise<CreateIssueResult> {
  // Fallback to avoid sending empty description to Gemini
  const safeDescription =
    data.description?.trim() || "No description provided by the user.";

  // Build a human-friendly title from type + location
  const title = `${data.issueTypeLabel} issue – ${data.location}`;

  // 1) Ask Gemini to predict severity / category / type from title + description
  const prediction = await predictIssue(title, safeDescription);

  // 2) Store everything in Firestore
  const docRef = await addDoc(collection(db, "issues"), {
    // user-entered fields
    title,
    description: safeDescription,
    location: data.location,
    createdBy: userId,

    // timestamps & base status
    createdAt: serverTimestamp(),
    status: "open",

    // main severity: fully AI-driven
    severity: prediction.severity,

    // AI metadata fields (aligned with Issue.ai* in your types)
    aiSeverity: prediction.severity,
    aiCategory: prediction.category,
    aiType: prediction.type,
    aiExplanation: prediction.explanation,
  });

  return { id: docRef.id, prediction };
}
