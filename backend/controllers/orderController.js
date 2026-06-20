import mongoose from "mongoose";
import Course from "../models/Course.js";
import Enrollment from "../models/Enrollment.js";
import Order from "../models/Order.js";

export const createOrder = async (req, res) => {
  try {
    const userId = req.user?.id;
    const { courseId } = req.body;

    if (!courseId || !mongoose.Types.ObjectId.isValid(courseId)) {
      return res.status(400).json({ message: "courseId không hợp lệ" });
    }

    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ message: "Không tìm thấy khóa học" });
    }

    const existedEnrollment = await Enrollment.findOne({ user_id: userId, course_id: courseId });
    if (existedEnrollment) {
      return res.status(409).json({ message: "Bạn đã sở hữu khóa học này" });
    }

    const order = await Order.create({
      user_id: userId,
      course_id: courseId,
      total_amount: course.price,
      status: "completed",
    });

    const enrollment = await Enrollment.create({
      user_id: userId,
      course_id: courseId,
      enrolled_at: new Date(),
    });

    return res.status(201).json({
      message: "Thanh toán thành công. Bạn đã sở hữu khóa học.",
      order,
      enrollment,
    });
  } catch (error) {
    return res.status(500).json({ message: "Không thể tạo đơn hàng", error: error.message });
  }
};