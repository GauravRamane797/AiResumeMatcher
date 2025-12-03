// backend/src/controllers/analyzeController.ts

import { Request, Response } from "express";
import { extractProfileLC } from "../services/llm/Extractor";
import { calculateMatch } from "../services/matcher/matchCalculation";
import { v4 as uuidv4 } from "uuid";
import { registerSession } from "../services/session";
import { extractContactInfo } from "../services/parser/contactExtractor";


export const analyzeController = async (req: Request, res: Response) => {
    try {
        const { resumeText, jdText, resumeFileName } = req.body;

        if (!resumeFileName)
            return res.status(400).json({ error: "Missing resumeFileName" });

        const safeFileName = resumeFileName.replace(/\s+/g, "_");

        // Extract skill profile

        const resumeProfile = await extractProfileLC(resumeText);
        const jdProfile = await extractProfileLC(jdText);

        // Extract contact info (Name, Email, Phone)
        const contact = await extractContactInfo(resumeText);

        const matchResult = calculateMatch(resumeProfile, jdProfile);

        const sessionId = uuidv4();

        registerSession(sessionId, { resumeFileName: safeFileName });

        return res.json({
            success: true,
            sessionId,
            candidate: contact,        // ✅ RETURN CONTACT DETAILS
            ...matchResult
        });

    } catch (err) {
        console.error("Analyze error:", err);
        res.status(500).json({ error: "Analysis failed" });
    }
};
