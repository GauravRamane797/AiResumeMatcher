import { Router } from "express";
import { upload } from "../config/multerConfig";
import { uploadController } from "../controllers/uploadController";

const router = Router();

router.post(
  "/upload",
  upload.fields([
    { name: "resume", maxCount: 1 },
    { name: "jd", maxCount: 1 }
  ]),
  uploadController
);

export default router;
