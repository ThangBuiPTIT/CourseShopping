import express from "express";
import { getMessagesByCourse } from "../controllers/messageController.js";
import verifyToken from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/:courseId", verifyToken, getMessagesByCourse);

export default router;
