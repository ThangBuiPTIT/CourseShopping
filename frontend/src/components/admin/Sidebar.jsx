import { Link, useLocation } from "react-router-dom";

const menus = [
  { to: "/admin", label: "Dashboard" },
  { to: "/admin/statistics", label: "Thống kê khóa học" },
  { to: "/admin/courses", label: "Quản lý khóa học" },
  { to: "/admin/chapters", label: "Quản lý chương" },
  { to: "/admin/videos", label: "Quản lý video" },
  { to: "/admin/exercises", label: "Quản lý bài tập" },
  { to: "/admin/flashcards", label: "Quản lý flashcard" },
];

const AdminSidebar = () => {
  const location = useLocation();

  return (
    <aside className="w-full rounded-xl border border-slate-200 bg-white p-4 lg:w-64 lg:min-h-[calc(100vh-120px)]">
      <h2 className="mb-4 text-lg font-semibold text-slate-900">Admin Panel</h2>
      <nav className="space-y-2">
        {menus.map((item) => {
          const isActive = location.pathname === item.to;
          return (
            <Link
              key={item.to}
              to={item.to}
              className={`block rounded-md px-3 py-2 text-sm font-medium transition ${
                isActive ? "bg-blue-600 text-white" : "text-slate-700 hover:bg-slate-100"
              }`}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
};

export default AdminSidebar;
