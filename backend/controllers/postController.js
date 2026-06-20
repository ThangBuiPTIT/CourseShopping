import mongoose from "mongoose";
import Post from "../models/Post.js";

export const getPosts = async (_req, res) => {
  try {
    const posts = await Post.find({})
      .populate({ path: "author_id", select: "email role" })
      .sort({ createdAt: -1 })
      .lean();

    return res.status(200).json(posts);
  } catch (error) {
    return res.status(500).json({ message: "Không thể lấy danh sách bài viết", error: error.message });
  }
};

export const getPostById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "id bài viết không hợp lệ" });
    }

    const post = await Post.findById(id).populate({ path: "author_id", select: "email role" }).lean();
    if (!post) {
      return res.status(404).json({ message: "Không tìm thấy bài viết" });
    }

    return res.status(200).json(post);
  } catch (error) {
    return res.status(500).json({ message: "Không thể lấy chi tiết bài viết", error: error.message });
  }
};

export const createPost = async (req, res) => {
  try {
    const { title, content } = req.body;
    const authorId = req.user?.id;

    if (!title?.trim() || !content?.trim()) {
      return res.status(400).json({ message: "title và content là bắt buộc" });
    }

    const post = await Post.create({
      title: title.trim(),
      content: content.trim(),
      author_id: authorId,
    });

    return res.status(201).json({ message: "Tạo bài viết thành công", post });
  } catch (error) {
    return res.status(500).json({ message: "Không thể tạo bài viết", error: error.message });
  }
};

export const updatePost = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, content } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "id bài viết không hợp lệ" });
    }

    if (!title?.trim() || !content?.trim()) {
      return res.status(400).json({ message: "title và content là bắt buộc" });
    }

    const post = await Post.findByIdAndUpdate(
      id,
      {
        $set: {
          title: title.trim(),
          content: content.trim(),
        },
      },
      { new: true }
    );

    if (!post) {
      return res.status(404).json({ message: "Không tìm thấy bài viết" });
    }

    return res.status(200).json({ message: "Cập nhật bài viết thành công", post });
  } catch (error) {
    return res.status(500).json({ message: "Không thể cập nhật bài viết", error: error.message });
  }
};

export const deletePost = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "id bài viết không hợp lệ" });
    }

    const post = await Post.findByIdAndDelete(id);
    if (!post) {
      return res.status(404).json({ message: "Không tìm thấy bài viết" });
    }

    return res.status(200).json({ message: "Xóa bài viết thành công" });
  } catch (error) {
    return res.status(500).json({ message: "Không thể xóa bài viết", error: error.message });
  }
};
