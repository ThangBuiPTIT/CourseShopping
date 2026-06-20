import express from "express";
import { getFlashcardsByTopic, saveMatchResult } from "../controllers/matchController.js";
import verifyToken from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/flashcards/:topicId", verifyToken, getFlashcardsByTopic);
router.post("/match-result", verifyToken, saveMatchResult);

export default router;
