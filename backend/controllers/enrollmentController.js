import mongoose from "mongoose";
import Course from "../models/Course.js";
import Enrollment from "../models/Enrollment.js";
import Progress from "../models/Progress.js";
import Video from "../models/Video.js";

export const createEnrollment = async (req, res) => {
  try {
    const { course_id } = req.body;
    const userId = req.user?.id;

    if (!course_id || !mongoose.Types.ObjectId.isValid(course_id)) {
      return res.status(400).json({ message: "course_id không hợp lệ" });
    }

    const course = await Course.findById(course_id);
    if (!course) {
      return res.status(404).json({ message: "Không tìm thấy khóa học" });
    }

    const existedEnrollment = await Enrollment.findOne({ user_id: userId, course_id });
    if (existedEnrollment) {
      return res.status(409).json({ message: "Bạn đã đăng ký khóa học này" });
    }

    const enrollment = await Enrollment.create({
      user_id: userId,
      course_id,
    });

    return res.status(201).json({
      message: "Đăng ký khóa học thành công",
      enrollment,
    });
  } catch (error) {
    return res.status(500).json({ message: "Không thể đăng ký khóa học", error: error.message });
  }
};

export const getMyEnrollments = async (req, res) => {
  try {
    const userId = req.user?.id;

    const enrollments = await Enrollment.find({ user_id: userId })
      .populate({
        path: "course_id",
        select: "title description thumbnail_url price",
      })
      .lean();

    const enrolledCourses = enrollments.filter((item) => item.course_id);
    const courseIds = enrolledCourses.map((item) => item.course_id._id);

    const [videoStats, progressStats] = await Promise.all([
      Video.aggregate([
        { $match: { course_id: { $in: courseIds } } },
        { $group: { _id: "$course_id", totalVideos: { $sum: 1 } } },
      ]),
      Progress.aggregate([
        {
          $match: {
            user_id: new mongoose.Types.ObjectId(userId),
            course_id: { $in: courseIds },
            is_completed: true,
          },
        },
        { $group: { _id: "$course_id", completedVideos: { $sum: 1 } } },
      ]),
    ]);

    const totalByCourseId = new Map(videoStats.map((item) => [String(item._id), item.totalVideos || 0]));
    const completedByCourseId = new Map(progressStats.map((item) => [String(item._id), item.completedVideos || 0]));

    const courses = enrolledCourses.map((item) => {
      const courseId = String(item.course_id._id);
      const totalVideos = totalByCourseId.get(courseId) || 0;
      const completedVideos = completedByCourseId.get(courseId) || 0;
      const progress_percent = totalVideos > 0 ? Math.min(100, Math.round((completedVideos / totalVideos) * 100)) : 0;

      return {
        course_id: item.course_id._id,
        title: item.course_id.title,
        description: item.course_id.description,
        thumbnail_url: item.course_id.thumbnail_url,
        price: item.course_id.price,
        total_videos: totalVideos,
        completed_videos: completedVideos,
        progress_percent,
      };
    });

    return res.status(200).json(courses);
  } catch (error) {
    return res.status(500).json({ message: "Không thể tải khóa học của tôi", error: error.message });
  }
};
