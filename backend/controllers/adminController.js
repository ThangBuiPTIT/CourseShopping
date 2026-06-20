import mongoose from "mongoose";
import Chapter from "../models/Chapter.js";
import Course from "../models/Course.js";
import MatchingExercise from "../models/MatchingExercise.js";
import Paragraph from "../models/Paragraph.js";
import Result from "../models/Result.js";
import Summary from "../models/Summary.js";
import User from "../models/User.js";
import Video from "../models/Video.js";

const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

const toNullableString = (value) => {
  if (value === undefined) return undefined;
  if (value === null) return null;
  const normalized = String(value).trim();
  return normalized.length ? normalized : null;
};

const normalizeExercisePairs = (pairs = []) =>
  pairs
    .map((pair, index) => ({
      content: String(pair?.content || "").trim(),
      summary_text: String(pair?.summary_text || "").trim(),
      sort_order: Number(pair?.sort_order || index + 1),
    }))
    .filter((pair) => pair.content && pair.summary_text);

const getAdminExerciseDetail = async (exerciseId) => {
  const exercise = await MatchingExercise.findById(exerciseId).lean();
  if (!exercise) return null;

  const paragraphs = await Paragraph.find({ exercise_id: exerciseId }).sort({ sort_order: 1, createdAt: 1 }).lean();
  const summaries = await Summary.find({ exercise_id: exerciseId }).lean();

  const summaryByParagraphId = summaries.reduce((acc, item) => {
    acc[String(item.paragraph_id)] = item;
    return acc;
  }, {});

  return {
    _id: exercise._id,
    title: exercise.title,
    instruction: exercise.instruction,
    chapter_id: exercise.chapter_id,
    pairs: paragraphs.map((paragraph) => ({
      paragraph_id: paragraph._id,
      summary_id: summaryByParagraphId[String(paragraph._id)]?._id || null,
      content: paragraph.content,
      summary_text: summaryByParagraphId[String(paragraph._id)]?.summary_text || "",
      sort_order: paragraph.sort_order,
    })),
  };
};

export const getDashboardStats = async (_req, res) => {
  try {
    const [totalUsers, totalCourses, totalChapters, totalVideos] = await Promise.all([
      User.countDocuments(),
      Course.countDocuments(),
      Chapter.countDocuments(),
      Video.countDocuments(),
    ]);

    return res.status(200).json({
      totalUsers,
      totalCourses,
      totalChapters,
      totalVideos,
    });
  } catch (error) {
    return res.status(500).json({ message: "Không thể tải thống kê admin", error: error.message });
  }
};

export const getAdminCourses = async (_req, res) => {
  try {
    const courses = await Course.find({}).sort({ createdAt: -1 }).lean();
    return res.status(200).json(courses);
  } catch (error) {
    return res.status(500).json({ message: "Không thể tải danh sách khóa học", error: error.message });
  }
};

export const createAdminCourse = async (req, res) => {
  try {
    const { title, description, thumbnail_url, price, instructor_id } = req.body;

    if (!title || !description || !thumbnail_url || price === undefined) {
      return res.status(400).json({ message: "Thiếu thông tin bắt buộc để tạo khóa học" });
    }

    let instructorId = req.user.id;
    if (instructor_id) {
      if (!isValidObjectId(instructor_id)) {
        return res.status(400).json({ message: "instructor_id không hợp lệ" });
      }
      instructorId = instructor_id;
    }

    const course = await Course.create({
      title: String(title).trim(),
      description: String(description).trim(),
      thumbnail_url: String(thumbnail_url).trim(),
      price: Number(price),
      instructor_id: instructorId,
    });

    return res.status(201).json(course);
  } catch (error) {
    return res.status(500).json({ message: "Không thể tạo khóa học", error: error.message });
  }
};

