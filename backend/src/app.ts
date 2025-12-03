import express from "express";
import cors from "cors";
import uploadRouter from "./routes/uploadRoutes";
import analyzeRouter from "./routes/analyzeRoutes";
import chatRouter from "./routes/chatRoutes";
import path from "path";
import fs from "fs";

const app = express();
app.use(cors());
app.use(express.json());

const uploadDir = process.env.UPLOAD_DIR || path.join(__dirname, "../uploads");
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

app.use("/api", uploadRouter);
app.use("/api", analyzeRouter);
app.use("/api", chatRouter);

export default app;
