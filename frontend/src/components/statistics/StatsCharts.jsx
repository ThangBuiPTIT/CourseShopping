import React from "react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend
} from "recharts";

// Bảng màu đẹp cho Pie Chart
const COLORS = [
  "#3b82f6", // Blue
  "#10b981", // Emerald
  "#8b5cf6", // Purple
  "#f59e0b", // Amber
  "#ef4444", // Red
  "#06b6d4", // Cyan
  "#ec4899", // Pink
  "#f97316"  // Orange
];

const formatCurrency = (value) => {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0
  }).format(value);
};

const formatNumber = (value) => {
  return new Intl.NumberFormat("vi-VN").format(value);
};

// Custom Tooltip cho Biểu đồ Đường (Line Chart)
const CustomLineTooltip = ({ active, payload, label, statisticType }) => {
  if (active && payload && payload.length) {
    const data = payload[0].value;
    return (
      <div className="rounded-lg border border-slate-200 bg-white p-3 shadow-md outline-none">
        <p className="text-xs font-semibold text-slate-500 mb-1">{label}</p>
        <p className="text-sm font-bold text-slate-800">
          {statisticType === "revenue"
            ? `Doanh thu: ${formatCurrency(data)}`
            : `Đăng ký mới: ${formatNumber(data)} học viên`}
        </p>
      </div>
    );
  }
  return null;
};

// Custom Tooltip cho Biểu đồ Cột (Bar Chart)
const CustomBarTooltip = ({ active, payload, statisticType }) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="rounded-lg border border-slate-200 bg-white p-3 shadow-md outline-none">
        <p className="text-sm font-bold text-slate-800 mb-1">{data.title}</p>
        <p className="text-xs font-semibold text-slate-500">
          {statisticType === "revenue"
            ? `Doanh thu: ${formatCurrency(data.totalRevenue)}`
            : `Học viên: ${formatNumber(data.totalStudents)} học viên`}
        </p>
      </div>
    );
  }
  return null;
};

// Custom Tooltip cho Biểu đồ Tròn (Pie Chart)
const CustomPieTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="rounded-lg border border-slate-200 bg-white p-3 shadow-md outline-none">
        <p className="text-sm font-bold text-slate-800 mb-1">{data.name}</p>
        <p className="text-xs font-semibold text-slate-500">
          Học viên: {formatNumber(data.value)} ({data.percent.toFixed(1)}%)
        </p>
      </div>
    );
  }
  return null;
};

