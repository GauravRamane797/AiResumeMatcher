// backend/src/services/pinecone/querySearch.ts
import dotenv from "dotenv";
dotenv.config();

import { pinecone } from "../../config/pineconeClient";

/**
 * Search the querystore for vectors (session-scoped)
 */
export async function queryQueryStore(
  sessionId: string,
  vector: number[],
  topK = 4
) {
  const indexName = process.env.PINECONE_QUERY_INDEX!;
  const index = pinecone.index(indexName);

  const response = await index.query({
    vector,
    topK,
    includeMetadata: true,
    // filter is optional; it helps limit to session-specific queries
    filter: { sessionId }
  });

  const matches = (response as any).matches ?? [];
  return matches.map((m: any) => ({
    id: m.id,
    score: m.score ?? m.similarity ?? 0,
    metadata: m.metadata ?? {},
  }));
}
