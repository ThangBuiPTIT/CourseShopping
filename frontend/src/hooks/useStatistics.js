import { useState, useEffect, useCallback } from "react";
import {
  getAdminDashboardStats,
  getAdminRevenueStats,
  getAdminTopCourses
} from "../services/api";

const useStatistics = () => {
  // Bộ lọc của Header
  const [filters, setFilters] = useState({
    statisticType: "revenue", // 'revenue' | 'enrollment'
    type: "month", // 'day' | 'month' | 'year'
    fromDate: "",
    toDate: ""
  });

  // Trạng thái dữ liệu API
  const [dashboardData, setDashboardData] = useState({
    totalUsers: 0,
    totalCourses: 0,
    totalRevenue: 0,
    totalEnrollments: 0,
    revenueSeries: []
  });
  const [courseStats, setCourseStats] = useState([]);
  const [topCourses, setTopCourses] = useState([]);

  // Loading và Error
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Tìm kiếm, Sắp xếp và Phân trang (Client-side)
  const [searchQuery, setSearchQuery] = useState("");
  const [sortConfig, setSortConfig] = useState({ key: "totalRevenue", direction: "desc" });
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  const fetchData = useCallback(async (activeFilters = filters) => {
    setLoading(true);
    setError("");
    const token = localStorage.getItem("token");
    if (!token) {
      setError("Bạn cần đăng nhập với quyền Admin.");
      setLoading(false);
      return;
    }

    try {
      const apiParams = {
        type: activeFilters.type,
        fromDate: activeFilters.fromDate || undefined,
        toDate: activeFilters.toDate || undefined
      };

      // 1. Tải tổng quan và chuỗi thời gian (dashboard stats)
      const dashboard = await getAdminDashboardStats(apiParams, token);
      setDashboardData(dashboard);

      // 2. Tải danh sách thống kê chi tiết các khóa học
      const courses = await getAdminRevenueStats(apiParams, token);
      setCourseStats(courses);

      // 3. Tải top khóa học phổ biến/doanh thu cao
      const top = await getAdminTopCourses(
        {
          limit: 5,
          sortBy: activeFilters.statisticType === "revenue" ? "revenue" : "students"
        },
        token
      );
      setTopCourses(top);

      // Reset trang về 1 khi tải lại dữ liệu mới
      setCurrentPage(1);
    } catch (err) {
      console.error("Lỗi khi tải dữ liệu thống kê:", err);
      setError(err.response?.data?.message || "Không thể tải dữ liệu thống kê admin");
    } finally {
      setLoading(false);
    }
  }, [filters]);

  // Gọi API lần đầu tiên khi render component
  useEffect(() => {
    fetchData();
  }, []);

  // Hàm thay đổi bộ lọc từ Header Filter
  const updateFilters = (newFilters) => {
    setFilters((prev) => {
      const updated = { ...prev, ...newFilters };
      return updated;
    });
  };

  // Nút Lọc dữ liệu kích hoạt call API
  const handleApplyFilters = () => {
    fetchData(filters);
  };

  // Logic Sắp xếp
  const handleSort = (key) => {
    let direction = "asc";
    if (sortConfig.key === key && sortConfig.direction === "asc") {
      direction = "desc";
    }
    setSortConfig({ key, direction });
  };

  // Lọc và Sắp xếp danh sách khóa học
  const getFilteredAndSortedCourses = () => {
    // 1. Lọc theo tìm kiếm
    let result = [...courseStats];
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      result = result.filter((c) => c.courseTitle.toLowerCase().includes(query));
    }

    // 2. Sắp xếp
    result.sort((a, b) => {
      let aVal = a[sortConfig.key];
      let bVal = b[sortConfig.key];

      // Xử lý kiểu Date
      if (sortConfig.key === "createdAt") {
        aVal = new Date(aVal).getTime();
        bVal = new Date(bVal).getTime();
      }

      // So sánh
      if (aVal < bVal) {
        return sortConfig.direction === "asc" ? -1 : 1;
      }
      if (aVal > bVal) {
        return sortConfig.direction === "asc" ? 1 : -1;
      }
      return 0;
    });

    return result;
  };

  const processedCourses = getFilteredAndSortedCourses();
  
  // Tính số trang và phân trang
  const totalPages = Math.ceil(processedCourses.length / itemsPerPage) || 1;
  const paginatedCourses = processedCourses.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  return {
    filters,
    updateFilters,
    handleApplyFilters,
    dashboardData,
    courseStats: paginatedCourses,
    allCourseStatsCount: processedCourses.length,
    topCourses,
    loading,
    error,
    searchQuery,
    setSearchQuery,
    sortConfig,
    handleSort,
    currentPage,
    setCurrentPage,
    totalPages
  };
};

export default useStatistics;
