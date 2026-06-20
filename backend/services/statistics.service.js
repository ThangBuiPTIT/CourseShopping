import Course from "../models/Course.js";
import Order from "../models/Order.js";
import Enrollment from "../models/Enrollment.js";
import User from "../models/User.js";

/**
 * Thống kê doanh thu và lượt đăng ký của từng khóa học trong khoảng thời gian chỉ định
 * @param {Object} filters
 * @param {string} filters.fromDate
 * @param {string} filters.toDate
 */
export const getRevenueStatsService = async ({ fromDate, toDate }) => {
  const matchOrderStage = { status: "completed" };

  if (fromDate || toDate) {
    matchOrderStage.createdAt = {};
    if (fromDate) {
      matchOrderStage.createdAt.$gte = new Date(fromDate);
    }
    if (toDate) {
      const toDateEnd = new Date(toDate);
      toDateEnd.setHours(23, 59, 59, 999);
      matchOrderStage.createdAt.$lte = toDateEnd;
    }
  }

  // Sử dụng Aggregation xuất phát từ Course để lấy đầy đủ danh sách khóa học (kể cả khóa chưa có doanh thu)
  const stats = await Course.aggregate([
    {
      $lookup: {
        from: "orders",
        let: { courseId: "$_id" },
        pipeline: [
          {
            $match: {
              $expr: {
                $and: [
                  { $eq: ["$course_id", "$$courseId"] },
                  { $eq: ["$status", "completed"] },
                  ...(fromDate ? [{ $gte: ["$createdAt", new Date(fromDate)] }] : []),
                  ...(toDate ? [{ $lte: ["$createdAt", (() => {
                    const d = new Date(toDate);
                    d.setHours(23, 59, 59, 999);
                    return d;
                  })()] }] : [])
                ]
              }
            }
          }
        ],
        as: "matchedOrders"
      }
    },
    {
      $project: {
        _id: 0,
        courseId: "$_id",
        courseTitle: "$title",
        totalRevenue: { $sum: "$matchedOrders.total_amount" },
        totalEnrollments: { $size: "$matchedOrders" },
        createdAt: "$createdAt",
        status: { $literal: "Đang bán" }
      }
    },
    { $sort: { totalRevenue: -1 } }
  ]);

  return stats;
};

/**
 * Thống kê top khóa học phổ biến nhất hoặc có doanh thu cao nhất
 * @param {number} limit
 * @param {string} sortBy - 'students' | 'revenue'
 */
export const getTopCoursesService = async (limit = 5, sortBy = "students") => {
  const sortKey = sortBy === "revenue" ? "totalRevenue" : "totalStudents";

  const topCourses = await Course.aggregate([
    {
      $lookup: {
        from: "enrollments",
        localField: "_id",
        foreignField: "course_id",
        as: "enrollments"
      }
    },
    {
      $lookup: {
        from: "orders",
        let: { courseId: "$_id" },
        pipeline: [
          {
            $match: {
              $expr: {
                $and: [
                  { $eq: ["$course_id", "$$courseId"] },
                  { $eq: ["$status", "completed"] }
                ]
              }
            }
          }
        ],
        as: "completedOrders"
      }
    },
    {
      $project: {
        _id: 0,
        courseId: "$_id",
        title: "$title",
        totalStudents: { $size: "$enrollments" },
        totalRevenue: { $sum: "$completedOrders.total_amount" }
      }
    },
    { $sort: { [sortKey]: -1 } },
    { $limit: limit }
  ]);

  return topCourses;
};

/**
 * Lấy số liệu dashboard tổng quan và chuỗi thời gian doanh thu/học viên
 * @param {Object} filters
 * @param {string} filters.type - 'day' | 'month' | 'year'
 * @param {string} filters.fromDate
 * @param {string} filters.toDate
 */
export const getDashboardStatsService = async ({ type = "month", fromDate, toDate }) => {
  // 1. Tính tổng số liệu tích lũy toàn hệ thống
  const [totalUsers, totalCourses, totalEnrollments, allTimeRevenueResult] = await Promise.all([
    User.countDocuments(),
    Course.countDocuments(),
    Enrollment.countDocuments(),
    Order.aggregate([
      { $match: { status: "completed" } },
      { $group: { _id: null, total: { $sum: "$total_amount" } } }
    ])
  ]);

  const totalRevenue = allTimeRevenueResult[0]?.total || 0;

  // 2. Lấy chuỗi thời gian (time-series) cho biểu đồ Line Chart
  const matchOrderStage = { status: "completed" };
  if (fromDate || toDate) {
    matchOrderStage.createdAt = {};
    if (fromDate) {
      matchOrderStage.createdAt.$gte = new Date(fromDate);
    }
    if (toDate) {
      const toDateEnd = new Date(toDate);
      toDateEnd.setHours(23, 59, 59, 999);
      matchOrderStage.createdAt.$lte = toDateEnd;
    }
  }

  // Xác định định dạng nhóm ngày/tháng/năm trong MongoDB
  let groupFormat = "%Y-%m-%d";
  if (type === "month") {
    groupFormat = "%Y-%m";
  } else if (type === "year") {
    groupFormat = "%Y";
  }

  const revenueSeries = await Order.aggregate([
    { $match: matchOrderStage },
    {
      $group: {
        _id: { $dateToString: { format: groupFormat, date: "$createdAt" } },
        revenue: { $sum: "$total_amount" },
        enrollments: { $sum: 1 }
      }
    },
    { $sort: { _id: 1 } },
    {
      $project: {
        _id: 0,
        date: "$_id",
        revenue: 1,
        enrollments: 1
      }
    }
  ]);

  return {
    totalUsers,
    totalCourses,
    totalRevenue,
    totalEnrollments,
    revenueSeries
  };
};
