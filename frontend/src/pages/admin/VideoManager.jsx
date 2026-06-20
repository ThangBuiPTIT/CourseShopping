import { useEffect, useMemo, useState } from "react";
import AdminSidebar from "../../components/admin/Sidebar";
import {
  createAdminVideo,
  deleteAdminVideo,
  getAdminChaptersByCourse,
  getAdminCourses,
  getAdminVideosByChapter,
  updateAdminVideo,
} from "../../services/api";

const defaultForm = {
  title: "",
  description: "",
  video_url: "",
  duration_seconds: 0,
  sort_order: 1,
  is_free_preview: false,
};

const VideoManager = () => {
  const token = localStorage.getItem("token");
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  const [courses, setCourses] = useState([]);
  const [selectedCourseId, setSelectedCourseId] = useState("");
  const [chapters, setChapters] = useState([]);
  const [selectedChapterId, setSelectedChapterId] = useState("");
  const [videos, setVideos] = useState([]);

  const [editingId, setEditingId] = useState("");
  const [form, setForm] = useState(defaultForm);

  const selectedCourse = useMemo(
    () => courses.find((item) => String(item._id) === String(selectedCourseId)) || null,
    [courses, selectedCourseId]
  );

  const selectedChapter = useMemo(
    () => chapters.find((item) => String(item._id) === String(selectedChapterId)) || null,
    [chapters, selectedChapterId]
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
      setSelectedChapterId("");
      return;
    }
    const data = await getAdminChaptersByCourse(courseId, token);
    setChapters(data);
    if (!data.some((item) => String(item._id) === String(selectedChapterId))) {
      setSelectedChapterId(data[0]?._id || "");
    }
  };

  const loadVideos = async (chapterId) => {
    if (!chapterId) {
      setVideos([]);
      return;
    }
    const data = await getAdminVideosByChapter(chapterId, token);
    setVideos(data);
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

  useEffect(() => {
    if (!token) return;
    const run = async () => {
      try {
        await loadVideos(selectedChapterId);
      } catch (error) {
        setMessage(error.response?.data?.message || "Không thể tải danh sách video");
      }
    };
    run();
  }, [selectedChapterId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedChapterId) return;

    try {
      setMessage("");
      if (editingId) {
        await updateAdminVideo(editingId, form, token);
      } else {
        await createAdminVideo(selectedChapterId, form, token);
      }
      setEditingId("");
      setForm(defaultForm);
      await loadVideos(selectedChapterId);
    } catch (error) {
      setMessage(error.response?.data?.message || "Không thể lưu video");
    }
  };

  return (
    <main className="min-h-[calc(100vh-64px)] bg-slate-100 p-4 sm:p-6">
      <div className="mx-auto flex w-full max-w-[1320px] flex-col gap-6 lg:flex-row">
        <AdminSidebar />
        <section className="flex-1 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h1 className="text-2xl font-bold text-slate-900">Quản lý video</h1>
          {message && <div className="mt-3 rounded border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{message}</div>}

          <div className="mt-4 grid gap-3 md:grid-cols-2">
            <div>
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
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Chọn chương</label>
              <select
                value={selectedChapterId}
                onChange={(e) => setSelectedChapterId(e.target.value)}
                className="w-full rounded border border-slate-300 px-3 py-2 text-sm"
              >
                <option value="">-- Chọn chương --</option>
                {chapters.map((chapter) => (
                  <option key={chapter._id} value={chapter._id}>
                    {chapter.sort_order}. {chapter.title}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="mt-4 grid gap-3 rounded-lg border border-slate-200 p-4">
            <p className="text-sm text-slate-600">
              Đang thêm video cho: <span className="font-semibold">{selectedCourse?.title || "Chưa chọn khóa học"}</span>
              {" / "}
              <span className="font-semibold">{selectedChapter?.title || "Chưa chọn chương"}</span>
            </p>
            <input value={form.title} onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))} placeholder="Tên video" className="rounded border border-slate-300 px-3 py-2 text-sm" required />
            <textarea value={form.description} onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))} placeholder="Mô tả" rows={2} className="rounded border border-slate-300 px-3 py-2 text-sm" />
            <input value={form.video_url} onChange={(e) => setForm((p) => ({ ...p, video_url: e.target.value }))} placeholder="URL video" className="rounded border border-slate-300 px-3 py-2 text-sm" required />
            <div className="grid gap-3 md:grid-cols-2">
              <input type="number" min={0} value={form.duration_seconds} onChange={(e) => setForm((p) => ({ ...p, duration_seconds: Number(e.target.value) }))} placeholder="Thời lượng (giây)" className="rounded border border-slate-300 px-3 py-2 text-sm" />
              <input type="number" min={1} value={form.sort_order} onChange={(e) => setForm((p) => ({ ...p, sort_order: Number(e.target.value) }))} placeholder="Thứ tự" className="rounded border border-slate-300 px-3 py-2 text-sm" required />
            </div>
            <label className="flex items-center gap-2 text-sm text-slate-700">
              <input type="checkbox" checked={form.is_free_preview} onChange={(e) => setForm((p) => ({ ...p, is_free_preview: e.target.checked }))} />
              Video preview miễn phí
            </label>
            <div className="flex gap-2">
              <button disabled={!selectedChapterId} className="rounded bg-blue-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">{editingId ? "Cập nhật" : "Thêm video"}</button>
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
              {videos.map((video) => (
                <div key={video._id} className="rounded border border-slate-200 p-3">
                  <p className="font-semibold text-slate-900">{video.sort_order}. {video.title}</p>
                  <p className="text-xs text-slate-500">{video.duration_seconds || 0}s {video.is_free_preview ? "• Preview" : ""}</p>
                  <div className="mt-2 flex gap-2">
                    <button
                      onClick={() => {
                        setEditingId(video._id);
                        setForm({
                          title: video.title || "",
                          description: video.description || "",
                          video_url: video.video_url || "",
                          duration_seconds: Number(video.duration_seconds || 0),
                          sort_order: Number(video.sort_order || 1),
                          is_free_preview: Boolean(video.is_free_preview),
                        });
                      }}
                      className="rounded bg-amber-500 px-3 py-1 text-xs font-semibold text-white"
                    >
                      Sửa
                    </button>
                    <button
                      onClick={async () => {
                        if (!window.confirm("Xóa video này?")) return;
                        await deleteAdminVideo(video._id, token);
                        await loadVideos(selectedChapterId);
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

export default VideoManager;
