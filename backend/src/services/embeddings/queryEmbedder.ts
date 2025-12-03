// backend/src/services/embeddings/queryEmbedder.ts
import dotenv from "dotenv";
dotenv.config();

import { GoogleGenerativeAIEmbeddings } from "@langchain/google-genai";

const embedder = new GoogleGenerativeAIEmbeddings({
  apiKey: process.env.GOOGLE_API_KEY!,
  model: process.env.EMBEDDING_MODEL || "text-embedding-004",
});

export async function embedQuery(text: string): Promise<number[]> {
  const vectors = await embedder.embedDocuments([text]);
  return vectors[0];
}