const StatsCharts = ({ filters, dashboardData, topCourses }) => {
  const { statisticType } = filters;
  const { revenueSeries = [] } = dashboardData;

  // Chuẩn bị dữ liệu cho Pie Chart (Phần trăm học viên theo khóa học)
  const pieData = topCourses.map((course) => ({
    name: course.title.length > 25 ? course.title.substring(0, 25) + "..." : course.title,
    value: course.totalStudents
  }));

  // Tính toán phần trăm tương đối của từng khóa
  const totalStudentsPie = pieData.reduce((acc, curr) => acc + curr.value, 0);
  const pieDataWithPercent = pieData.map((item) => ({
    ...item,
    percent: totalStudentsPie > 0 ? (item.value / totalStudentsPie) * 100 : 0
  }));

  return (
    <div className="flex flex-col gap-6">
      {/* 1. Biểu đồ đường - Xu hướng theo thời gian */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md">
        <h3 className="text-lg font-semibold text-slate-800 mb-4">
          {statisticType === "revenue" ? "Doanh thu theo thời gian" : "Lượng học viên mới theo thời gian"}
        </h3>
        <div className="h-[300px] w-full">
          {revenueSeries.length === 0 ? (
            <div className="flex h-full items-center justify-center text-sm text-slate-400">
              Không có dữ liệu trong khoảng thời gian này
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={revenueSeries} margin={{ top: 10, right: 10, left: 10, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorLine" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8} />
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.1} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis
                  dataKey="date"
                  tickLine={false}
                  axisLine={false}
                  tick={{ fill: "#64748b", fontSize: 11 }}
                  dy={10}
                />
                <YAxis
                  tickLine={false}
                  axisLine={false}
                  tick={{ fill: "#64748b", fontSize: 11 }}
                  tickFormatter={(val) => (statisticType === "revenue" ? `${val / 1000}k` : val)}
                  dx={-10}
                />
                <Tooltip content={<CustomLineTooltip statisticType={statisticType} />} />
                <Line
                  type="monotone"
                  dataKey={statisticType === "revenue" ? "revenue" : "enrollments"}
                  stroke="#3b82f6"
                  strokeWidth={3}
                  dot={{ r: 4, stroke: "#3b82f6", strokeWidth: 2, fill: "#fff" }}
                  activeDot={{ r: 6, strokeWidth: 0, fill: "#3b82f6" }}
                />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>
      </section>

      {/* Grid 2 biểu đồ dưới */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* 2. Biểu đồ cột - Top khóa học */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md">
          <h3 className="text-lg font-semibold text-slate-800 mb-4">
            {statisticType === "revenue" ? "Top khóa học doanh thu cao" : "Top khóa học nhiều học viên nhất"}
          </h3>
          <div className="h-[300px] w-full">
            {topCourses.length === 0 ? (
              <div className="flex h-full items-center justify-center text-sm text-slate-400">
                Không có dữ liệu khóa học
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={topCourses} margin={{ top: 10, right: 10, left: 10, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis
                    dataKey="title"
                    tickLine={false}
                    axisLine={false}
                    tick={{ fill: "#64748b", fontSize: 10 }}
                    tickFormatter={(title) => (title.length > 12 ? title.substring(0, 12) + "..." : title)}
                    dy={10}
                  />
                  <YAxis
                    tickLine={false}
                    axisLine={false}
                    tick={{ fill: "#64748b", fontSize: 11 }}
                    tickFormatter={(val) => (statisticType === "revenue" ? `${val / 1000}k` : val)}
                    dx={-10}
                  />
                  <Tooltip content={<CustomBarTooltip statisticType={statisticType} />} />
                  <Bar
                    dataKey={statisticType === "revenue" ? "totalRevenue" : "totalStudents"}
                    fill={statisticType === "revenue" ? "#3b82f6" : "#10b981"}
                    radius={[6, 6, 0, 0]}
                    maxBarSize={45}
                  />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </section>

        {/* 3. Biểu đồ tròn - Tỷ lệ học viên */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md">
          <h3 className="text-lg font-semibold text-slate-800 mb-4">
            Tỷ lệ học viên đăng ký theo khóa học
          </h3>
          <div className="flex h-[300px] flex-col sm:flex-row items-center justify-center gap-4">
            {pieDataWithPercent.length === 0 ? (
              <div className="text-sm text-slate-400">Không có dữ liệu học viên</div>
            ) : (
              <>
                <div className="h-[220px] w-[220px] shrink-0">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Tooltip content={<CustomPieTooltip />} />
                      <Pie
                        data={pieDataWithPercent}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={4}
                        dataKey="value"
                      >
                        {pieDataWithPercent.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                    </PieChart>
                  </ResponsiveContainer>
                </div>

                <div className="flex flex-col gap-2 overflow-y-auto max-h-[250px] pr-2 text-xs">
                  {pieDataWithPercent.map((entry, index) => (
                    <div key={index} className="flex items-center gap-2">
                      <span
                        className="h-3 w-3 shrink-0 rounded-full"
                        style={{ backgroundColor: COLORS[index % COLORS.length] }}
                      />
                      <span className="font-medium text-slate-600 truncate max-w-[150px] sm:max-w-[200px]" title={entry.name}>
                        {entry.name}
                      </span>
                      <span className="font-bold text-slate-800">
                        {entry.percent.toFixed(1)}%
                      </span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </section>
      </div>
    </div>
  );
};

export default StatsCharts;
