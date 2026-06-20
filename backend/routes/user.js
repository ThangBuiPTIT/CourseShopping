import express from "express";
import { changePassword, getMe, getMyCoursesProfile, updateMe } from "../controllers/userController.js";
import verifyToken from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/me", verifyToken, getMe);
router.put("/me", verifyToken, updateMe);
router.put("/change-password", verifyToken, changePassword);
router.get("/my-courses", verifyToken, getMyCoursesProfile);

export default router;
