import mongoose from "mongoose";
import Chapter from "../models/Chapter.js";
import Course from "../models/Course.js";
import Flashcard from "../models/Flashcard.js";
import FlashcardTopic from "../models/FlashcardTopic.js";
import LearnSession from "../models/LearnSession.js";
import MatchingExercise from "../models/MatchingExercise.js";
import Video from "../models/Video.js";

const isAdmin = (req) => req.user?.role === "admin";

const canAccessTopic = (req, topic) => {
  if (!topic) return false;
  if (isAdmin(req)) return true;
  if (topic.isPublic) return true;
  return String(topic.createdBy) === String(req.user?.id);
};

export const getLearningByCourse = async (req, res) => {
  try {
    const { courseId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(courseId)) {
      return res.status(400).json({ message: "courseId không hợp lệ" });
    }

    const course = await Course.findById(courseId).select("title description thumbnail_url price").lean();
    if (!course) {
      return res.status(404).json({ message: "Không tìm thấy khóa học" });
    }

    const chapters = await Chapter.find({ course_id: courseId }).sort({ sort_order: 1, createdAt: 1 }).lean();
    const chapterIds = chapters.map((chapter) => chapter._id);

    const videos = chapterIds.length
      ? await Video.find({ course_id: courseId, chapter_id: { $in: chapterIds } })
          .sort({ sort_order: 1, createdAt: 1 })
          .lean()
      : [];

    const exercises = chapterIds.length
      ? await MatchingExercise.find({ chapter_id: { $in: chapterIds } })
          .sort({ createdAt: 1 })
          .lean()
      : [];

    const videosByChapterId = videos.reduce((acc, video) => {
      const key = String(video.chapter_id);
      if (!acc[key]) acc[key] = [];
      acc[key].push(video);
      return acc;
    }, {});

    const exercisesByChapterId = exercises.reduce((acc, exercise) => {
      const key = String(exercise.chapter_id);
      if (!acc[key]) acc[key] = [];
      acc[key].push({
        _id: exercise._id,
        title: exercise.title,
        instruction: exercise.instruction,
      });
      return acc;
    }, {});

    const chapterList = chapters.map((chapter) => ({
      _id: chapter._id,
      course_id: chapter.course_id,
      title: chapter.title,
      sort_order: chapter.sort_order,
      videos: videosByChapterId[String(chapter._id)] || [],
      exercises: exercisesByChapterId[String(chapter._id)] || [],
    }));

    return res.status(200).json({ course, chapters: chapterList });
  } catch (error) {
    return res.status(500).json({ message: "Không thể lấy dữ liệu học", error: error.message });
  }
};

export const getVideoById = async (req, res) => {
  try {
    const { videoId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(videoId)) {
      return res.status(400).json({ message: "videoId không hợp lệ" });
    }

    const video = await Video.findById(videoId).lean();
    if (!video) {
      return res.status(404).json({ message: "Không tìm thấy video" });
    }

    return res.status(200).json(video);
  } catch (error) {
    return res.status(500).json({ message: "Không thể lấy thông tin video", error: error.message });
  }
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

export const saveLearnSession = async (req, res) => {
  try {
    const userId = req.user?.id;
    const { topicId, correctCount, total, completedAt } = req.body;

    if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(401).json({ message: "Phiên đăng nhập không hợp lệ" });
    }

    if (!topicId || !mongoose.Types.ObjectId.isValid(topicId)) {
      return res.status(400).json({ message: "topicId không hợp lệ" });
    }

    if (!Number.isInteger(correctCount) || correctCount < 0) {
      return res.status(400).json({ message: "correctCount không hợp lệ" });
    }

    if (!Number.isInteger(total) || total < 0) {
      return res.status(400).json({ message: "total không hợp lệ" });
    }

    if (correctCount > total) {
      return res.status(400).json({ message: "correctCount không thể lớn hơn total" });
    }

    const topic = await FlashcardTopic.findById(topicId).lean();
    if (!topic) {
      return res.status(404).json({ message: "Không tìm thấy topic" });
    }

    if (!canAccessTopic(req, topic)) {
      return res.status(403).json({ message: "Bạn không có quyền lưu session cho topic này" });
    }

    const session = await LearnSession.create({
      userId,
      topicId,
      correctCount,
      total,
      completedAt: completedAt ? new Date(completedAt) : new Date(),
    });

    return res.status(201).json({
      message: "Lưu kết quả học thành công",
      session,
    });
  } catch (error) {
    return res.status(500).json({ message: "Không thể lưu learn session", error: error.message });
  }
};
