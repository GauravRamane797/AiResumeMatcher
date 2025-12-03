// backend/src/controllers/uploadController.ts

import { Request, Response } from "express";
import { parsePDF } from "../services/parser/pdfParser";
import { parseJD } from "../services/parser/jdParser";
import { chunkResumeText } from "../services/chunks/resumeChunks";
import { embedResumeChunks } from "../services/embeddings/resumeEmbedder";
import { storeResumeEmbeddings } from "../services/pinecone/resumeStore";
import { extractContactInfo } from "../services/parser/contactExtractor";

export const uploadController = async (req: Request, res: Response) => {
    try {
        const files = req.files as { [field: string]: Express.Multer.File[] };

        if (!files?.resume?.[0] || !files?.jd?.[0]) {
            return res.status(400).json({ error: "Please upload both resume and JD" });
        }

        const resumeFile = files.resume[0];
        const jdFile = files.jd[0];

        // Use original name for deterministic Pinecone IDs
        const safeFileName = resumeFile.originalname.replace(/\s+/g, "_");

        // ---------------------------------------------
        // 1️⃣ Parse resume
        // ---------------------------------------------
        const resumeText = await parsePDF(resumeFile.path);
        if (!resumeText || resumeText.trim().length === 0) {
            return res.status(500).json({ error: "Could not parse resume text" });
        }

        const contact = extractContactInfo(resumeText);



        // -------------------------------------------------
        // 2️⃣ Chunk Resume
        // -------------------------------------------------
        const resumeChunks = await chunkResumeText(resumeText);

        console.log("===== RESUME CHUNKS =====");
        resumeChunks.forEach((chunk, i) => {
            console.log(`Chunk ${i + 1}:`);
            console.log(chunk);
            console.log("---------------------------------");
        });

        // -------------------------------------------------
        // 3️⃣ Embed Resume Chunks
        // -------------------------------------------------
        const resumeEmbeddings = await embedResumeChunks(resumeChunks);

        console.log("===== RESUME EMBEDDINGS (first values) =====");
        resumeEmbeddings.forEach((vec, i) => {
            console.log(`Embedding ${i + 1} dim=${vec.length}:`, vec.slice(0, 5), "...");
        });

        // -------------------------------------------------
        // 4️⃣ Store in Pinecone
        // -------------------------------------------------
        const vectorIds = await storeResumeEmbeddings(
            resumeEmbeddings,
            resumeChunks,
            safeFileName
        );

        console.log("===== UPSERTED VECTOR IDS =====");
        console.log(vectorIds);

        // -------------------------------------------------
        // 5️⃣ Parse JD
        // -------------------------------------------------
        const jdText = await parseJD(jdFile.path);
        if (!jdText || jdText.trim().length === 0) {
            return res.status(500).json({ error: "Could not parse JD text" });
        }

        // ---------------------------------------------
        // 6️⃣ RETURN CLEAN JSON (frontend expects this)
        // ---------------------------------------------
        return res.json({
            success: true,
            resumeFileName: safeFileName,   // <-- IMPORTANT
            contact,
            resume: {
                filename: safeFileName,
                text: resumeText
            },
            jd: {
                filename: jdFile.originalname,
                text: jdText
            }
        });

    } catch (err) {
        console.error("Upload error:", err);
        return res.status(500).json({ error: "Server error" });
    }
};


