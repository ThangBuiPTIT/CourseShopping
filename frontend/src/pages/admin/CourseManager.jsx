import { useEffect, useState } from "react";
import AdminSidebar from "../../components/admin/Sidebar";
import { createAdminCourse, deleteAdminCourse, getAdminCourses, updateAdminCourse } from "../../services/api";

const defaultForm = { title: "", description: "", thumbnail_url: "", price: 0 };

const CourseManager = () => {
  const token = localStorage.getItem("token");
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [courses, setCourses] = useState([]);
  const [editingId, setEditingId] = useState("");
  const [form, setForm] = useState(defaultForm);

  const loadCourses = async () => {
    const data = await getAdminCourses(token);
    setCourses(data);
  };

  useEffect(() => {
    if (!token) return;
    const run = async () => {
      try {
        setLoading(true);
        setMessage("");
        await loadCourses();
      } catch (error) {
        setMessage(error.response?.data?.message || "Không thể tải danh sách khóa học");
      } finally {
        setLoading(false);
      }
    };
    run();
  }, [token]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setMessage("");
      if (editingId) {
        await updateAdminCourse(editingId, form, token);
      } else {
        await createAdminCourse(form, token);
      }
      setEditingId("");
      setForm(defaultForm);
      await loadCourses();
    } catch (error) {
      setMessage(error.response?.data?.message || "Không thể lưu khóa học");
    }
  };

  return (
    <main className="min-h-[calc(100vh-64px)] bg-slate-100 p-4 sm:p-6">
      <div className="mx-auto flex w-full max-w-[1320px] flex-col gap-6 lg:flex-row">
        <AdminSidebar />
        <section className="flex-1 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h1 className="text-2xl font-bold text-slate-900">Quản lý khóa học</h1>
          {message && <div className="mt-3 rounded border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{message}</div>}

          <form onSubmit={handleSubmit} className="mt-4 grid gap-3 rounded-lg border border-slate-200 p-4">
            <input value={form.title} onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))} placeholder="Tên khóa học" className="rounded border border-slate-300 px-3 py-2 text-sm" required />
            <textarea value={form.description} onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))} placeholder="Mô tả" rows={3} className="rounded border border-slate-300 px-3 py-2 text-sm" required />
            <input value={form.thumbnail_url} onChange={(e) => setForm((p) => ({ ...p, thumbnail_url: e.target.value }))} placeholder="Thumbnail URL" className="rounded border border-slate-300 px-3 py-2 text-sm" required />
            <input type="number" min={0} value={form.price} onChange={(e) => setForm((p) => ({ ...p, price: Number(e.target.value) }))} placeholder="Giá" className="rounded border border-slate-300 px-3 py-2 text-sm" required />
            <div className="flex gap-2">
              <button className="rounded bg-blue-600 px-4 py-2 text-sm font-semibold text-white">{editingId ? "Cập nhật" : "Thêm khóa học"}</button>
              {editingId && (
                <button type="button" onClick={() => { setEditingId(""); setForm(defaultForm); }} className="rounded border border-slate-300 px-4 py-2 text-sm">
                  Hủy sửa
                </button>
              )}
            </div>
          </form>

          {loading ? (
            <p className="mt-4 text-sm text-slate-500">Đang tải dữ liệu...</p>
          ) : (
            <div className="mt-4 space-y-2">
              {courses.map((course) => (
                <div key={course._id} className="rounded border border-slate-200 p-3">
                  <p className="font-semibold text-slate-900">{course.title}</p>
                  <p className="text-xs text-slate-500">Giá: {Number(course.price || 0).toLocaleString("vi-VN")}đ</p>
                  <div className="mt-2 flex gap-2">
                    <button
                      onClick={() => {
                        setEditingId(course._id);
                        setForm({
                          title: course.title || "",
                          description: course.description || "",
                          thumbnail_url: course.thumbnail_url || "",
                          price: Number(course.price || 0),
                        });
                      }}
                      className="rounded bg-amber-500 px-3 py-1 text-xs font-semibold text-white"
                    >
                      Sửa
                    </button>
                    <button
                      onClick={async () => {
                        if (!window.confirm("Xóa khóa học này?")) return;
                        await deleteAdminCourse(course._id, token);
                        await loadCourses();
                      }}
                      className="rounded bg-red-600 px-3 py-1 text-xs font-semibold text-white"
                    >
                      Xóa
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
};

export default CourseManager;
