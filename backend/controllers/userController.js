import bcrypt from "bcrypt";
import mongoose from "mongoose";
import Enrollment from "../models/Enrollment.js";
import Progress from "../models/Progress.js";
import User from "../models/User.js";
import Video from "../models/Video.js";

export const getMe = async (req, res) => {
  try {
    const userId = req.user?.id;
    const user = await User.findById(userId).select("username email first_name last_name avatar_url role").lean();

    if (!user) {
      return res.status(404).json({ message: "Không tìm thấy user" });
    }

    return res.status(200).json(user);
  } catch (error) {
    return res.status(500).json({ message: "Không thể lấy thông tin user", error: error.message });
  }
};

export const updateMe = async (req, res) => {
  try {
    const userId = req.user?.id;
    const { first_name, last_name, avatar_url } = req.body;

    const updatePayload = {};
    if (first_name !== undefined) updatePayload.first_name = String(first_name || "").trim();
    if (last_name !== undefined) updatePayload.last_name = String(last_name || "").trim();
    if (avatar_url !== undefined) updatePayload.avatar_url = String(avatar_url || "").trim();

    const user = await User.findByIdAndUpdate(userId, updatePayload, {
      new: true,
      runValidators: true,
    })
      .select("username email first_name last_name avatar_url role")
      .lean();

    if (!user) {
      return res.status(404).json({ message: "Không tìm thấy user" });
    }

    return res.status(200).json({ message: "Cập nhật thông tin thành công", user });
  } catch (error) {
    return res.status(500).json({ message: "Không thể cập nhật thông tin", error: error.message });
  }
};

export const changePassword = async (req, res) => {
  try {
    const userId = req.user?.id;
    const { oldPassword, newPassword } = req.body;

    if (!oldPassword || !newPassword) {
      return res.status(400).json({ message: "Vui lòng nhập mật khẩu cũ và mật khẩu mới" });
    }

    if (String(newPassword).length < 6) {
      return res.status(400).json({ message: "Mật khẩu mới phải có ít nhất 6 ký tự" });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: "Không tìm thấy user" });
    }

    if (!user.username) {
      const emailPrefix = String(user.email || "user").split("@")[0] || "user";
      user.username = emailPrefix;
    }

    const isMatched = await bcrypt.compare(oldPassword, user.password);
    if (!isMatched) {
      return res.status(400).json({ message: "Mật khẩu cũ không đúng" });
    }

    const saltRounds = 10;
    user.password = await bcrypt.hash(newPassword, saltRounds);
    await user.save();

    return res.status(200).json({ message: "Đổi mật khẩu thành công" });
  } catch (error) {
    return res.status(500).json({ message: "Không thể đổi mật khẩu", error: error.message });
  }
};

export const getMyCoursesProfile = async (req, res) => {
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
    return res.status(500).json({ message: "Không thể tải khóa học của user", error: error.message });
  }
};
