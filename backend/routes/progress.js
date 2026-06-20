import express from "express";
import { updateProgress } from "../controllers/progressController.js";
import verifyToken from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/", verifyToken, updateProgress);

export default router;
