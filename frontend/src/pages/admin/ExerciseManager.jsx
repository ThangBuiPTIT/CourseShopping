import { useEffect, useMemo, useState } from "react";
import AdminSidebar from "../../components/admin/Sidebar";
import {
  createAdminExercise,
  deleteAdminExercise,
  getAdminChaptersByCourse,
  getAdminCourses,
  getAdminExercisesByChapter,
  updateAdminExercise,
} from "../../services/api";

const defaultPair = () => ({ content: "", summary_text: "" });

const defaultForm = {
  title: "",
  instruction: "",
  pairs: [defaultPair()],
};

const ExerciseManager = () => {
  const token = localStorage.getItem("token");
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState({ text: "", type: "error" });

  const [courses, setCourses] = useState([]);
  const [selectedCourseId, setSelectedCourseId] = useState("");
  const [chapters, setChapters] = useState([]);
  const [selectedChapterId, setSelectedChapterId] = useState("");
  const [exercises, setExercises] = useState([]);

  const [editingId, setEditingId] = useState("");
  const [form, setForm] = useState(defaultForm);
  const [submitting, setSubmitting] = useState(false);

  const selectedCourse = useMemo(
    () => courses.find((item) => String(item._id) === String(selectedCourseId)) || null,
    [courses, selectedCourseId]
  );

  const selectedChapter = useMemo(
    () => chapters.find((item) => String(item._id) === String(selectedChapterId)) || null,
    [chapters, selectedChapterId]
  );

  const showMessage = (text, type = "error") => setMessage({ text, type });
  const clearMessage = () => setMessage({ text: "", type: "error" });

  // ── Load courses ──────────────────────────────────────────────────────────
  const loadCourses = async () => {
    const data = await getAdminCourses(token);
    setCourses(data);
    if (!selectedCourseId && data.length) {
      setSelectedCourseId(data[0]._id);
    }
  };

  // ── Load chapters ─────────────────────────────────────────────────────────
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

  // ── Load exercises ────────────────────────────────────────────────────────
  const loadExercises = async (chapterId) => {
    if (!chapterId) {
      setExercises([]);
      return;
    }
    const data = await getAdminExercisesByChapter(chapterId, token);
    setExercises(data);
  };

  // ── Effects ───────────────────────────────────────────────────────────────
  useEffect(() => {
    if (!token) return;
    const run = async () => {
      try {
        setLoading(true);
        clearMessage();
        await loadCourses();
      } catch (err) {
        showMessage(err.response?.data?.message || "Không thể tải danh sách khóa học");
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
      } catch (err) {
        showMessage(err.response?.data?.message || "Không thể tải danh sách chương");
      }
    };
    run();
  }, [selectedCourseId]);

  useEffect(() => {
    if (!token) return;
    const run = async () => {
      try {
        await loadExercises(selectedChapterId);
      } catch (err) {
        showMessage(err.response?.data?.message || "Không thể tải danh sách bài tập");
      }
    };
    run();
  }, [selectedChapterId]);

  // ── Pair helpers ──────────────────────────────────────────────────────────
  const updatePair = (index, field, value) => {
    setForm((prev) => {
      const pairs = prev.pairs.map((p, i) => (i === index ? { ...p, [field]: value } : p));
      return { ...prev, pairs };
    });
  };

  const addPair = () => {
    setForm((prev) => ({ ...prev, pairs: [...prev.pairs, defaultPair()] }));
  };

  const removePair = (index) => {
    setForm((prev) => {
      if (prev.pairs.length <= 1) return prev;
      return { ...prev, pairs: prev.pairs.filter((_, i) => i !== index) };
    });
  };

  // ── Submit ────────────────────────────────────────────────────────────────
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedChapterId) return;

    const pairsWithOrder = form.pairs.map((p, i) => ({ ...p, sort_order: i + 1 }));
    const payload = {
      title: form.title,
      instruction: form.instruction,
      pairs: pairsWithOrder,
    };

    try {
      setSubmitting(true);
      clearMessage();
      if (editingId) {
        await updateAdminExercise(editingId, payload, token);
        showMessage("Cập nhật bài tập thành công!", "success");
      } else {
        await createAdminExercise(selectedChapterId, payload, token);
        showMessage("Thêm bài tập thành công!", "success");
      }
      setEditingId("");
      setForm(defaultForm);
      await loadExercises(selectedChapterId);
    } catch (err) {
      showMessage(err.response?.data?.message || "Không thể lưu bài tập");
    } finally {
      setSubmitting(false);
    }
  };

  // ── Edit ──────────────────────────────────────────────────────────────────
  const handleEdit = (exercise) => {
    setEditingId(exercise._id);
    setForm({
      title: exercise.title || "",
      instruction: exercise.instruction || "",
      pairs:
        exercise.pairs?.length
          ? exercise.pairs.map((p) => ({
              content: p.content || "",
              summary_text: p.summary_text || "",
            }))
          : [defaultPair()],
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // ── Delete ────────────────────────────────────────────────────────────────
  const handleDelete = async (id) => {
    if (!window.confirm("Bạn có chắc muốn xóa bài tập này? Toàn bộ cặp câu hỏi và kết quả liên quan sẽ bị xóa.")) return;
    try {
      clearMessage();
      await deleteAdminExercise(id, token);
      showMessage("Đã xóa bài tập.", "success");
      await loadExercises(selectedChapterId);
    } catch (err) {
      showMessage(err.response?.data?.message || "Không thể xóa bài tập");
    }
  };

  // ── Cancel edit ───────────────────────────────────────────────────────────
  const handleCancelEdit = () => {
    setEditingId("");
    setForm(defaultForm);
    clearMessage();
  };

  return (
    <main className="min-h-[calc(100vh-64px)] bg-slate-100 p-4 sm:p-6">
      <div className="mx-auto flex w-full max-w-[1320px] flex-col gap-6 lg:flex-row">
        <AdminSidebar />

        <section className="flex-1 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h1 className="text-2xl font-bold text-slate-900">Quản lý bài tập</h1>
          <p className="mt-1 text-sm text-slate-500">
            Mỗi bài tập gồm nhiều cặp: <span className="font-medium text-slate-700">Đoạn tiếng Anh</span> ↔{" "}
            <span className="font-medium text-slate-700">Nội dung tương ứng</span>. Học viên sẽ nối chúng với nhau.
          </p>

          {/* Notification */}
          {message.text && (
            <div
              className={`mt-3 rounded border px-3 py-2 text-sm ${
                message.type === "success"
                  ? "border-green-200 bg-green-50 text-green-700"
                  : "border-red-200 bg-red-50 text-red-700"
              }`}
            >
              {message.text}
            </div>
          )}

          {/* Course / Chapter selectors */}
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Chọn khóa học</label>
              <select
                value={selectedCourseId}
                onChange={(e) => setSelectedCourseId(e.target.value)}
                className="w-full rounded border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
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
                className="w-full rounded border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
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

          {/* Form */}
          <form onSubmit={handleSubmit} className="mt-5 rounded-lg border border-slate-200 bg-slate-50 p-4">
            <h2 className="mb-3 text-base font-semibold text-slate-800">
              {editingId ? "✏️ Chỉnh sửa bài tập" : "➕ Thêm bài tập mới"}
            </h2>

            <p className="mb-3 text-sm text-slate-600">
              Khóa học:{" "}
              <span className="font-semibold text-slate-800">{selectedCourse?.title || "Chưa chọn"}</span>
              {" / "}
              Chương:{" "}
              <span className="font-semibold text-slate-800">{selectedChapter?.title || "Chưa chọn"}</span>
            </p>

            {/* Title */}
            <div className="mb-3">
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Tiêu đề bài tập <span className="text-red-500">*</span>
              </label>
              <input
                value={form.title}
                onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                placeholder="VD: Bài tập nối câu - Unit 1"
                className="w-full rounded border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                required
              />
            </div>

            {/* Instruction */}
            <div className="mb-4">
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Hướng dẫn <span className="text-red-500">*</span>
              </label>
              <textarea
                value={form.instruction}
                onChange={(e) => setForm((p) => ({ ...p, instruction: e.target.value }))}
                placeholder="VD: Nối đoạn tiếng Anh với nội dung tương ứng"
                rows={2}
                className="w-full rounded border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                required
              />
            </div>

            {/* Pairs */}
            <div className="mb-4">
              <div className="mb-2 flex items-center justify-between">
                <label className="text-sm font-medium text-slate-700">
                  Các cặp câu hỏi <span className="text-red-500">*</span>
                  <span className="ml-1 text-xs font-normal text-slate-500">
                    (tối thiểu 1 cặp)
                  </span>
                </label>
                <button
                  type="button"
                  onClick={addPair}
                  className="flex items-center gap-1 rounded bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700 hover:bg-blue-100 border border-blue-200"
                >
                  + Thêm cặp
                </button>
              </div>

              {/* Column headers */}
              <div className="mb-1 grid grid-cols-[1fr_1fr_auto] gap-2 px-1">
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
                  Đoạn tiếng Anh
                </span>
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
                  Nội dung tương ứng
                </span>
                <span className="w-8" />
              </div>

              <div className="space-y-2">
                {form.pairs.map((pair, index) => (
                  <div
                    key={index}
                    className="grid grid-cols-[1fr_1fr_auto] gap-2 rounded-lg border border-slate-200 bg-white p-3"
                  >
                    {/* English paragraph */}
                    <div>
                      <textarea
                        value={pair.summary_text}
                        onChange={(e) => updatePair(index, "summary_text", e.target.value)}
                        placeholder={`Đoạn tiếng Anh #${index + 1}`}
                        rows={3}
                        className="w-full rounded border border-slate-300 px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                        required
                      />
                    </div>

                    {/* Vietnamese content */}
                    <div>
                      <textarea
                        value={pair.content}
                        onChange={(e) => updatePair(index, "content", e.target.value)}
                        placeholder={`Nội dung tương ứng #${index + 1}`}
                        rows={3}
                        className="w-full rounded border border-slate-300 px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                        required
                      />
                    </div>

                    {/* Remove button */}
                    <div className="flex items-start pt-1">
                      <button
                        type="button"
                        onClick={() => removePair(index)}
                        disabled={form.pairs.length <= 1}
                        title="Xóa cặp này"
                        className="flex h-7 w-7 items-center justify-center rounded text-slate-400 hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-30"
                      >
                        ✕
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-2">
              <button
                type="submit"
                disabled={!selectedChapterId || submitting}
                className="rounded bg-blue-600 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
              >
                {submitting ? "Đang lưu..." : editingId ? "Cập nhật bài tập" : "Thêm bài tập"}
              </button>
              {editingId && (
                <button
                  type="button"
                  onClick={handleCancelEdit}
                  className="rounded border border-slate-300 px-4 py-2 text-sm text-slate-700 hover:bg-slate-100"
                >
                  Hủy sửa
                </button>
              )}
            </div>
          </form>

          {/* Exercise list */}
          <div className="mt-6">
            <h2 className="mb-3 text-base font-semibold text-slate-800">
              Danh sách bài tập{" "}
              {selectedChapter ? (
                <span className="text-sm font-normal text-slate-500">
                  — chương: {selectedChapter.title}
                </span>
              ) : null}
            </h2>

            {loading ? (
              <p className="text-sm text-slate-500">Đang tải dữ liệu...</p>
            ) : !selectedChapterId ? (
              <p className="rounded border border-slate-200 bg-slate-50 px-4 py-6 text-center text-sm text-slate-400">
                Vui lòng chọn khóa học và chương để xem danh sách bài tập.
              </p>
            ) : exercises.length === 0 ? (
              <p className="rounded border border-slate-200 bg-slate-50 px-4 py-6 text-center text-sm text-slate-400">
                Chương này chưa có bài tập nào.
              </p>
            ) : (
              <div className="space-y-4">
                {exercises.map((exercise) => (
                  <div
                    key={exercise._id}
                    className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm"
                  >
                    {/* Exercise header */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-slate-900 truncate">{exercise.title}</p>
                        <p className="mt-0.5 text-xs text-slate-500 italic">{exercise.instruction}</p>
                        <p className="mt-1 text-xs text-slate-400">
                          {exercise.pairs?.length || 0} cặp câu hỏi
                        </p>
                      </div>
                      <div className="flex shrink-0 gap-2">
                        <button
                          onClick={() => handleEdit(exercise)}
                          className="rounded bg-amber-500 px-3 py-1 text-xs font-semibold text-white hover:bg-amber-600"
                        >
                          Sửa
                        </button>
                        <button
                          onClick={() => handleDelete(exercise._id)}
                          className="rounded bg-red-600 px-3 py-1 text-xs font-semibold text-white hover:bg-red-700"
                        >
                          Xóa
                        </button>
                      </div>
                    </div>

                    {/* Pairs preview */}
                    {exercise.pairs?.length > 0 && (
                      <div className="mt-3 overflow-hidden rounded border border-slate-100">
                        {/* Table header */}
                        <div className="grid grid-cols-2 bg-slate-100 px-3 py-1.5">
                          <span className="text-xs font-semibold text-slate-600">Đoạn tiếng Anh</span>
                          <span className="text-xs font-semibold text-slate-600">Nội dung tương ứng</span>
                        </div>
                        {/* Table rows */}
                        {exercise.pairs.map((pair, idx) => (
                          <div
                            key={pair.paragraph_id || idx}
                            className={`grid grid-cols-2 gap-2 px-3 py-2 text-sm ${
                              idx % 2 === 0 ? "bg-white" : "bg-slate-50"
                            }`}
                          >
                            <p className="text-slate-700 leading-snug">{pair.summary_text}</p>
                            <p className="text-slate-700 leading-snug">{pair.content}</p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      </div>
    </main>
  );
};

export default ExerciseManager;
