    import express from "express";
import { createPost, deletePost, getPostById, getPosts, updatePost } from "../controllers/postController.js";
import verifyToken, { requireAdmin } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(verifyToken, requireAdmin);

router.get("/", getPosts);
router.get("/:id", getPostById);
router.post("/", createPost);
router.put("/:id", updatePost);
router.delete("/:id", deletePost);

export default router;
