import { useEffect, useMemo, useState } from "react";
import AdminSidebar from "../../components/admin/Sidebar";
import {
  createAdminChapter,
  deleteAdminChapter,
  getAdminChaptersByCourse,
  getAdminCourses,
  updateAdminChapter,
} from "../../services/api";

const defaultForm = { title: "", description: "", sort_order: 1 };

const ChapterManager = () => {
  const token = localStorage.getItem("token");
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  const [courses, setCourses] = useState([]);
  const [selectedCourseId, setSelectedCourseId] = useState("");
  const [chapters, setChapters] = useState([]);

  const [editingId, setEditingId] = useState("");
  const [form, setForm] = useState(defaultForm);

  const selectedCourse = useMemo(
    () => courses.find((item) => String(item._id) === String(selectedCourseId)) || null,
    [courses, selectedCourseId]
  );

  const loadCourses = async () => {
    const data = await getAdminCourses(token);
    setCourses(data);
    if (!selectedCourseId && data.length) {
      setSelectedCourseId(data[0]._id);
    }
  };

  const loadChapters = async (courseId) => {
    if (!courseId) {
      setChapters([]);
      return;
    }
    const data = await getAdminChaptersByCourse(courseId, token);
    setChapters(data);
  };

  useEffect(() => {
    if (!token) return;
    const run = async () => {
      try {
        setLoading(true);
        setMessage("");
        await loadCourses();
      } catch (error) {
        setMessage(error.response?.data?.message || "Không thể tải dữ liệu khóa học");
      } finally {
        setLoading(false);
      }
    };
    run();
  }, [token]);

  useEffect(() => {
    if (!token) return;
    const run = async () => {
      try {
        await loadChapters(selectedCourseId);
      } catch (error) {
        setMessage(error.response?.data?.message || "Không thể tải danh sách chương");
      }
    };
    run();
  }, [selectedCourseId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedCourseId) return;
    try {
      setMessage("");
      if (editingId) {
        await updateAdminChapter(editingId, form, token);
      } else {
        await createAdminChapter(selectedCourseId, form, token);
      }
      setEditingId("");
      setForm(defaultForm);
      await loadChapters(selectedCourseId);
    } catch (error) {
      setMessage(error.response?.data?.message || "Không thể lưu chương");
    }
  };

  return (
    <main className="min-h-[calc(100vh-64px)] bg-slate-100 p-4 sm:p-6">
      <div className="mx-auto flex w-full max-w-[1320px] flex-col gap-6 lg:flex-row">
        <AdminSidebar />
        <section className="flex-1 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h1 className="text-2xl font-bold text-slate-900">Quản lý chương</h1>
          {message && <div className="mt-3 rounded border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{message}</div>}

          <div className="mt-4">
            <label className="mb-1 block text-sm font-medium text-slate-700">Chọn khóa học</label>
            <select
              value={selectedCourseId}
              onChange={(e) => setSelectedCourseId(e.target.value)}
              className="w-full rounded border border-slate-300 px-3 py-2 text-sm"
            >
              <option value="">-- Chọn khóa học --</option>
              {courses.map((course) => (
                <option key={course._id} value={course._id}>
                  {course.title}
                </option>
              ))}
            </select>
          </div>

          <form onSubmit={handleSubmit} className="mt-4 grid gap-3 rounded-lg border border-slate-200 p-4">
            <p className="text-sm text-slate-600">Đang thêm chương cho: <span className="font-semibold">{selectedCourse?.title || "Chưa chọn"}</span></p>
            <input value={form.title} onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))} placeholder="Tên chương" className="rounded border border-slate-300 px-3 py-2 text-sm" required />
            <textarea value={form.description} onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))} placeholder="Mô tả" rows={2} className="rounded border border-slate-300 px-3 py-2 text-sm" />
            <input type="number" min={1} value={form.sort_order} onChange={(e) => setForm((p) => ({ ...p, sort_order: Number(e.target.value) }))} placeholder="Thứ tự" className="rounded border border-slate-300 px-3 py-2 text-sm" required />
            <div className="flex gap-2">
              <button disabled={!selectedCourseId} className="rounded bg-blue-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">{editingId ? "Cập nhật" : "Thêm chương"}</button>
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
              {chapters.map((chapter) => (
                <div key={chapter._id} className="rounded border border-slate-200 p-3">
                  <p className="font-semibold text-slate-900">{chapter.sort_order}. {chapter.title}</p>
                  {chapter.description && <p className="text-xs text-slate-500">{chapter.description}</p>}
                  <div className="mt-2 flex gap-2">
                    <button
                      onClick={() => {
                        setEditingId(chapter._id);
                        setForm({
                          title: chapter.title || "",
                          description: chapter.description || "",
                          sort_order: Number(chapter.sort_order || 1),
                        });
                      }}
                      className="rounded bg-amber-500 px-3 py-1 text-xs font-semibold text-white"
                    >
                      Sửa
                    </button>
                    <button
                      onClick={async () => {
                        if (!window.confirm("Xóa chương này?")) return;
                        await deleteAdminChapter(chapter._id, token);
                        await loadChapters(selectedCourseId);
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

export default ChapterManager;
