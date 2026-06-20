import { useEffect, useState } from "react";
import AdminSidebar from "../../components/admin/Sidebar";
import { getAdminStats } from "../../services/api";

const cards = [
  { key: "totalUsers", label: "Tổng Users", color: "bg-blue-50 text-blue-700" },
  { key: "totalCourses", label: "Tổng Khóa học", color: "bg-emerald-50 text-emerald-700" },
  { key: "totalChapters", label: "Tổng Chương", color: "bg-purple-50 text-purple-700" },
  { key: "totalVideos", label: "Tổng Video", color: "bg-amber-50 text-amber-700" },
];

const Dashboard = () => {
  const [stats, setStats] = useState({ totalUsers: 0, totalCourses: 0, totalChapters: 0, totalVideos: 0 });
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) return;

    const run = async () => {
      try {
        const data = await getAdminStats(token);
        setStats(data);
      } catch (error) {
        setMessage(error.response?.data?.message || "Không thể tải dashboard");
      } finally {
        setLoading(false);
      }
    };

    run();
  }, []);

  return (
    <main className="min-h-[calc(100vh-64px)] bg-slate-100 p-4 sm:p-6">
      <div className="mx-auto flex w-full max-w-[1320px] flex-col gap-6 lg:flex-row">
        <AdminSidebar />

        <section className="flex-1 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h1 className="text-2xl font-bold text-slate-900">Admin Dashboard</h1>
          <p className="mt-1 text-sm text-slate-500">Tổng quan hệ thống</p>

          {message && <div className="mt-4 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{message}</div>}

          {loading ? (
            <div className="mt-6 text-sm text-slate-500">Đang tải thống kê...</div>
          ) : (
            <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
              {cards.map((card) => (
                <article key={card.key} className={`rounded-lg p-4 ${card.color}`}>
                  <p className="text-sm font-medium">{card.label}</p>
                  <p className="mt-2 text-3xl font-bold">{stats[card.key] ?? 0}</p>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
};

export default Dashboard;
