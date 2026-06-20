import express from "express";
import {
  getFlashcardsByTopic,
  getLearningByCourse,
  getVideoById,
  saveLearnSession,
} from "../controllers/learnController.js";
import verifyToken from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/learn/:courseId", verifyToken, getLearningByCourse);
router.get("/video/:videoId", verifyToken, getVideoById);
router.get("/flashcards/:topicId", verifyToken, getFlashcardsByTopic);
router.post("/learn-session", verifyToken, saveLearnSession);

export default router;
