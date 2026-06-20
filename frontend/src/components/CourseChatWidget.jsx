import { useEffect, useMemo, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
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

const getDisplayName = (user = {}) => {
  const fullName = [user.first_name, user.last_name].filter(Boolean).join(" ").trim();
  return fullName || user.username || "User";
};

const extractCourseIdFromPath = (pathname = "") => {
  const segments = pathname.split("/").filter(Boolean);
  if (segments.length < 2) return null;

  if (segments[0] === "learn") return segments[1] || null;
  if (segments[0] === "course") return segments[1] || null;
  if (segments[0] === "chat") return segments[1] || null;
  if (segments[0] === "checkout") return segments[1] || null;

  return null;
};

const CourseChatWidget = ({ courseId }) => {
  const location = useLocation();
  const token = localStorage.getItem("token");
  const currentUser = useMemo(() => decodeTokenPayload(token || ""), [token]);
  const socketRef = useRef(null);
  const activeCourseId = useMemo(() => {
    const fromPath = extractCourseIdFromPath(location.pathname);
    return courseId || fromPath || localStorage.getItem("activeChatCourseId") || null;
  }, [courseId, location.pathname]);

  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [messages, setMessages] = useState([]);
  const [content, setContent] = useState("");

  useEffect(() => {
    if (!isOpen || !token || !activeCourseId) return;

    let unmounted = false;

    const setupChat = async () => {
      try {
        setLoading(true);
        setError("");

        const history = await getMessagesByCourse(activeCourseId, token);
        if (unmounted) return;
        setMessages(history || []);

        const socket = connectSocket(token);
        socketRef.current = socket;
        socket.emit("JOIN_ROOM", { courseId: activeCourseId });

        const onReceiveMessage = (message) => {
          setMessages((prev) => [...prev, message]);
        };

        const onSocketError = (payload) => {
          setError(payload?.message || "Lỗi chat realtime");
        };

        socket.on("RECEIVE_MESSAGE", onReceiveMessage);
        socket.on("SOCKET_ERROR", onSocketError);

        socketRef.current.__cleanup = () => {
          socket.off("RECEIVE_MESSAGE", onReceiveMessage);
          socket.off("SOCKET_ERROR", onSocketError);
        };
      } catch (err) {
        if (!unmounted) {
          setError(err.response?.data?.message || "Không thể mở chat khóa học");
        }
      } finally {
        if (!unmounted) setLoading(false);
      }
    };

    setupChat();

    return () => {
      unmounted = true;
      if (socketRef.current?.__cleanup) socketRef.current.__cleanup();
      disconnectSocket();
    };
  }, [isOpen, activeCourseId, token]);

  useEffect(() => {
    if (activeCourseId) {
      localStorage.setItem("activeChatCourseId", activeCourseId);
    }
  }, [activeCourseId]);

  const handleSend = () => {
    const normalized = content.trim();
    if (!normalized || !socketRef.current) return;

    socketRef.current.emit("SEND_MESSAGE", {
      courseId: activeCourseId,
      content: normalized,
    });

    setContent("");
  };

  return (
    <div className="fixed bottom-6 right-6 z-[60]">
      {!isOpen ? (
        <button
          onClick={() => setIsOpen(true)}
          className="flex h-14 w-14 items-center justify-center rounded-full bg-blue-600 text-2xl text-white shadow-xl hover:bg-blue-700"
          title="Mở chat khóa học"
        >
          💬
        </button>
      ) : (
        <div className="flex h-[500px] w-[360px] max-w-[calc(100vw-24px)] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
          <div className="flex items-center justify-between bg-blue-600 px-4 py-3 text-white">
            <div>
              <p className="text-sm font-semibold">Chat realtime khóa học</p>
              <p className="text-[11px] opacity-80">{activeCourseId ? `Course: ${activeCourseId}` : "Chưa chọn khóa học"}</p>
            </div>
            <button onClick={() => setIsOpen(false)} className="text-lg leading-none opacity-90 hover:opacity-100" title="Đóng">
              ×
            </button>
          </div>

          {error && <p className="mx-3 mt-2 rounded bg-red-50 px-2 py-1 text-xs text-red-700">{error}</p>}

          <div className="flex-1 overflow-y-auto bg-slate-50 p-3">
            {!activeCourseId ? (
              <p className="text-center text-sm text-slate-500">Hãy vào một trang khóa học để bắt đầu chat.</p>
            ) : loading ? (
              <p className="text-center text-sm text-slate-500">Đang tải tin nhắn...</p>
            ) : (
              <div className="space-y-2">
                {messages.map((message) => {
                  const isMine = String(message.user?._id) === String(currentUser?.id);
                  return (
                    <div key={message._id || `${message.createdAt}-${message.content}`} className={`flex ${isMine ? "justify-end" : "justify-start"}`}>
                      <div
                        className={`max-w-[82%] rounded-2xl px-3 py-2 text-sm shadow-sm ${
                          isMine ? "bg-green-500 text-white" : "bg-gray-200 text-slate-800"
                        }`}
                      >
                        {!isMine && <p className="mb-1 text-[11px] font-semibold text-slate-600">{getDisplayName(message.user)}</p>}
                        <p className="whitespace-pre-wrap break-words">{message.content}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="flex items-center gap-2 border-t border-slate-200 p-3">
            <input
              value={content}
              onChange={(e) => setContent(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSend()}
              placeholder="Nhập tin nhắn..."
              className="flex-1 rounded-full border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
            />
            <button onClick={handleSend} className="rounded-full bg-blue-600 px-3 py-2 text-sm font-semibold text-white hover:bg-blue-700">
              Gửi
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default CourseChatWidget;
