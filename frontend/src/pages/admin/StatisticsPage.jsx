import React from "react";
import AdminSidebar from "../../components/admin/Sidebar";
import useStatistics from "../../hooks/useStatistics";
import HeaderFilter from "../../components/statistics/HeaderFilter";
import StatsCards from "../../components/statistics/StatsCards";
import StatsCharts from "../../components/statistics/StatsCharts";
import StatsTable from "../../components/statistics/StatsTable";

const StatisticsPage = () => {
  const {
    filters,
    updateFilters,
    handleApplyFilters,
    dashboardData,
    courseStats,
    allCourseStatsCount,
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
  } = useStatistics();

  return (
    <main className="min-h-[calc(100vh-64px)] bg-slate-100 p-4 sm:p-6">
      <div className="mx-auto flex w-full max-w-[1320px] flex-col gap-6 lg:flex-row">
        {/* Sidebar điều hướng Admin */}
        <AdminSidebar />

        {/* Vùng nội dung thống kê chính */}
        <section className="flex-1 space-y-6">
          {/* Header Dashboard */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <h1 className="text-2xl font-bold text-slate-900">Thống kê khóa học</h1>
            <p className="mt-1 text-sm text-slate-500">
              Phân tích hiệu quả doanh thu và sự tương tác của học viên trên toàn hệ thống học trực tuyến.
            </p>
          </div>

          {/* Hiển thị lỗi nếu có */}
          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 shadow-sm">
              <div className="flex gap-2">
                <svg className="h-5 w-5 shrink-0 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span>{error}</span>
              </div>
            </div>
          )}

          {/* 1. Các thẻ chỉ số tích lũy tổng quan */}
          <StatsCards data={dashboardData} />

          {/* 2. Thanh lọc dữ liệu theo thời gian */}
          <HeaderFilter
            filters={filters}
            updateFilters={updateFilters}
            handleApplyFilters={handleApplyFilters}
            loading={loading}
          />

          {/* Hiển thị spinner khi tải lại biểu đồ hoặc bảng */}
          {loading ? (
            <div className="flex h-64 items-center justify-center rounded-xl border border-slate-200 bg-white shadow-sm">
              <div className="flex flex-col items-center gap-3">
                <svg className="h-10 w-10 animate-spin text-blue-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                <p className="text-sm font-semibold text-slate-500">Đang đồng bộ dữ liệu hệ thống...</p>
              </div>
            </div>
          ) : (
            <>
              {/* 3. Các Biểu đồ Trực quan */}
              <StatsCharts
                filters={filters}
                dashboardData={dashboardData}
                topCourses={topCourses}
              />

              {/* 4. Bảng thống kê chi tiết & Phân trang */}
              <StatsTable
                courseStats={courseStats}
                allCourseStatsCount={allCourseStatsCount}
                searchQuery={searchQuery}
                setSearchQuery={setSearchQuery}
                sortConfig={sortConfig}
                handleSort={handleSort}
                currentPage={currentPage}
                setCurrentPage={setCurrentPage}
                totalPages={totalPages}
              />
            </>
          )}
        </section>
      </div>
    </main>
  );
};

export default StatisticsPage;
