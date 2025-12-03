import { GoogleGenerativeAIEmbeddings } from "@langchain/google-genai";

export async function embedResumeChunks(chunks: string[]) {
  const embedder = new GoogleGenerativeAIEmbeddings({
    apiKey: process.env.GOOGLE_API_KEY!,
    model: "text-embedding-004",
    
  });

  // Embed each chunk (maps to array of vectors)
  const vectors = await embedder.embedDocuments(chunks);

  return vectors;
}
