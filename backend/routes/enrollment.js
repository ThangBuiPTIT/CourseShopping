import express from "express";
import { createEnrollment, getMyEnrollments } from "../controllers/enrollmentController.js";
import verifyToken from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/", verifyToken, createEnrollment);
router.get("/my", verifyToken, getMyEnrollments);

export default router;
