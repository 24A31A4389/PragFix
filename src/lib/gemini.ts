import { GoogleGenerativeAI } from "@google/generative-ai";

const apiKey = import.meta.env.VITE_GEMINI_API_KEY;

if (!apiKey) {
  console.warn("Gemini API key (VITE_GEMINI_API_KEY) is not set");
}

const genAI = new GoogleGenerativeAI(apiKey);

export const issueModel = genAI.getGenerativeModel(
  {
    model: "gemini-2.5-flash", // from models list
  },
  {
    apiVersion: "v1",
  }
);
