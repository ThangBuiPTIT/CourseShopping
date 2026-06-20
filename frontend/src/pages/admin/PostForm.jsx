import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import AdminSidebar from "../../components/admin/Sidebar";
import { createPost, getPostById, updatePost } from "../../services/api";

const PostForm = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditMode = useMemo(() => Boolean(id), [id]);

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(isEditMode);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!isEditMode) return;
    const token = localStorage.getItem("token");
    if (!token) return;

    const run = async () => {
      try {
        const post = await getPostById(id, token);
        setTitle(post.title || "");
        setContent(post.content || "");
      } catch (error) {
        setMessage(error.response?.data?.message || "Không thể tải dữ liệu bài viết");
      } finally {
        setLoading(false);
      }
    };

    run();
  }, [id, isEditMode]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem("token");
    if (!token) return;

    setSaving(true);
    setMessage("");

    try {
      const payload = { title, content };
      if (isEditMode) {
        await updatePost(id, payload, token);
      } else {
        await createPost(payload, token);
      }

      navigate("/admin/posts");
    } catch (error) {
      setMessage(error.response?.data?.message || "Không thể lưu bài viết");
    } finally {
      setSaving(false);
    }
  };

  return (
    <main className="min-h-[calc(100vh-64px)] bg-slate-100 p-4 sm:p-6">
      <div className="mx-auto flex w-full max-w-[1320px] flex-col gap-6 lg:flex-row">
        <AdminSidebar />

        <section className="flex-1 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h1 className="text-2xl font-bold text-slate-900">{isEditMode ? "Chỉnh sửa bài viết" : "Tạo bài viết mới"}</h1>

          {message && <div className="mt-4 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{message}</div>}

          {loading ? (
            <p className="mt-4 text-sm text-slate-500">Đang tải dữ liệu...</p>
          ) : (
            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">Tiêu đề</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">Nội dung</label>
                <textarea
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  required
                  rows={10}
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={saving}
                className="rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
              >
                {saving ? "Đang lưu..." : isEditMode ? "Cập nhật bài viết" : "Tạo bài viết"}
              </button>
            </form>
          )}
        </section>
      </div>
    </main>
  );
};

export default PostForm;
