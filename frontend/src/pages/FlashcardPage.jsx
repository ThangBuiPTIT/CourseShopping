import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import FlashcardCard from "../components/FlashcardCard";
import { createFlashcard, createFlashcardTopic, getFlashcardTopics } from "../services/api";

const FlashcardPage = () => {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [topics, setTopics] = useState([]);
  const [activeTopicId, setActiveTopicId] = useState("");
  const [currentIndex, setCurrentIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [newTopicTitle, setNewTopicTitle] = useState("");
  const [newTerm, setNewTerm] = useState("");
  const [newDefinition, setNewDefinition] = useState("");

  const loadTopics = async () => {
    const data = await getFlashcardTopics(token);
    setTopics(data || []);
    if (data?.length && !data.some((topic) => String(topic._id) === String(activeTopicId))) {
      setActiveTopicId(String(data[0]._id));
    }
  };

  useEffect(() => {
    if (!token) {
      navigate("/login", { replace: true });
      return;
    }

    const run = async () => {
      try {
        setLoading(true);
        setMessage("");
        await loadTopics();
      } catch (error) {
        if (error.response?.status === 401) {
          localStorage.removeItem("token");
          navigate("/login", { replace: true });
          return;
        }
        setMessage(error.response?.data?.message || "Không thể tải flashcard");
      } finally {
        setLoading(false);
      }
    };

    run();
  }, [navigate, token]);

  const activeTopic = useMemo(
    () => topics.find((topic) => String(topic._id) === String(activeTopicId)) || null,
    [topics, activeTopicId]
  );

  const cards = activeTopic?.flashcards || [];
  const currentCard = cards[currentIndex] || null;

  const handleSelectTopic = (topicId) => {
    setActiveTopicId(String(topicId));
    setCurrentIndex(0);
    setFlipped(false);
  };

  const handleNext = () => {
    if (!cards.length) return;
    setCurrentIndex((prev) => (prev + 1) % cards.length);
    setFlipped(false);
  };

  const handlePrev = () => {
    if (!cards.length) return;
    setCurrentIndex((prev) => (prev - 1 + cards.length) % cards.length);
    setFlipped(false);
  };

  const handleCreateTopic = async () => {
    if (!newTopicTitle.trim()) return;
    try {
      await createFlashcardTopic(newTopicTitle.trim(), token);
      setNewTopicTitle("");
      await loadTopics();
    } catch (error) {
      setMessage(error.response?.data?.message || "Không thể tạo topic mới");
    }
  };

  const handleCreateCard = async () => {
    if (!activeTopicId || !newTerm.trim() || !newDefinition.trim()) return;
    try {
      await createFlashcard(
        {
          topic_id: activeTopicId,
          term: newTerm.trim(),
          definition: newDefinition.trim(),
        },
        token
      );
      setNewTerm("");
      setNewDefinition("");
      await loadTopics();
    } catch (error) {
      setMessage(error.response?.data?.message || "Không thể thêm flashcard");
    }
  };

  if (loading) {
    return <main className="p-8 text-center text-slate-600">Đang tải flashcard...</main>;
  }

  return (
    <main className="min-h-[calc(100vh-64px)] bg-slate-100 px-4 py-8 sm:px-6">
      <section className="mx-auto grid w-full max-w-6xl grid-cols-1 gap-6 lg:grid-cols-[280px_1fr]">
        <aside className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <h2 className="mb-3 text-base font-bold text-slate-900">Topic từ vựng</h2>

          <div className="mb-3 space-y-2">
            <input
              value={newTopicTitle}
              onChange={(e) => setNewTopicTitle(e.target.value)}
              placeholder="Tạo topic riêng của bạn"
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
            />
            <button
              onClick={handleCreateTopic}
              className="w-full rounded-md bg-emerald-600 px-3 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
            >
              + Tạo topic
            </button>
          </div>

          <div className="space-y-2">
            {topics.map((topic) => {
              const isActive = String(topic._id) === String(activeTopicId);
              return (
                <button
                  key={topic._id}
                  onClick={() => handleSelectTopic(topic._id)}
                  className={`w-full rounded-md border px-3 py-2 text-left text-sm ${
                    isActive
                      ? "border-blue-600 bg-blue-50 font-semibold text-blue-700"
                      : "border-slate-200 text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  {topic.title}
                </button>
              );
            })}
          </div>
        </aside>

        <div className="flex min-h-[640px] flex-col rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
          {message && <p className="mb-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{message}</p>}

          {!activeTopic ? (
            <p className="text-center text-slate-500 my-auto">Chưa có topic flashcard. Vui lòng tạo hoặc chọn một topic ở danh sách bên trái.</p>
          ) : (
            <div className="flex flex-1 flex-col justify-between">
              {cards.length === 0 ? (
                <div className="flex flex-1 flex-col items-center justify-center py-10 my-auto">
                  <div className="h-12 w-12 rounded-full bg-slate-100 flex items-center justify-center mb-3">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6 text-slate-400">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v6m3-3H9m12 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
                    </svg>
                  </div>
                  <p className="text-sm font-semibold text-slate-700">Topic này chưa có flashcard nào.</p>
                  <p className="text-xs text-slate-500 mt-1">Hãy thêm thẻ từ vựng đầu tiên của bạn ở biểu mẫu bên dưới.</p>
                </div>
              ) : (
                <div className="flex flex-1 flex-col items-center justify-center">
                  <p className="mb-4 text-center text-sm text-slate-500">
                    Topic: <span className="font-semibold text-slate-800">{activeTopic.title}</span> — Card {currentIndex + 1}/{cards.length}
                  </p>

                  <div className="mb-4 flex flex-wrap items-center justify-center gap-2">
                    <button
                      onClick={() => navigate(`/flash-cards/learn/${activeTopic._id}/multiple-choice`)}
                      className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
                    >
                      Learn Multiple Choice
                    </button>
                    <button
                      onClick={() => navigate(`/flash-cards/learn/${activeTopic._id}/typing`)}
                      className="rounded-md bg-purple-600 px-4 py-2 text-sm font-semibold text-white hover:bg-purple-700"
                    >
                      Learn Typing
                    </button>
                    <button
                      onClick={() => navigate(`/flash-cards/match/${activeTopic._id}`)}
                      className="rounded-md bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
                    >
                      Match Game
                    </button>
                  </div>

                  <FlashcardCard
                    term={currentCard?.term || ""}
                    definition={currentCard?.definition || ""}
                    flipped={flipped}
                    onFlip={() => setFlipped((prev) => !prev)}
                  />

                  <div className="mt-6 flex items-center justify-center gap-3">
                    <button
                      onClick={handlePrev}
                      className="rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                    >
                      Previous
                    </button>
                    <button
                      onClick={handleNext}
                      className="rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
                    >
                      Next
                    </button>
                  </div>
                </div>
              )}

              {/* Form to add card is ALWAYS shown as long as activeTopic is selected */}
              <div className="mt-8 w-full max-w-xl mx-auto rounded-lg border border-slate-200 bg-slate-50 p-4 shadow-sm">
                <p className="mb-3 text-sm font-bold text-slate-700 flex items-center gap-1.5">
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.2} stroke="currentColor" className="w-4 h-4 text-blue-600">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                  </svg>
                  Thêm flashcard vào: <span className="text-blue-600 font-semibold">{activeTopic.title}</span>
                </p>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">Từ vựng (Term)</label>
                    <input
                      value={newTerm}
                      onChange={(e) => setNewTerm(e.target.value)}
                      placeholder="Ví dụ: Hello"
                      className="rounded-lg border border-slate-300 px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">Định nghĩa (Definition)</label>
                    <input
                      value={newDefinition}
                      onChange={(e) => setNewDefinition(e.target.value)}
                      placeholder="Ví dụ: Xin chào"
                      className="rounded-lg border border-slate-300 px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
                    />
                  </div>
                </div>
                <button
                  onClick={handleCreateCard}
                  className="mt-3.5 w-full sm:w-auto rounded-lg bg-blue-600 hover:bg-blue-700 px-4 py-2 text-xs font-semibold text-white shadow transition-all duration-200"
                >
                  + Thêm thẻ mới
                </button>
              </div>
            </div>
          )}
        </div>
      </section>
    </main>
  );
};

export default FlashcardPage;
