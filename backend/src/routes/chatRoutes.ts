import { Router } from "express";
import { chatController } from "../controllers/chatControllers";

const router = Router();

// FIXED ROUTE
router.post("/chat", chatController);

export default router;
