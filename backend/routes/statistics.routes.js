import express from "express";
import {
  getCourseRevenueStats,
  getTopCourses,
  getDashboardStats
} from "../controllers/statistics.controller.js";
import verifyToken, { requireAdmin } from "../middleware/authMiddleware.js";

const router = express.Router();

// Áp dụng middleware verifyToken và requireAdmin để bảo vệ các endpoints này
router.get("/revenue", verifyToken, requireAdmin, getCourseRevenueStats);
router.get("/top-courses", verifyToken, requireAdmin, getTopCourses);
router.get("/dashboard", verifyToken, requireAdmin, getDashboardStats);

export default router;
