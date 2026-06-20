import { useEffect, useState } from "react";
import AdminSidebar from "../../components/admin/Sidebar";
import {
  createFlashcard,
  createFlashcardTopic,
  deleteFlashcard,
  getFlashcardTopics,
  updateFlashcard,
} from "../../services/api";

const FlashcardAdmin = () => {
  const token = localStorage.getItem("token");
  const [topics, setTopics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState({ text: "", type: "error" });

  const [topicTitle, setTopicTitle] = useState("");
  const [newRows, setNewRows] = useState({});
  const [editingCell, setEditingCell] = useState(null);

  const showMessage = (text, type = "error") => setMessage({ text, type });

  const loadTopics = async () => {
    const data = await getFlashcardTopics(token);
    setTopics(data || []);
  };

  useEffect(() => {
    if (!token) return;
    const run = async () => {
      try {
        setLoading(true);
        await loadTopics();
      } catch (error) {
        showMessage(error.response?.data?.message || "Không thể tải flashcard");
      } finally {
        setLoading(false);
      }
    };
    run();
  }, [token]);

  const handleCreateTopic = async () => {
    if (!topicTitle.trim()) return;
    try {
      await createFlashcardTopic(topicTitle, token);
      setTopicTitle("");
      await loadTopics();
      showMessage("Tạo topic thành công", "success");
    } catch (error) {
      showMessage(error.response?.data?.message || "Không thể tạo topic");
    }
  };

  const handleNewRowChange = (topicId, field, value) => {
    setNewRows((prev) => ({
      ...prev,
      [topicId]: {
        term: prev[topicId]?.term || "",
        definition: prev[topicId]?.definition || "",
        [field]: value,
      },
    }));
  };

  const handleInlineAdd = async (topicId) => {
    const row = newRows[topicId] || { term: "", definition: "" };
    if (!row.term.trim() || !row.definition.trim()) return;

    try {
      await createFlashcard({ topic_id: topicId, term: row.term, definition: row.definition }, token);
      setNewRows((prev) => ({ ...prev, [topicId]: { term: "", definition: "" } }));
      await loadTopics();
    } catch (error) {
      showMessage(error.response?.data?.message || "Không thể thêm flashcard");
    }
  };

  const startEdit = (cardId, field, value) => {
    setEditingCell({ cardId, field, value });
  };

  const commitEdit = async () => {
    if (!editingCell) return;
    const { cardId, field, value } = editingCell;
    const trimmed = String(value || "").trim();

    setEditingCell(null);
    if (!trimmed) return;

    try {
      await updateFlashcard(cardId, { [field]: trimmed }, token);
      await loadTopics();
    } catch (error) {
      showMessage(error.response?.data?.message || "Không thể cập nhật flashcard");
    }
  };

  const handleDelete = async (cardId) => {
    try {
      await deleteFlashcard(cardId, token);
      await loadTopics();
    } catch (error) {
      showMessage(error.response?.data?.message || "Không thể xóa flashcard");
    }
  };

  return (
    <main className="min-h-[calc(100vh-64px)] bg-slate-100 p-4 sm:p-6">
      <div className="mx-auto flex w-full max-w-[1320px] flex-col gap-6 lg:flex-row">
        <AdminSidebar />

        <section className="flex-1 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h1 className="text-2xl font-bold text-slate-900">Quản lý Flashcard</h1>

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

          <div className="mt-4 flex flex-wrap gap-2">
            <input
              value={topicTitle}
              onChange={(e) => setTopicTitle(e.target.value)}
              placeholder="Nhập tên chủ đề"
              className="min-w-[280px] flex-1 rounded border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
            />
            <button
              onClick={handleCreateTopic}
              className="rounded bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
            >
              + Thêm chủ đề
            </button>
          </div>

          {loading ? (
            <p className="mt-6 text-sm text-slate-500">Đang tải dữ liệu...</p>
          ) : (
            <div className="mt-6 space-y-6">
              {topics.map((topic) => (
                <div key={topic._id} className="rounded-lg border border-slate-200 p-4">
                  <h2 className="text-lg font-semibold text-slate-900">Topic: {topic.title}</h2>

                  <div className="mt-3 overflow-x-auto">
                    <table className="min-w-full border border-slate-200 text-sm">
                      <thead className="bg-slate-50 text-slate-600">
                        <tr>
                          <th className="border border-slate-200 px-3 py-2 text-left">Term</th>
                          <th className="border border-slate-200 px-3 py-2 text-left">Definition</th>
                          <th className="border border-slate-200 px-3 py-2 text-center">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {(topic.flashcards || []).map((card) => (
                          <tr key={card._id} className="hover:bg-slate-50">
                            {["term", "definition"].map((field) => {
                              const isEditing = editingCell?.cardId === card._id && editingCell?.field === field;
                              return (
                                <td key={field} className="border border-slate-200 px-3 py-2">
                                  {isEditing ? (
                                    <input
                                      autoFocus
                                      value={editingCell.value}
                                      onChange={(e) => setEditingCell((prev) => ({ ...prev, value: e.target.value }))}
                                      onBlur={commitEdit}
                                      onKeyDown={(e) => {
                                        if (e.key === "Enter") commitEdit();
                                      }}
                                      className="w-full rounded border border-slate-300 px-2 py-1 focus:outline-none focus:ring-2 focus:ring-blue-400"
                                    />
                                  ) : (
                                    <button
                                      type="button"
                                      onClick={() => startEdit(card._id, field, card[field] || "")}
                                      className="w-full text-left"
                                    >
                                      {card[field]}
                                    </button>
                                  )}
                                </td>
                              );
                            })}

                            <td className="border border-slate-200 px-3 py-2 text-center">
                              <button
                                onClick={() => handleDelete(card._id)}
                                className="rounded bg-red-50 px-2 py-1 text-xs font-semibold text-red-600 hover:bg-red-100"
                              >
                                X
                              </button>
                            </td>
                          </tr>
                        ))}

                        <tr>
                          <td className="border border-slate-200 px-2 py-2">
                            <input
                              value={newRows[topic._id]?.term || ""}
                              onChange={(e) => handleNewRowChange(topic._id, "term", e.target.value)}
                              placeholder="Term"
                              className="w-full rounded border border-slate-300 px-2 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-300"
                            />
                          </td>
                          <td className="border border-slate-200 px-2 py-2">
                            <input
                              value={newRows[topic._id]?.definition || ""}
                              onChange={(e) => handleNewRowChange(topic._id, "definition", e.target.value)}
                              placeholder="Definition"
                              className="w-full rounded border border-slate-300 px-2 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-300"
                            />
                          </td>
                          <td className="border border-slate-200 px-2 py-2 text-center">
                            <button
                              onClick={() => handleInlineAdd(topic._id)}
                              className="rounded bg-emerald-600 px-3 py-1 text-xs font-semibold text-white hover:bg-emerald-700"
                            >
                              +
                            </button>
                          </td>
                        </tr>
                      </tbody>
                    </table>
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

export default FlashcardAdmin;
