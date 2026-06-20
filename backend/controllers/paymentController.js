import mongoose from "mongoose";
import Payment from "../models/Payment.js";
import Course from "../models/Course.js";
import Enrollment from "../models/Enrollment.js";

const BANK_ID = "970422";
const ACCOUNT_NO = "0327702376";
const ACCOUNT_NAME = "BUI QUANG THANG";
const TEMPLATE = "compact";

const AUTO_CONFIRM_AFTER_MS = 30 * 1000; // Fake: tự động xác nhận sau 30 giây

const buildTransferContent = (courseId, userId) => `C${courseId}U${userId}`;

const buildQrUrl = ({ amount, transferContent }) =>
  `https://img.vietqr.io/image/${BANK_ID}-${ACCOUNT_NO}-${TEMPLATE}.png?amount=${amount}&addInfo=${encodeURIComponent(
    transferContent
  )}&accountName=${encodeURIComponent(ACCOUNT_NAME)}`;

const ensureEnrollment = async (userId, courseId) => {
  const existed = await Enrollment.findOne({ user_id: userId, course_id: courseId });
  if (existed) return existed;

  return Enrollment.create({
    user_id: userId,
    course_id: courseId,
    enrolled_at: new Date(),
  });
};

const markPaymentAsPaid = async (payment) => {
  if (payment.status === "paid") return payment;

  payment.status = "paid";
  await payment.save();
  await ensureEnrollment(payment.userId, payment.courseId);
  return payment;
};

export const createPayment = async (req, res) => {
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

    const amount = course.price;
    const transferContent = buildTransferContent(courseId, userId);
    const qrUrl = buildQrUrl({ amount, transferContent });

    const payment = await Payment.create({
      userId,
      courseId,
      amount,
      transferContent,
      status: "pending",
    });

    return res.status(201).json({
      qrUrl,
      amount,
      transferContent,
      paymentId: payment._id,
    });
  } catch (error) {
    return res.status(500).json({ message: "Không thể tạo thanh toán", error: error.message });
  }
};

export const getPaymentStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const requesterId = req.user?.id;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "paymentId không hợp lệ" });
    }

    const payment = await Payment.findById(id);
    if (!payment) {
      return res.status(404).json({ message: "Không tìm thấy thanh toán" });
    }

    if (String(payment.userId) !== String(requesterId)) {
      return res.status(403).json({ message: "Bạn không có quyền truy cập thanh toán này" });
    }

    return res.status(200).json({
      paymentId: payment._id,
      status: payment.status,
      amount: payment.amount,
      transferContent: payment.transferContent,
    });
  } catch (error) {
    return res.status(500).json({ message: "Không thể lấy trạng thái thanh toán", error: error.message });
  }
};

export const checkPayment = async (req, res) => {
  try {
    const { transferContent, amount } = req.body;

    if (!transferContent || typeof amount !== "number") {
      return res.status(400).json({ message: "Thiếu transferContent hoặc amount" });
    }

    const payment = await Payment.findOne({
      transferContent,
      amount,
      status: "pending",
    }).sort({ createdAt: -1 });

    if (!payment) {
      return res.status(404).json({ message: "Không tìm thấy giao dịch pending phù hợp" });
    }

    await markPaymentAsPaid(payment);

    return res.status(200).json({
      message: "Đối soát thành công, thanh toán đã được xác nhận",
      paymentId: payment._id,
      status: "paid",
    });
  } catch (error) {
    return res.status(500).json({ message: "Không thể kiểm tra thanh toán", error: error.message });
  }
};

export const checkPendingPayments = async () => {
  try {
    const threshold = new Date(Date.now() - AUTO_CONFIRM_AFTER_MS);
    const pendingPayments = await Payment.find({
      status: "pending",
      createdAt: { $lte: threshold },
    });

    for (const payment of pendingPayments) {
      await markPaymentAsPaid(payment);
    }
  } catch (error) {
    console.error("[paymentCron] Lỗi auto-check pending payments:", error.message);
  }
};

setInterval(checkPendingPayments, 30 * 1000);