export const updateAdminCourse = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, thumbnail_url, price, instructor_id } = req.body;

    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: "id khóa học không hợp lệ" });
    }

    const updatePayload = {};
    if (title !== undefined) updatePayload.title = String(title).trim();
    if (description !== undefined) updatePayload.description = String(description).trim();
    if (thumbnail_url !== undefined) updatePayload.thumbnail_url = String(thumbnail_url).trim();
    if (price !== undefined) updatePayload.price = Number(price);
    if (instructor_id !== undefined) {
      if (!isValidObjectId(instructor_id)) {
        return res.status(400).json({ message: "instructor_id không hợp lệ" });
      }
      updatePayload.instructor_id = instructor_id;
    }

    const course = await Course.findByIdAndUpdate(id, updatePayload, { new: true, runValidators: true });
    if (!course) {
      return res.status(404).json({ message: "Không tìm thấy khóa học" });
    }

    return res.status(200).json(course);
  } catch (error) {
    return res.status(500).json({ message: "Không thể cập nhật khóa học", error: error.message });
  }
};

export const deleteAdminCourse = async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: "id khóa học không hợp lệ" });
    }

    const course = await Course.findByIdAndDelete(id);
    if (!course) {
      return res.status(404).json({ message: "Không tìm thấy khóa học" });
    }

    const chapters = await Chapter.find({ course_id: id }).select("_id").lean();
    const chapterIds = chapters.map((item) => item._id);

    await Chapter.deleteMany({ course_id: id });
    if (chapterIds.length) {
      await Video.deleteMany({ chapter_id: { $in: chapterIds } });
    }

    return res.status(200).json({ message: "Đã xóa khóa học và toàn bộ chương/video liên quan" });
  } catch (error) {
    return res.status(500).json({ message: "Không thể xóa khóa học", error: error.message });
  }
};

export const getAdminChaptersByCourse = async (req, res) => {
  try {
    const { courseId } = req.params;
    if (!isValidObjectId(courseId)) {
      return res.status(400).json({ message: "courseId không hợp lệ" });
    }

    const chapters = await Chapter.find({ course_id: courseId }).sort({ sort_order: 1, createdAt: 1 }).lean();
    return res.status(200).json(chapters);
  } catch (error) {
    return res.status(500).json({ message: "Không thể tải danh sách chương", error: error.message });
  }
};

export const createAdminChapter = async (req, res) => {
  try {
    const { courseId } = req.params;
    const { title, description, sort_order } = req.body;

    if (!isValidObjectId(courseId)) {
      return res.status(400).json({ message: "courseId không hợp lệ" });
    }

    if (!title || sort_order === undefined) {
      return res.status(400).json({ message: "Thiếu thông tin bắt buộc để tạo chương" });
    }

    const existedCourse = await Course.findById(courseId).select("_id");
    if (!existedCourse) {
      return res.status(404).json({ message: "Không tìm thấy khóa học" });
    }

    const chapter = await Chapter.create({
      course_id: courseId,
      title: String(title).trim(),
      description: toNullableString(description),
      sort_order: Number(sort_order),
    });

    return res.status(201).json(chapter);
  } catch (error) {
    if (error?.code === 11000) {
      return res.status(409).json({ message: "sort_order của chương đã tồn tại trong khóa học này" });
    }
    return res.status(500).json({ message: "Không thể tạo chương", error: error.message });
  }
};

export const updateAdminChapter = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, sort_order } = req.body;

    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: "id chương không hợp lệ" });
    }

    const updatePayload = {};
    if (title !== undefined) updatePayload.title = String(title).trim();
    if (description !== undefined) updatePayload.description = toNullableString(description);
    if (sort_order !== undefined) updatePayload.sort_order = Number(sort_order);

    const chapter = await Chapter.findByIdAndUpdate(id, updatePayload, { new: true, runValidators: true });
    if (!chapter) {
      return res.status(404).json({ message: "Không tìm thấy chương" });
    }

    return res.status(200).json(chapter);
  } catch (error) {
    if (error?.code === 11000) {
      return res.status(409).json({ message: "sort_order của chương đã tồn tại trong khóa học này" });
    }
    return res.status(500).json({ message: "Không thể cập nhật chương", error: error.message });
  }
};

export const deleteAdminChapter = async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: "id chương không hợp lệ" });
    }

    const chapter = await Chapter.findByIdAndDelete(id);
    if (!chapter) {
      return res.status(404).json({ message: "Không tìm thấy chương" });
    }

    await Video.deleteMany({ chapter_id: id });

    return res.status(200).json({ message: "Đã xóa chương và video liên quan" });
  } catch (error) {
    return res.status(500).json({ message: "Không thể xóa chương", error: error.message });
  }
};

