    // backend/src/controllers/chatControllers.ts
    import { Request, Response } from "express";
    import { embedQuery } from "../services/embeddings/queryEmbedder";
    import { storeQueryVector } from "../services/pinecone/queryStore";
    import { queryResumeStore, getResumeChunkByIndex } from "../services/pinecone/resumeSearch";
    import { queryQueryStore } from "../services/pinecone/querySearch";
    import { callLLMAnswer } from "../services/llm/answererLLM";
    import { getSession } from "../services/session";

    export const chatController = async (req: Request, res: Response) => {
    try {
        const { sessionId, question, topK = 4 } = req.body;

        if (!question) return res.status(400).json({ error: "Question is required" });
        if (!sessionId) return res.status(400).json({ error: "sessionId missing. Run Analyze first." });

        const session = getSession(sessionId);
        if (!session) return res.status(400).json({ error: "Invalid or expired sessionId. Run Analyze again." });

        const resumeFileName = session.resumeFileName;
        // 1) Embed user query
        const queryVec = await embedQuery(question);

        // 2) Store query vector (optional analytics / memory)
        let queryVectorId: string | null = null;
        try {
        queryVectorId = await storeQueryVector(sessionId, queryVec, question);
        } catch (err) {
        console.warn("Warning: Failed to store query vector:", err);
        }

        // 3) Retrieve top-K resume chunks by semantic similarity
        const resumeHits = await queryResumeStore(queryVec, topK);

        // 4) Retrieve top-K query-store hits (session memory)
        let queryHits: Array<any> = [];
        try {
        queryHits = await queryQueryStore(sessionId, queryVec, topK);
        } catch (err) {
        console.warn("Warning: queryStore search failed:", err);
        }

        // 5) Always fetch header chunk (chunk-1) via deterministic ID
        let headerChunk = null;
        try {
        headerChunk = await getResumeChunkByIndex(resumeFileName, 1);
        } catch (err) {
        console.warn("Warning: Could not fetch header chunk:", err);
        }

        // 6) Merge and deduplicate hits (prefer header first)
        const mergedMap = new Map<string, any>();

        if (headerChunk && headerChunk.metadata) {
        mergedMap.set(headerChunk.id, {
            id: headerChunk.id,
            score: headerChunk.score ?? 1,
            metadata: headerChunk.metadata
        });
        }

        const addHits = (arr: any[]) => {
        for (const h of arr) {
            if (!h || !h.id) continue;
            if (!mergedMap.has(h.id)) {
            mergedMap.set(h.id, h);
            } else {
            // if duplicate, keep the higher score
            const existing = mergedMap.get(h.id);
            if ((h.score ?? 0) > (existing.score ?? 0)) mergedMap.set(h.id, h);
            }
        }
        };

        addHits(resumeHits);
        addHits(queryHits);

        // 7) Convert to array, sort by score desc, take top N contexts
        const merged = Array.from(mergedMap.values());
        merged.sort((a, b) => (b.score ?? 0) - (a.score ?? 0));
        const finalCtx = merged.slice(0, Math.max(4, topK + 2)); // keep some slack

        // 8) Normalize for LLM
        const contexts = finalCtx.map((h) => ({
        id: h.id,
        score: h.score ?? null,
        chunkIndex: h.metadata?.chunkIndex ?? null,
        text: (h.metadata?.chunk ?? h.metadata?.text ?? "").toString(),
        }));

        // 9) If contexts empty -> respond early
        if (!contexts.length) {
        return res.json({
            sessionId,
            queryVectorId,
            answer: "Not found in resume.",
            bestChunks: [],
            explanation: "No resume snippets found for this query.",
            sources: []
        });
        }

        // 10) Call LLM (RAG)
        const result = await callLLMAnswer({
        question,
        contexts
        });

        return res.json({
        sessionId,
        queryVectorId,
        answer: result.answer,
        bestChunks: result.bestChunks,
        explanation: result.explanation,
        sources: contexts
        });
    } catch (err) {
        console.error("chatController error:", err);
        return res.status(500).json({ error: "Chat failed" });
    }
    };
