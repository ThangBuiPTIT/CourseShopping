import {
  getRevenueStatsService,
  getTopCoursesService,
  getDashboardStatsService
} from "../services/statistics.service.js";

/**
 * GET /api/admin/statistics/revenue
 * Query params: type=day|month|year, fromDate, toDate
 */
export const getCourseRevenueStats = async (req, res) => {
  try {
    const { type, fromDate, toDate } = req.query;

    const stats = await getRevenueStatsService({ fromDate, toDate });
    return res.status(200).json(stats);
  } catch (error) {
    return res.status(500).json({
      message: "Không thể tải thống kê doanh thu",
      error: error.message
    });
  }
};

/**
 * GET /api/admin/statistics/top-courses
 * Query params: limit, sortBy
 */
export const getTopCourses = async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 5;
    const sortBy = req.query.sortBy || "students"; // 'students' hoặc 'revenue'

    if (sortBy !== "students" && sortBy !== "revenue") {
      return res.status(400).json({
        message: "sortBy không hợp lệ. Chỉ chấp nhận 'students' hoặc 'revenue'."
      });
    }

    const topCourses = await getTopCoursesService(limit, sortBy);
    return res.status(200).json(topCourses);
  } catch (error) {
    return res.status(500).json({
      message: "Không thể tải thống kê top khóa học",
      error: error.message
    });
  }
};

/**
 * GET /api/admin/statistics/dashboard
 * Query params: type=day|month|year, fromDate, toDate
 */
export const getDashboardStats = async (req, res) => {
  try {
    const { type = "month", fromDate, toDate } = req.query;

    if (type !== "day" && type !== "month" && type !== "year") {
      return res.status(400).json({
        message: "type không hợp lệ. Chỉ chấp nhận 'day', 'month' hoặc 'year'."
      });
    }

    const dashboardStats = await getDashboardStatsService({ type, fromDate, toDate });
    return res.status(200).json(dashboardStats);
  } catch (error) {
    return res.status(500).json({
      message: "Không thể tải thống kê tổng quan",
      error: error.message
    });
  }
};
