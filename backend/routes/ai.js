import express from "express";
import { clearAIHistory, getAIHistory } from "../controllers/aiController.js";
import verifyToken from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/history", verifyToken, getAIHistory);
router.delete("/history", verifyToken, clearAIHistory);

export default router;
