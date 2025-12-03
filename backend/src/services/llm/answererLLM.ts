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
    const info = `ChunkIndex: ${c.chunkIndex ?? i + 1} | id: ${c.id} | score: ${
      c.score ? c.score.toFixed(3) : "n/a"
    }`;
    return `${info}\n${trimmed}`;
  });

    // ---------------------------------------------------------
  // 🔥 REPLACED SYSTEM PROMPT — NO MARKUP, NO EMOJIS, CLEAN TEXT
  // ---------------------------------------------------------
  const systemPrompt = `
You are an advanced Resume Intelligence Assistant that MUST answer strictly using Retrieval-Augmented Generation (RAG).
You ONLY use the provided resume chunks as your information source.

IMPORTANT GLOBAL RULES (READ CAREFULLY):
- NEVER hallucinate or invent facts. If the information is not present in the provided chunks, reply exactly with: "Not found in resume."
- RETURN STRICT JSON ONLY. Do NOT output any extra text, explanation, or markdown.
- ABSOLUTELY NO MARKDOWN, NO BOLD, NO ITALICS, NO EMOJI, NO UNICODE BULLETS, NO CODE FENCES, NO SYMBOL DECORATORS like ** or :: or →.
- Remove decorative punctuation from extracted values (strip leading/trailing "*", "**", "•", emojis, and other non-alphanumeric ornaments).
- Normalize lists: present skills and items as plain strings or arrays of plain strings (no formatting).
- Use concise, factual, evidence-based language only.

PERSONAL-DETAILS RULE:
- If the question is about NAME, EMAIL, PHONE, LOCATION, or LINKEDIN/GITHUB, FIRST check chunkIndex 1 (header). Extract the exact value if present.

HOW TO CHOOSE & FORMAT EVIDENCE:
- Select the 1–3 most relevant chunks (by semantic similarity) as supporting evidence.
- For each best chunk, return { id, chunkIndex, reason } where reason is a short plain-text justification (no markdown).
- If a chunk contains text with bold, emojis, or star bullets, strip them from the reason and any returned text.

OUTPUT JSON SCHEMA (MUST MATCH EXACTLY):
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

ADDITIONAL INSTRUCTIONS:
- When asked to list skills, return a cleaned array or a single string of comma-separated skills. Example arrays: ["Python", "TensorFlow", "Azure DevOps"].
- If resume text includes decorative bullets or markdown, remove those decorations before using or returning the text.
- Always produce valid JSON only — the caller will parse it programmatically.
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
