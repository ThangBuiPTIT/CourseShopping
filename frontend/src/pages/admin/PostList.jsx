import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AdminSidebar from "../../components/admin/Sidebar";
import { deletePost, getPosts } from "../../services/api";

const PostList = () => {
  const navigate = useNavigate();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) return;

    const run = async () => {
      try {
        const data = await getPosts(token);
        setPosts(data);
      } catch (error) {
        setMessage(error.response?.data?.message || "Không thể tải danh sách bài viết");
      } finally {
        setLoading(false);
      }
    };

    run();
  }, []);

  const handleDelete = async (id) => {
    const token = localStorage.getItem("token");
    if (!token) return;

    if (!window.confirm("Bạn có chắc muốn xóa bài viết này?")) return;

    try {
      await deletePost(id, token);
      setPosts((prev) => prev.filter((item) => item._id !== id));
    } catch (error) {
      setMessage(error.response?.data?.message || "Không thể xóa bài viết");
    }
  };

  return (
    <main className="min-h-[calc(100vh-64px)] bg-slate-100 p-4 sm:p-6">
      <div className="mx-auto flex w-full max-w-[1320px] flex-col gap-6 lg:flex-row">
        <AdminSidebar />

        <section className="flex-1 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <h1 className="text-2xl font-bold text-slate-900">Quản lý bài viết</h1>
            <Link to="/admin/posts/new" className="rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700">
              + Thêm bài viết
            </Link>
          </div>

          {message && <div className="mb-4 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{message}</div>}

          {loading ? (
            <p className="text-sm text-slate-500">Đang tải dữ liệu...</p>
          ) : posts.length === 0 ? (
            <p className="text-sm text-slate-500">Chưa có bài viết nào.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full border border-slate-200 text-sm">
                <thead className="bg-slate-50 text-slate-700">
                  <tr>
                    <th className="border-b border-slate-200 px-4 py-2 text-left">Tiêu đề</th>
                    <th className="border-b border-slate-200 px-4 py-2 text-left">Tác giả</th>
                    <th className="border-b border-slate-200 px-4 py-2 text-left">Hành động</th>
                  </tr>
                </thead>
                <tbody>
                  {posts.map((post) => (
                    <tr key={post._id} className="hover:bg-slate-50">
                      <td className="border-b border-slate-100 px-4 py-2 font-medium text-slate-800">{post.title}</td>
                      <td className="border-b border-slate-100 px-4 py-2 text-slate-600">{post.author_id?.email || "N/A"}</td>
                      <td className="border-b border-slate-100 px-4 py-2">
                        <div className="flex gap-2">
                          <button
                            onClick={() => navigate(`/admin/posts/edit/${post._id}`)}
                            className="rounded bg-amber-500 px-3 py-1.5 text-xs font-semibold text-white hover:bg-amber-600"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleDelete(post._id)}
                            className="rounded bg-red-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-700"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </main>
  );
};

export default PostList;