export const getAdminVideosByChapter = async (req, res) => {
  try {
    const { chapterId } = req.params;
    if (!isValidObjectId(chapterId)) {
      return res.status(400).json({ message: "chapterId không hợp lệ" });
    }

    const videos = await Video.find({ chapter_id: chapterId }).sort({ sort_order: 1, createdAt: 1 }).lean();
    return res.status(200).json(videos);
  } catch (error) {
    return res.status(500).json({ message: "Không thể tải danh sách video", error: error.message });
  }
};

export const createAdminVideo = async (req, res) => {
  try {
    const { chapterId } = req.params;
    const { title, description, video_url, duration_seconds, sort_order, is_free_preview } = req.body;

    if (!isValidObjectId(chapterId)) {
      return res.status(400).json({ message: "chapterId không hợp lệ" });
    }

    if (!title || !video_url || sort_order === undefined) {
      return res.status(400).json({ message: "Thiếu thông tin bắt buộc để tạo video" });
    }

    const chapter = await Chapter.findById(chapterId).select("_id course_id").lean();
    if (!chapter) {
      return res.status(404).json({ message: "Không tìm thấy chương" });
    }

    const video = await Video.create({
      chapter_id: chapterId,
      course_id: chapter.course_id,
      title: String(title).trim(),
      description: toNullableString(description),
      video_url: String(video_url).trim(),
      duration_seconds: Number(duration_seconds || 0),
      sort_order: Number(sort_order),
      is_free_preview: Boolean(is_free_preview),
    });

    return res.status(201).json(video);
  } catch (error) {
    if (error?.code === 11000) {
      return res.status(409).json({ message: "sort_order của video đã tồn tại trong chương này" });
    }
    return res.status(500).json({ message: "Không thể tạo video", error: error.message });
  }
};

export const updateAdminVideo = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, video_url, duration_seconds, sort_order, is_free_preview } = req.body;

    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: "id video không hợp lệ" });
    }

    const updatePayload = {};
    if (title !== undefined) updatePayload.title = String(title).trim();
    if (description !== undefined) updatePayload.description = toNullableString(description);
    if (video_url !== undefined) updatePayload.video_url = String(video_url).trim();
    if (duration_seconds !== undefined) updatePayload.duration_seconds = Number(duration_seconds);
    if (sort_order !== undefined) updatePayload.sort_order = Number(sort_order);
    if (is_free_preview !== undefined) updatePayload.is_free_preview = Boolean(is_free_preview);

    const video = await Video.findByIdAndUpdate(id, updatePayload, { new: true, runValidators: true });
    if (!video) {
      return res.status(404).json({ message: "Không tìm thấy video" });
    }

    return res.status(200).json(video);
  } catch (error) {
    if (error?.code === 11000) {
      return res.status(409).json({ message: "sort_order của video đã tồn tại trong chương này" });
    }
    return res.status(500).json({ message: "Không thể cập nhật video", error: error.message });
  }
};

export const deleteAdminVideo = async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: "id video không hợp lệ" });
    }

    const video = await Video.findByIdAndDelete(id);
    if (!video) {
      return res.status(404).json({ message: "Không tìm thấy video" });
    }

    return res.status(200).json({ message: "Đã xóa video" });
  } catch (error) {
    return res.status(500).json({ message: "Không thể xóa video", error: error.message });
  }
};

export const getAdminExercisesByChapter = async (req, res) => {
  try {
    const { chapterId } = req.params;
    if (!isValidObjectId(chapterId)) {
      return res.status(400).json({ message: "chapterId không hợp lệ" });
    }

    const exercises = await MatchingExercise.find({ chapter_id: chapterId }).sort({ createdAt: -1 }).lean();
    const detailed = await Promise.all(exercises.map((item) => getAdminExerciseDetail(item._id)));

    return res.status(200).json(detailed.filter(Boolean));
  } catch (error) {
    return res.status(500).json({ message: "Không thể tải danh sách bài tập", error: error.message });
  }
};

