import { ChatGroq } from "@langchain/groq";
import dotenv from "dotenv";
dotenv.config();

/* ---------------------------------------------
   LLM INITIALIZATION (Groq Llama 3.3 - 70B)
----------------------------------------------*/
const llm = new ChatGroq({
  apiKey: process.env.GROQ_API_KEY!,
  model: "llama-3.3-70b-versatile",
  temperature: 0,
});

/* ---------------------------------------------
   EXTRACT NAME USING LLM
----------------------------------------------*/
export async function extractNameLLM(text: string): Promise<string> {
  const response = await llm.invoke([
    {
      role: "system",
      content: `
You are an expert resume parser. Extract ONLY the candidate’s full name from the resume text.

Rules:
- Return ONLY the name as a plain string.
- The name is usually the first line or the most prominent person name.
- It may include first, middle, and last names.
- Do NOT include job title, email, phone, or location.
- Do NOT say anything else—no JSON, no labels. Only output the name.
`
    },
    { role: "user", content: text }
  ]);

  const raw =
    typeof response.content === "string"
      ? response.content.trim()
      : "";

  return raw || "—";
}

/* ---------------------------------------------
   EXTRACT CONTACT INFO (Name + Email + Phone)
----------------------------------------------*/
export async function extractContactInfo(text: string) {
  const emailMatch = text.match(
    /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/
  );

  const phoneMatch = text.match(/(\+?\d[\d\s\-]{8,15})/);

  // Name via LLM
  const name = await extractNameLLM(text);

  return {
    name: name || "—",
    email: emailMatch ? emailMatch[0] : "—",
    phone: phoneMatch ? phoneMatch[0] : "—",
  };
}
