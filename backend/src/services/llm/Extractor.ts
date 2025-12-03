// backend/src/services/LLM/Extractor.ts

import { ChatGroq } from "@langchain/groq";
import dotenv from "dotenv";
dotenv.config();

const llm = new ChatGroq({
  apiKey: process.env.GROQ_API_KEY, // Default value.
  model: "llama-3.3-70b-versatile",
  temperature: 0,
}); 

export interface ExtractedProfile {
  skills: string[];
  education: string[];
  experienceYears: number | null;
}

export async function extractProfileLC(text: string): Promise<ExtractedProfile> {
  const systemPrompt = `
You are an expert CV/Resume & Job Description analyzer.

Your task is:
- Extract ONLY skills, education, and total years of experience.
- Skills must be short keywords only.
- Education must be ["Bachelor", "Master", "PhD"] etc.
- Experience years must be a NUMBER.
Respond ONLY in pure JSON (no markdown, no code fences).
`;

  const userPrompt = `
Extract from this text:

${text}

Return JSON ONLY:
{
  "skills": [],
  "education": [],
  "experienceYears": number
}
`;

  // Call Gemini
  const response = await llm.invoke([
    { role: "system", content: systemPrompt },
    { role: "user", content: userPrompt },
  ]);

  // response.content is the actual text output
  let raw = typeof response.content === "string" ? response.content : "";

  // Remove code fences if Gemini still adds them
  raw = raw.replace(/```json/g, "")
           .replace(/```/g, "")
           .trim();

  try {
    return JSON.parse(raw);
  } catch (error) {
    console.error("JSON parse failed. Received:", raw);

    // fallback (avoids crashing match system)
    return {
      skills: [],
      education: [],
      experienceYears: null,
    };
  }
}
