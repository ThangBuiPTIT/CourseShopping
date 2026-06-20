import React from "react";

const formatCurrency = (value) => {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND"
  }).format(value);
};

const formatNumber = (value) => {
  return new Intl.NumberFormat("vi-VN").format(value);
};

const formatDate = (dateString) => {
  if (!dateString) return "-";
  return new Date(dateString).toLocaleDateString("vi-VN", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  });
};

const StatsTable = ({
  courseStats,
  allCourseStatsCount,
  searchQuery,
  setSearchQuery,
  sortConfig,
  handleSort,
  currentPage,
  setCurrentPage,
  totalPages
}) => {
  
  // Render icon sắp xếp
  const renderSortIcon = (columnKey) => {
    if (sortConfig.key !== columnKey) {
      return (
        <svg className="ml-1 h-3.5 w-3.5 text-slate-400 opacity-60" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4" />
        </svg>
      );
    }
    if (sortConfig.direction === "asc") {
      return (
        <svg className="ml-1 h-3.5 w-3.5 text-blue-600 font-bold" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7l4-4m0 0l4 4m-4-4v18" />
        </svg>
      );
    }
    return (
      <svg className="ml-1 h-3.5 w-3.5 text-blue-600 font-bold" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 17l-4 4m0 0l-4-4m4 4V3" />
      </svg>
    );
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md">
      {/* Thanh công cụ bảng: Tìm kiếm */}
      <div className="mb-4 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <h3 className="text-lg font-semibold text-slate-800">Chi tiết hiệu quả khóa học</h3>
        
        <div className="relative w-full sm:w-72">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3">
            <svg className="h-4 w-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </span>
          <input
            type="text"
            placeholder="Tìm kiếm khóa học..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-slate-50 py-2 pl-9 pr-4 text-sm text-slate-700 outline-none transition focus:border-blue-500 focus:bg-white"
          />
        </div>
      </div>

      {/* Bảng hiển thị */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <th
                onClick={() => handleSort("courseTitle")}
                className="cursor-pointer py-3 px-4 transition hover:bg-slate-100 select-none rounded-l-lg"
              >
                <div className="flex items-center">
                  Tên khóa học {renderSortIcon("courseTitle")}
                </div>
              </th>
              <th
                onClick={() => handleSort("totalEnrollments")}
                className="cursor-pointer py-3 px-4 transition hover:bg-slate-100 select-none"
              >
                <div className="flex items-center">
                  Số học viên {renderSortIcon("totalEnrollments")}
                </div>
              </th>
              <th
                onClick={() => handleSort("totalRevenue")}
                className="cursor-pointer py-3 px-4 transition hover:bg-slate-100 select-none"
              >
                <div className="flex items-center">
                  Doanh thu {renderSortIcon("totalRevenue")}
                </div>
              </th>
              <th
                onClick={() => handleSort("createdAt")}
                className="cursor-pointer py-3 px-4 transition hover:bg-slate-100 select-none"
              >
                <div className="flex items-center">
                  Ngày tạo {renderSortIcon("createdAt")}
                </div>
              </th>
              <th className="py-3 px-4 rounded-r-lg">
                Trạng thái
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {courseStats.length === 0 ? (
              <tr>
                <td colSpan="5" className="py-8 text-center text-slate-400">
                  Không tìm thấy khóa học phù hợp.
                </td>
              </tr>
            ) : (
              courseStats.map((item) => (
                <tr key={item.courseId} className="transition hover:bg-slate-50">
                  <td className="py-3.5 px-4 font-semibold text-slate-800 break-words max-w-[280px]">
                    {item.courseTitle}
                  </td>
                  <td className="py-3.5 px-4 text-slate-600">
                    {formatNumber(item.totalEnrollments)} học viên
                  </td>
                  <td className="py-3.5 px-4 font-bold text-slate-900">
                    {formatCurrency(item.totalRevenue)}
                  </td>
                  <td className="py-3.5 px-4 text-slate-500">
                    {formatDate(item.createdAt)}
                  </td>
                  <td className="py-3.5 px-4">
                    <span className="inline-flex rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
                      {item.status}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Điều khiển phân trang */}
      {totalPages > 1 && (
        <div className="mt-4 flex flex-col items-center justify-between gap-4 border-t border-slate-100 pt-4 sm:flex-row">
          <p className="text-xs text-slate-500">
            Hiển thị trang <span className="font-bold text-slate-700">{currentPage}</span> / <span className="font-bold text-slate-700">{totalPages}</span> (Tổng số {allCourseStatsCount} khóa học)
          </p>
          <div className="flex gap-2">
            <button
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="rounded-lg border border-slate-200 px-3.5 py-1.5 text-xs font-medium text-slate-600 shadow-sm transition hover:bg-slate-50 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
            >
              Trở lại
            </button>
            
            {/* Phân số trang hiển thị nhanh */}
            {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((page) => (
              <button
                key={page}
                onClick={() => setCurrentPage(page)}
                className={`hidden h-8 w-8 rounded-lg text-xs font-bold transition sm:block ${
                  currentPage === page
                    ? "bg-blue-600 text-white"
                    : "border border-slate-200 text-slate-600 hover:bg-slate-50"
                }`}
              >
                {page}
              </button>
            ))}

            <button
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="rounded-lg border border-slate-200 px-3.5 py-1.5 text-xs font-medium text-slate-600 shadow-sm transition hover:bg-slate-50 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
            >
              Tiếp theo
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default StatsTable;
