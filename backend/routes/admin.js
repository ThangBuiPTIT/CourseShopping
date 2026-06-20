import express from "express";
import {
  createAdminChapter,
  createAdminCourse,
  createAdminExercise,
  createAdminVideo,
  deleteAdminChapter,
  deleteAdminCourse,
  deleteAdminExercise,
  deleteAdminVideo,
  getAdminChaptersByCourse,
  getAdminCourses,
  getAdminExercisesByChapter,
  getAdminVideosByChapter,
  getDashboardStats,
  updateAdminChapter,
  updateAdminCourse,
  updateAdminExercise,
  updateAdminVideo,
} from "../controllers/adminController.js";
import verifyToken, { requireAdmin } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/stats", verifyToken, requireAdmin, getDashboardStats);
router.get("/courses", verifyToken, requireAdmin, getAdminCourses);
router.post("/courses", verifyToken, requireAdmin, createAdminCourse);
router.put("/courses/:id", verifyToken, requireAdmin, updateAdminCourse);
router.delete("/courses/:id", verifyToken, requireAdmin, deleteAdminCourse);

router.get("/courses/:courseId/chapters", verifyToken, requireAdmin, getAdminChaptersByCourse);
router.post("/courses/:courseId/chapters", verifyToken, requireAdmin, createAdminChapter);
router.put("/chapters/:id", verifyToken, requireAdmin, updateAdminChapter);
router.delete("/chapters/:id", verifyToken, requireAdmin, deleteAdminChapter);

router.get("/chapters/:chapterId/videos", verifyToken, requireAdmin, getAdminVideosByChapter);
router.post("/chapters/:chapterId/videos", verifyToken, requireAdmin, createAdminVideo);
router.put("/videos/:id", verifyToken, requireAdmin, updateAdminVideo);
router.delete("/videos/:id", verifyToken, requireAdmin, deleteAdminVideo);

router.get("/chapters/:chapterId/exercises", verifyToken, requireAdmin, getAdminExercisesByChapter);
router.post("/chapters/:chapterId/exercises", verifyToken, requireAdmin, createAdminExercise);
router.put("/exercises/:id", verifyToken, requireAdmin, updateAdminExercise);
router.delete("/exercises/:id", verifyToken, requireAdmin, deleteAdminExercise);

export default router;
