import mongoose from "mongoose";
import Flashcard from "../models/Flashcard.js";
import FlashcardTopic from "../models/FlashcardTopic.js";
import MatchResult from "../models/MatchResult.js";

const isAdmin = (req) => req.user?.role === "admin";

const canAccessTopic = (req, topic) => {
  if (!topic) return false;
  if (isAdmin(req)) return true;
  if (topic.isPublic) return true;
  return String(topic.createdBy) === String(req.user?.id);
};

export const getFlashcardsByTopic = async (req, res) => {
  try {
    const { topicId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(topicId)) {
      return res.status(400).json({ message: "topicId không hợp lệ" });
    }

    const topic = await FlashcardTopic.findById(topicId).lean();
    if (!topic) {
      return res.status(404).json({ message: "Không tìm thấy topic" });
    }

    if (!canAccessTopic(req, topic)) {
      return res.status(403).json({ message: "Bạn không có quyền truy cập topic này" });
    }

    const flashcards = await Flashcard.find({ topic_id: topicId }).sort({ createdAt: 1 }).lean();

    return res.status(200).json({
      topic: {
        _id: topic._id,
        title: topic.title,
      },
      flashcards,
    });
  } catch (error) {
    return res.status(500).json({ message: "Không thể lấy flashcard theo topic", error: error.message });
  }
};

export const saveMatchResult = async (req, res) => {
  try {
    const userId = req.user?.id;
    const { topicId, time, score, createdAt } = req.body;

    if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(401).json({ message: "Phiên đăng nhập không hợp lệ" });
    }

    if (!topicId || !mongoose.Types.ObjectId.isValid(topicId)) {
      return res.status(400).json({ message: "topicId không hợp lệ" });
    }

    if (!Number.isInteger(time) || time < 0) {
      return res.status(400).json({ message: "time không hợp lệ" });
    }

    if (!Number.isInteger(score) || score < 0) {
      return res.status(400).json({ message: "score không hợp lệ" });
    }

    const topic = await FlashcardTopic.findById(topicId).lean();
    if (!topic) {
      return res.status(404).json({ message: "Không tìm thấy topic" });
    }

    if (!canAccessTopic(req, topic)) {
      return res.status(403).json({ message: "Bạn không có quyền lưu kết quả cho topic này" });
    }

    const result = await MatchResult.create({
      userId,
      topicId,
      time,
      score,
      createdAt: createdAt ? new Date(createdAt) : new Date(),
    });

    return res.status(201).json({
      message: "Lưu kết quả match game thành công",
      result,
    });
  } catch (error) {
    return res.status(500).json({ message: "Không thể lưu kết quả match game", error: error.message });
  }
};
