// backend/src/services/pinecone/pineconeStore.ts
import dotenv from "dotenv";
dotenv.config();

import { pinecone } from "../../config/pineconeClient";

export async function storeResumeEmbeddings(
  embeddings: number[][],
  chunks: string[],
  resumeFileName: string
) {
  const indexName = process.env.PINECONE_RESUME_INDEX!;
  const index = pinecone.index(indexName);

  // normalize filename (safe ID)
  const safeName = resumeFileName.replace(/\s+/g, "_");

  const vectors = embeddings.map((values, i) => ({
    // Deterministic ID: no timestamp
    id: `${safeName}-chunk-${i + 1}`,
    values,
    metadata: {
      chunk: chunks[i],
      fileName: safeName,
      chunkIndex: i + 1,
      type: "resume",
    },
  }));

  console.log("==== UPSERTING INTO PINECONE (v5.x) ====");
  // you may want to avoid printing the full vectors in production
  console.log("Upserting", vectors.map(v => ({ id: v.id, chunkIndex: v.metadata.chunkIndex })));

  await index.upsert(vectors);

  console.log("==== UPSERT COMPLETE ====");
  return vectors.map((v) => v.id);
}
