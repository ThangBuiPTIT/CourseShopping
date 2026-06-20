import mongoose from "mongoose";
import Chapter from "../models/Chapter.js";
import Enrollment from "../models/Enrollment.js";
import MatchingExercise from "../models/MatchingExercise.js";
import Paragraph from "../models/Paragraph.js";
import Result from "../models/Result.js";
import Summary from "../models/Summary.js";

const shuffle = (items) => {
  const cloned = [...items];
  for (let i = cloned.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [cloned[i], cloned[j]] = [cloned[j], cloned[i]];
  }
  return cloned;
};

const ensureExerciseAccess = async (exerciseId, userId) => {
  const exercise = await MatchingExercise.findById(exerciseId).lean();
  if (!exercise) return { error: { status: 404, message: "Không tìm thấy bài tập" } };

  const chapter = await Chapter.findById(exercise.chapter_id).select("course_id").lean();
  if (!chapter) return { error: { status: 404, message: "Không tìm thấy chương học" } };

  const enrolled = await Enrollment.findOne({ user_id: userId, course_id: chapter.course_id }).lean();
  if (!enrolled) {
    return { error: { status: 403, message: "Bạn cần đăng ký khóa học để làm bài tập" } };
  }

  return { exercise };
};

export const getExerciseById = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user?.id;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "exerciseId không hợp lệ" });
    }

    const access = await ensureExerciseAccess(id, userId);
    if (access.error) {
      return res.status(access.error.status).json({ message: access.error.message });
    }

    const [paragraphs, summaries] = await Promise.all([
      Paragraph.find({ exercise_id: id }).sort({ sort_order: 1, createdAt: 1 }).lean(),
      Summary.find({ exercise_id: id }).select("summary_text paragraph_id").lean(),
    ]);

    return res.status(200).json({
      exercise: {
        _id: access.exercise._id,
        title: access.exercise.title,
        instruction: access.exercise.instruction,
      },
      paragraphs: paragraphs.map((item) => ({
        _id: item._id,
        content: item.content,
        sort_order: item.sort_order,
      })),
      summaries: shuffle(
        summaries.map((item) => ({
          _id: item._id,
          summary_text: item.summary_text,
        }))
      ),
    });
  } catch (error) {
    return res.status(500).json({ message: "Không thể lấy bài tập", error: error.message });
  }
};

export const submitExercise = async (req, res) => {
  try {
    const userId = req.user?.id;
    const { exerciseId, answers } = req.body;

    if (!exerciseId || !mongoose.Types.ObjectId.isValid(exerciseId)) {
      return res.status(400).json({ message: "exerciseId không hợp lệ" });
    }

    if (!Array.isArray(answers)) {
      return res.status(400).json({ message: "answers phải là mảng" });
    }

    const access = await ensureExerciseAccess(exerciseId, userId);
    if (access.error) {
      return res.status(access.error.status).json({ message: access.error.message });
    }

    const [paragraphs, summaries] = await Promise.all([
      Paragraph.find({ exercise_id: exerciseId }).select("_id").lean(),
      Summary.find({ exercise_id: exerciseId }).select("_id paragraph_id").lean(),
    ]);

    const paragraphIdSet = new Set(paragraphs.map((item) => String(item._id)));
    const summaryIdSet = new Set(summaries.map((item) => String(item._id)));

    const selectedByParagraph = new Map();
    for (const answer of answers) {
      const paragraphId = String(answer?.paragraphId || "");
      const summaryId = String(answer?.summaryId || "");

      if (!paragraphIdSet.has(paragraphId) || !summaryIdSet.has(summaryId)) {
        continue;
      }

      selectedByParagraph.set(paragraphId, summaryId);
    }

    const correctByParagraph = new Map();
    for (const summary of summaries) {
      correctByParagraph.set(String(summary.paragraph_id), String(summary._id));
    }

    const detailedAnswers = paragraphs.map((paragraph) => {
      const paragraphId = String(paragraph._id);
      const selectedSummaryId = selectedByParagraph.get(paragraphId) || null;
      const correctSummaryId = correctByParagraph.get(paragraphId) || null;
      const isCorrect = Boolean(selectedSummaryId && correctSummaryId && selectedSummaryId === correctSummaryId);

      return {
        paragraph_id: paragraph._id,
        summary_id: selectedSummaryId,
        is_correct: isCorrect,
      };
    });

    const score = detailedAnswers.filter((item) => item.is_correct).length;

    const normalizedAnswers = detailedAnswers
      .filter((item) => item.summary_id)
      .map((item) => ({
        paragraph_id: item.paragraph_id,
        summary_id: item.summary_id,
        is_correct: item.is_correct,
      }));

    await Result.create({
      user_id: userId,
      exercise_id: exerciseId,
      score,
      answers: normalizedAnswers,
    });

    return res.status(200).json({
      score,
      total: paragraphs.length,
      correctAnswers: summaries.map((item) => ({
        summaryId: item._id,
        paragraphId: item.paragraph_id,
      })),
      answers: detailedAnswers.map((item) => ({
        paragraphId: item.paragraph_id,
        summaryId: item.summary_id,
        isCorrect: item.is_correct,
      })),
    });
  } catch (error) {
    return res.status(500).json({ message: "Không thể nộp bài", error: error.message });
  }
};