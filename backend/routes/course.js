import express from "express";
import { getCourseById, getCourseLearningContent, getCourses, searchCourses } from "../controllers/courseController.js";

const router = express.Router();

router.get("/", getCourses);
router.get("/search", searchCourses);
router.get("/:id/content", getCourseLearningContent);
router.get("/:id", getCourseById);

export default router;
