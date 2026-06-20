import mongoose from "mongoose";
import Enrollment from "../models/Enrollment.js";
import Message from "../models/Message.js";

export const getMessagesByCourse = async (req, res) => {
  try {
    const userId = req.user?.id;
    const { courseId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(courseId)) {
      return res.status(400).json({ message: "courseId không hợp lệ" });
    }

    const enrolled = await Enrollment.findOne({ user_id: userId, course_id: courseId }).lean();
    if (!enrolled) {
      return res.status(403).json({ message: "Bạn chưa đăng ký khóa học này" });
    }

    const messages = await Message.find({ course_id: courseId })
      .sort({ createdAt: 1 })
      .populate({ path: "user_id", select: "username first_name last_name avatar_url" })
      .lean();

    const normalized = messages.map((item) => ({
      _id: item._id,
      course_id: item.course_id,
      content: item.content,
      createdAt: item.createdAt,
      user: {
        _id: item.user_id?._id || null,
        username: item.user_id?.username || "user",
        first_name: item.user_id?.first_name || "",
        last_name: item.user_id?.last_name || "",
        avatar_url: item.user_id?.avatar_url || "",
      },
    }));

    return res.status(200).json(normalized);
  } catch (error) {
    return res.status(500).json({ message: "Không thể tải lịch sử chat", error: error.message });
  }
};