export const createAdminExercise = async (req, res) => {
  try {
    const { chapterId } = req.params;
    const { title, instruction, pairs = [] } = req.body;

    if (!isValidObjectId(chapterId)) {
      return res.status(400).json({ message: "chapterId không hợp lệ" });
    }

    if (!title || !instruction) {
      return res.status(400).json({ message: "Thiếu title hoặc instruction" });
    }

    const normalizedPairs = normalizeExercisePairs(pairs);
    if (!normalizedPairs.length) {
      return res.status(400).json({ message: "Bài tập cần ít nhất 1 cặp đoạn hội thoại - nội dung" });
    }

    const chapter = await Chapter.findById(chapterId).select("_id").lean();
    if (!chapter) {
      return res.status(404).json({ message: "Không tìm thấy chương" });
    }

    const exercise = await MatchingExercise.create({
      title: String(title).trim(),
      instruction: String(instruction).trim(),
      chapter_id: chapterId,
    });

    const paragraphs = await Paragraph.insertMany(
      normalizedPairs.map((pair) => ({
        exercise_id: exercise._id,
        content: pair.content,
        sort_order: pair.sort_order,
      }))
    );

    await Summary.insertMany(
      normalizedPairs.map((pair, index) => ({
        exercise_id: exercise._id,
        paragraph_id: paragraphs[index]._id,
        summary_text: pair.summary_text,
      }))
    );

    const detailed = await getAdminExerciseDetail(exercise._id);
    return res.status(201).json(detailed);
  } catch (error) {
    return res.status(500).json({ message: "Không thể tạo bài tập", error: error.message });
  }
};

export const updateAdminExercise = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, instruction, chapter_id, pairs } = req.body;

    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: "exerciseId không hợp lệ" });
    }

    const exercise = await MatchingExercise.findById(id);
    if (!exercise) {
      return res.status(404).json({ message: "Không tìm thấy bài tập" });
    }

    if (title !== undefined) exercise.title = String(title).trim();
    if (instruction !== undefined) exercise.instruction = String(instruction).trim();

    if (chapter_id !== undefined) {
      if (!isValidObjectId(chapter_id)) {
        return res.status(400).json({ message: "chapter_id không hợp lệ" });
      }
      const chapter = await Chapter.findById(chapter_id).select("_id").lean();
      if (!chapter) {
        return res.status(404).json({ message: "Không tìm thấy chương" });
      }
      exercise.chapter_id = chapter_id;
    }

    await exercise.save();

    if (pairs !== undefined) {
      const normalizedPairs = normalizeExercisePairs(pairs);
      if (!normalizedPairs.length) {
        return res.status(400).json({ message: "Bài tập cần ít nhất 1 cặp đoạn hội thoại - nội dung" });
      }

      await Summary.deleteMany({ exercise_id: id });
      await Paragraph.deleteMany({ exercise_id: id });
      await Result.deleteMany({ exercise_id: id });

      const paragraphs = await Paragraph.insertMany(
        normalizedPairs.map((pair) => ({
          exercise_id: id,
          content: pair.content,
          sort_order: pair.sort_order,
        }))
      );

      await Summary.insertMany(
        normalizedPairs.map((pair, index) => ({
          exercise_id: id,
          paragraph_id: paragraphs[index]._id,
          summary_text: pair.summary_text,
        }))
      );
    }

    const detailed = await getAdminExerciseDetail(id);
    return res.status(200).json(detailed);
  } catch (error) {
    return res.status(500).json({ message: "Không thể cập nhật bài tập", error: error.message });
  }
};

export const deleteAdminExercise = async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: "exerciseId không hợp lệ" });
    }

    const exercise = await MatchingExercise.findByIdAndDelete(id);
    if (!exercise) {
      return res.status(404).json({ message: "Không tìm thấy bài tập" });
    }

    await Promise.all([
      Summary.deleteMany({ exercise_id: id }),
      Paragraph.deleteMany({ exercise_id: id }),
      Result.deleteMany({ exercise_id: id }),
    ]);

    return res.status(200).json({ message: "Đã xóa bài tập" });
  } catch (error) {
    return res.status(500).json({ message: "Không thể xóa bài tập", error: error.message });
  }
};
