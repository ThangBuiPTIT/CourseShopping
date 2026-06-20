import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import ChatBox from "../components/ChatBox";
import { getMessagesByCourse } from "../services/api";
import { connectSocket, disconnectSocket } from "../services/socket";

const decodeTokenPayload = (token) => {
  try {
    const payloadBase64 = token.split(".")[1];
    if (!payloadBase64) return null;
    const normalized = payloadBase64.replace(/-/g, "+").replace(/_/g, "/");
    return JSON.parse(window.atob(normalized));
  } catch {
    return null;
  }
};

const ChatPage = () => {
  const navigate = useNavigate();
  const { courseId } = useParams();
  const token = localStorage.getItem("token");
  const currentUser = useMemo(() => decodeTokenPayload(token || ""), [token]);

  const [loading, setLoading] = useState(true);
  const [messages, setMessages] = useState([]);
  const [content, setContent] = useState("");
  const [error, setError] = useState("");

  const socketRef = useRef(null);

  useEffect(() => {
    if (!token) {
      navigate("/login", { replace: true });
      return;
    }

    let isUnmounted = false;

    const run = async () => {
      try {
        setLoading(true);
        setError("");

        const history = await getMessagesByCourse(courseId, token);
        if (isUnmounted) return;
        setMessages(history || []);

        const socket = connectSocket(token);
        socketRef.current = socket;

        socket.emit("JOIN_ROOM", { courseId });

        socket.on("RECEIVE_MESSAGE", (message) => {
          setMessages((prev) => [...prev, message]);
        });

        socket.on("SOCKET_ERROR", (payload) => {
          setError(payload?.message || "Lỗi socket");
        });
      } catch (err) {
        if (err.response?.status === 401) {
          localStorage.removeItem("token");
          navigate("/login", { replace: true });
          return;
        }
        setError(err.response?.data?.message || "Không thể tải phòng chat");
      } finally {
        if (!isUnmounted) setLoading(false);
      }
    };

    run();

    return () => {
      isUnmounted = true;
      if (socketRef.current) {
        socketRef.current.off("RECEIVE_MESSAGE");
        socketRef.current.off("SOCKET_ERROR");
      }
      disconnectSocket();
    };
  }, [courseId, navigate, token]);

  const handleSend = () => {
    const normalized = content.trim();
    if (!normalized || !socketRef.current) return;

    socketRef.current.emit("SEND_MESSAGE", {
      courseId,
      content: normalized,
    });

    setContent("");
  };

  if (loading) {
    return <main className="p-8 text-center text-slate-600">Đang tải phòng chat...</main>;
  }

  return (
    <main className="min-h-[calc(100vh-64px)] bg-slate-100 p-4 sm:p-6">
      <section className="mx-auto flex h-[calc(100vh-120px)] w-full max-w-5xl flex-col rounded-xl bg-white p-4 shadow-sm sm:p-5">
        <header className="mb-4 border-b border-slate-200 pb-3">
          <h1 className="text-xl font-bold text-slate-900">Chat khóa học</h1>
          <p className="text-xs text-slate-500">Course ID: {courseId}</p>
        </header>

        {error && <p className="mb-3 rounded bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}

        <div className="flex-1 overflow-hidden">
          <ChatBox messages={messages} currentUserId={currentUser?.id} />
        </div>

        <div className="sticky bottom-0 mt-4 flex items-center gap-2 border-t border-slate-200 bg-white pt-3">
          <input
            value={content}
            onChange={(e) => setContent(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleSend();
            }}
            placeholder="Nhập tin nhắn..."
            className="flex-1 rounded-full border border-slate-300 px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
          />
          <button onClick={handleSend} className="rounded-full bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700">
            Send
          </button>
        </div>
      </section>
    </main>
  );
};

export default ChatPage;
