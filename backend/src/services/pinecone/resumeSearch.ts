// backend/src/services/pinecone/resumeSearch.ts
import dotenv from "dotenv";
dotenv.config();

import { pinecone } from "../../config/pineconeClient";

/**
 * Perform similarity search using vector embeddings
 */
export async function queryResumeStore(vector: number[], topK = 4) {
  const indexName = process.env.PINECONE_RESUME_INDEX!;
  const index = pinecone.index(indexName);

  const response = await index.query({
    vector,
    topK,
    includeMetadata: true,
  });

  const matches = (response as any).matches ?? [];
  return matches.map((m: any) => ({
    id: m.id,
    score: m.score ?? m.similarity ?? 0,
    metadata: m.metadata ?? {},
  }));
}

/**
 * Retrieve a specific chunk by deterministic ID.
 * Example ID: `${safeFileName}-chunk-1`
 */
export async function getResumeChunkByIndex(
  fileName: string,
  chunkIndex: number
) {
  if (!fileName) return null;
  const safeName = fileName.replace(/\s+/g, "_");
  const indexName = process.env.PINECONE_RESUME_INDEX!;
  const index = pinecone.index(indexName);

  const id = `${safeName}-chunk-${chunkIndex}`;

  const response = await index.fetch([id]);

  const record = (response as any).records?.[id];
  if (!record) return null;

  return {
    id,
    score: 1,
    metadata: record.metadata ?? {},
  };
}
