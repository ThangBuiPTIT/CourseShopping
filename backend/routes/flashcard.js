import express from "express";
import {
  createFlashcard,
  createFlashcardTopic,
  deleteFlashcard,
  getFlashcardTopics,
  updateFlashcard,
} from "../controllers/flashcardController.js";
import verifyToken from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/flashcard-topics", verifyToken, getFlashcardTopics);
router.post("/flashcard-topics", verifyToken, createFlashcardTopic);
router.post("/flashcards", verifyToken, createFlashcard);
router.put("/flashcards/:id", verifyToken, updateFlashcard);
router.delete("/flashcards/:id", verifyToken, deleteFlashcard);

export default router;
