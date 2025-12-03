// backend/src/services/pinecone/queryStore.ts
import dotenv from "dotenv";
dotenv.config();
import { pinecone } from "../../config/pineconeClient";

export async function storeQueryVector(sessionId: string, vector: number[], query: string) {
  const indexName = process.env.PINECONE_QUERY_INDEX!;
  const index = pinecone.index(indexName);

  const id = `session-${sessionId}-query-${Date.now()}`;
  const item = {
    id,
    values: vector,
    metadata: {
      sessionId,
      query,
      ts: Date.now(),
      type: "query",
    },
  };

  await index.upsert([item]);
  return id;
}
