import express from "express";
import { getExerciseById, submitExercise } from "../controllers/exerciseController.js";
import verifyToken from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/:id", verifyToken, getExerciseById);
router.post("/submit", verifyToken, submitExercise);

export default router;