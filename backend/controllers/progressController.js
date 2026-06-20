import mongoose from "mongoose";
import Progress from "../models/Progress.js";

export const updateProgress = async (req, res) => {
  try {
    const { courseId, videoId } = req.body;
    const userId = req.user?.id;

    if (!courseId || !mongoose.Types.ObjectId.isValid(courseId)) {
      return res.status(400).json({ message: "courseId không hợp lệ" });
    }

    if (!videoId || !mongoose.Types.ObjectId.isValid(videoId)) {
      return res.status(400).json({ message: "videoId không hợp lệ" });
    }

    const progress = await Progress.findOneAndUpdate(
      { user_id: userId, course_id: courseId, video_id: videoId },
      {
        $set: {
          user_id: userId,
          course_id: courseId,
          video_id: videoId,
          is_completed: true,
        },
      },
      { upsert: true, new: true }
    );

    return res.status(200).json({ message: "Cập nhật tiến độ thành công", progress });
  } catch (error) {
    return res.status(500).json({ message: "Không thể cập nhật tiến độ", error: error.message });
  }
};
