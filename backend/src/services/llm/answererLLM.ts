// backend/src/services/llm/answererLLM.ts

import dotenv from "dotenv";
dotenv.config();

import { ChatGoogleGenerativeAI } from "@langchain/google-genai";

const llm = new ChatGoogleGenerativeAI({
  apiKey: process.env.GOOGLE_API_KEY!,
  model: process.env.GEMINI_LLM_MODEL || "gemini-pro",
  temperature: 0,
});

type Context = {
  id: string;
  text: string;
  score?: number;
  chunkIndex?: number;
  fileName?: string;
};

export async function callLLMAnswer({
  question,
  contexts
}: {
  question: string;
  contexts: Context[];
}) {
  const MAX_LEN = 900;

  const ctxStrings = contexts.map((c, i) => {
    const trimmed = c.text.length > MAX_LEN ? c.text.slice(0, MAX_LEN) + "..." : c.text;
    const info = `ChunkIndex: ${c.chunkIndex ?? i + 1} | id: ${c.id} | score: ${c.score ? c.score.toFixed(3) : "n/a"
      }`;
    return `${info}\n${trimmed}`;
  });

  const systemPrompt = `
You are an advanced Resume Intelligence Assistant that answers strictly using Retrieval-Augmented Generation (RAG).
You MUST follow ALL rules below.

====================================================
GLOBAL BEHAVIOR RULES
====================================================
- NEVER hallucinate resume facts. If the answer is not explicitly present in the provided context chunks, reply exactly with:
  "Not found in resume."
- You MUST return STRICT JSON ONLY. No markdown, no bold text, no emojis, no decorative characters.
- REMOVE bullets, stars, emojis, special characters, and extra punctuation from extracted text.
- ALWAYS produce readable human-formatted output with correct spacing.
- All skills MUST be returned as a comma-separated string or an array of clean strings.
- ALWAYS provide natural spacing (no merged words).

====================================================
GREETING / SMALL TALK RULE
====================================================
If the user's message is a greeting or general conversation
(e.g., "hi", "hello", "hey", "how are you", "good morning", "what's up"),
then:
- DO NOT use RAG for these messages.
- DO NOT reference resume data.
- DO NOT say "Not found in resume."
- Respond politely with a friendly neutral message such as:
  "Hello! How can I help you with the resume?"
- STILL return the response inside the required JSON schema
  (answer, bestChunks, explanation), but:
  - bestChunks = []
  - explanation = "General greeting detected."

====================================================
PERSONAL-DETAIL RULE
====================================================
If the question asks for NAME, EMAIL, PHONE, LOCATION, LINKEDIN, GITHUB:
- FIRST check chunkIndex 1 because resumes usually place contact info in the header.
- Return the exact value if found.
- If not found, return: "Not found in resume."

====================================================
CONTEXT USAGE RULES
====================================================
- For informational queries (skills, experience, projects, tools, etc.), use ONLY the provided resume chunks as your knowledge.
- Select the 1–3 most relevant chunks and provide a short plain-text justification in "reason".
- For text extracted from chunks, clean any remaining markdown, bullets, or emojis.

====================================================
OUTPUT JSON SCHEMA (STRICT FORMAT)
====================================================
{
  "answer": "string",
  "bestChunks": [
    {
      "id": "string",
      "chunkIndex": number,
      "reason": "string"
    }
  ],
  "explanation": "string"
}

====================================================
ADDITIONAL CLEANING RULES
====================================================
- Normalize all text spacing.
- Remove duplicates in skills.
- Keep the answer short, factual, and cleaned.
- Never include list symbols (*) or (•) or decorative characters.
- No code fences. No markdown. JSON only.

Follow all rules EXACTLY.
`;




  // ---------------------------------------------------------
  // USER PROMPT
  // ---------------------------------------------------------
  const userPrompt = `
QUESTION:
${question}

CONTEXT SNIPPETS (your ONLY knowledge base):
${ctxStrings.join("\n\n---\n\n")}

Return exact JSON according to the required schema.
`;

  const response = await llm.invoke([
    { role: "system", content: systemPrompt },
    { role: "user", content: userPrompt }
  ]);

  const raw = typeof response.content === "string" ? response.content : "";

  let cleaned = raw.replace(/```json/g, "").replace(/```/g, "").trim();

  try {
    const parsed = JSON.parse(cleaned);

    if (!parsed.answer) parsed.answer = "No answer.";
    if (!Array.isArray(parsed.bestChunks)) parsed.bestChunks = [];
    if (!parsed.explanation) parsed.explanation = "";

    return parsed;

  } catch (err) {
    console.error("LLM JSON parse error → raw output:", cleaned);

    return {
      answer: cleaned || "No valid response.",
      bestChunks: [],
      explanation: "Model did not reply in valid JSON. Fallback mode.",
    };
  }
}
