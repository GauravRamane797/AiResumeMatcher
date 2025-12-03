// backend/src/services/pinecone/resumeStore.ts

import { pinecone } from "../../config/pineconeClient";

export async function storeResumeEmbeddings(
  embeddings: number[][],
  chunks: string[],
  resumeFileName: string
) {
  const index = pinecone.index(process.env.PINECONE_RESUME_INDEX!);

  const vectors = embeddings.map((values, i) => ({
    id: `${resumeFileName}-chunk-${i + 1}`,   // FIXED: deterministic ID
    values,
    metadata: {
      chunk: chunks[i],
      chunkIndex: i + 1,
      type: "resume",
      fileName: resumeFileName,
    },
  }));

  console.log("==== UPSERTING INTO PINECONE (v5.x) ====");
  console.log(vectors);

  // ✔ Correct for Pinecone v5 SDK
  await index.upsert(vectors);

  console.log("==== UPSERT COMPLETE ====");
  return vectors.map((v) => v.id);
}
