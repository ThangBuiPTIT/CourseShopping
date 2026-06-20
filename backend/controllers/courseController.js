import Course from "../models/Course.js";
import Chapter from "../models/Chapter.js";
import Video from "../models/Video.js";

export const getCourses = async (_req, res) => {
  try {
    const courses = await Course.find({}).sort({ createdAt: -1 });
    return res.status(200).json(courses);
  } catch (error) {
    return res.status(500).json({ message: "Không thể lấy danh sách khóa học", error: error.message });
  }
};

export const getCourseById = async (req, res) => {
  try {
    const { id } = req.params;
    const course = await Course.findById(id).select("title price thumbnail_url description");

    if (!course) {
      return res.status(404).json({ message: "Không tìm thấy khóa học" });
    }

    return res.status(200).json(course);
  } catch (error) {
    return res.status(500).json({ message: "Không thể lấy thông tin khóa học", error: error.message });
  }
};

export const getCourseLearningContent = async (req, res) => {
  try {
    const { id } = req.params;

    const course = await Course.findById(id).select("title description thumbnail_url price").lean();
    if (!course) {
      return res.status(404).json({ message: "Không tìm thấy khóa học" });
    }

    const chapters = await Chapter.find({ course_id: id })
      .select("title description sort_order")
      .sort({ sort_order: 1, createdAt: 1 })
      .lean();

    const chapterIds = chapters.map((chapter) => chapter._id);
    const videos = chapterIds.length
      ? await Video.find({ chapter_id: { $in: chapterIds } })
          .select("chapter_id title description video_url duration_seconds sort_order is_free_preview")
          .sort({ sort_order: 1, createdAt: 1 })
          .lean()
      : [];

    const videosByChapterId = videos.reduce((acc, video) => {
      const key = String(video.chapter_id);
      if (!acc[key]) acc[key] = [];
      acc[key].push(video);
      return acc;
    }, {});

    const chapterWithLessons = chapters.map((chapter) => ({
      ...chapter,
      lessons: videosByChapterId[String(chapter._id)] || [],
    }));

    return res.status(200).json({
      course,
      chapters: chapterWithLessons,
    });
  } catch (error) {
    return res.status(500).json({ message: "Không thể lấy nội dung khóa học", error: error.message });
  }
};

export const searchCourses = async (req, res) => {
  try {
    const {
      keyword = "",
      level = "",
      price = "",
      category = "",
      page: pageQuery = 1,
      limit: limitQuery = 9,
    } = req.query;

    const page = Math.max(Number(pageQuery) || 1, 1);
    const limit = Math.max(Number(limitQuery) || 9, 1);

    const query = {};

    if (keyword && String(keyword).trim()) {
      query.title = { $regex: String(keyword).trim(), $options: "i" };
    }

    if (level && String(level).trim()) {
      query.level = String(level).trim();
    }

    if (price === "free") {
      query.price = 0;
    } else if (price === "paid") {
      query.price = { $gt: 0 };
    }

    if (category && String(category).trim()) {
      query.category = String(category).trim();
    }

    const skip = (page - 1) * limit;

    const [courses, total] = await Promise.all([
      Course.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      Course.countDocuments(query),
    ]);

    const totalPages = Math.max(Math.ceil(total / limit), 1);

    return res.status(200).json({
      courses,
      total,
      page,
      totalPages,
    });
  } catch (error) {
    return res.status(500).json({ message: "Không thể tìm kiếm khóa học", error: error.message });
  }
};
