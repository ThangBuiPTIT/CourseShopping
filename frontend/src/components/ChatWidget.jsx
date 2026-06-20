import { useEffect, useMemo, useRef, useState } from "react";
import { clearAIHistory, getAIHistory } from "../services/api";
import { connectSocket, disconnectSocket } from "../services/socket";

const LANGUAGES = [
  { label: "English", value: "english" },
  { label: "Vietnamese", value: "vietnamese" },
  { label: "Japanese", value: "japanese" },
  { label: "Korean", value: "korean" },
  { label: "Chinese", value: "chinese" },
];

const languageStorageKey = "ai_study_chat_language";

const ChatWidget = () => {
  const token = localStorage.getItem("token");
  const messagesEndRef = useRef(null);
  const socketRef = useRef(null);
  const activeAssistantIdRef = useRef(null);

  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [language, setLanguage] = useState(() => localStorage.getItem(languageStorageKey) || "english");
  const [isTyping, setIsTyping] = useState(false);
  const [error, setError] = useState("");

  const canSend = useMemo(() => Boolean(input.trim()) && !loading, [input, loading]);

  useEffect(() => {
    localStorage.setItem(languageStorageKey, language);
  }, [language]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, isTyping, isOpen]);

  useEffect(() => {
    if (!isOpen || !token) return;

    let unmounted = false;

    const setup = async () => {
      try {
        setLoading(true);
        setError("");

        const history = await getAIHistory(language, token);
        if (unmounted) return;
        setMessages(history || []);

        const socket = connectSocket(token);
        socketRef.current = socket;

        const onTyping = () => {
          if (unmounted) return;
          setIsTyping(true);

          const assistantId = `assistant-${Date.now()}`;
          activeAssistantIdRef.current = assistantId;
          setMessages((prev) => [...prev, { _id: assistantId, role: "assistant", content: "", createdAt: new Date().toISOString() }]);
        };

        const onReceiveMessage = (chunk) => {
          if (unmounted || typeof chunk !== "string") return;

          setMessages((prev) => {
            const assistantId = activeAssistantIdRef.current;
            if (!assistantId) return prev;

            return prev.map((item) => (item._id === assistantId ? { ...item, content: `${item.content || ""}${chunk}` } : item));
          });
        };

        const onDone = () => {
          if (unmounted) return;
          activeAssistantIdRef.current = null;
          setIsTyping(false);
        };

        const onError = (payload) => {
          if (unmounted) return;
          setIsTyping(false);
          activeAssistantIdRef.current = null;
          setError(payload?.message || "Realtime chat error");
        };

        socket.on("AI_TYPING", onTyping);
        socket.on("RECEIVE_MESSAGE", onReceiveMessage);
        socket.on("AI_DONE", onDone);
        socket.on("SOCKET_ERROR", onError);

        socketRef.current.__cleanupAI = () => {
          socket.off("AI_TYPING", onTyping);
          socket.off("RECEIVE_MESSAGE", onReceiveMessage);
          socket.off("AI_DONE", onDone);
          socket.off("SOCKET_ERROR", onError);
        };
      } catch (err) {
        if (unmounted) return;
        setError(err?.response?.data?.message || "Không thể tải lịch sử AI chat");
      } finally {
        if (!unmounted) setLoading(false);
      }
    };

    setup();

    return () => {
      unmounted = true;
      activeAssistantIdRef.current = null;
      setIsTyping(false);
      if (socketRef.current?.__cleanupAI) socketRef.current.__cleanupAI();
      disconnectSocket();
    };
  }, [isOpen, token, language]);

  const handleSend = () => {
    const message = input.trim();
    if (!message || !socketRef.current) return;

    setMessages((prev) => [...prev, { _id: `user-${Date.now()}`, role: "user", content: message, createdAt: new Date().toISOString() }]);
    setInput("");
    setError("");

    socketRef.current.emit("SEND_MESSAGE", {
      message,
      language,
    });
  };

  const handleClearChat = async () => {
    if (!token) return;
    if (!window.confirm("Bạn có chắc chắn muốn xóa cuộc hội thoại này?")) return;
    try {
      setLoading(true);
      await clearAIHistory(language, token);
      setMessages([]);
      setError("");
    } catch (err) {
      setError(err?.response?.data?.message || "Không thể xóa lịch sử chat");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-[70] font-sans antialiased">
      {!isOpen ? (
        <button
          onClick={() => setIsOpen(true)}
          className="flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-tr from-indigo-600 via-purple-600 to-pink-500 text-white shadow-2xl hover:scale-105 active:scale-95 transition-all duration-300 relative group animate-bounce"
          style={{ animationDuration: '3s' }}
          title="Open AI Study Assistant"
        >
          <span className="absolute -top-1 -right-1 flex h-3.5 w-3.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-pink-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-pink-500"></span>
          </span>
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-7 h-7">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 18.75a6 6 0 0 0 6-6v-1.5m-6 7.5a6 6 0 0 1-6-6v-1.5m6 7.5v3.75m-3.75 0h7.5M12 15.75a3 3 0 0 1-3-3V4.5a3 3 0 1 1 6 0v8.25a3 3 0 0 1-3 3Z" />
          </svg>
        </button>
      ) : (
        <div className="flex h-[550px] w-[370px] max-w-[calc(100vw-24px)] flex-col overflow-hidden rounded-2xl shadow-2xl border border-slate-200/80 bg-white/95 backdrop-blur-md transition-all duration-300 animate-in fade-in slide-in-from-bottom-6">
          {/* Header */}
          <div className="flex items-center justify-between bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 px-4 py-3.5 text-white">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-tr from-purple-500 to-pink-500 shadow">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5 text-white">
                  <path d="M11.7 2.805a.75.75 0 0 1 .6 0A13.606 13.606 0 0 1 19.5 9.58c0 2.578 1.157 4.884 2.996 6.425a.75.75 0 0 1-.365 1.344c-1.87.258-3.414 1.321-4.28 2.89a.75.75 0 0 1-1.307-.732 10.563 10.563 0 0 0 3.738-4.605 10.547 10.547 0 0 0-3.504-4.577.75.75 0 0 1-.09-1.077 12.062 12.062 0 0 0 2.612-4.838 12.062 12.062 0 0 0-5.7-4.102.75.75 0 0 1-.497-.73V2.805ZM2.796 16.005a.75.75 0 0 1 .365-1.344 13.606 13.606 0 0 0 7.2-6.775.75.75 0 0 1 1.38.643 15.105 15.105 0 0 1-7.29 8.016.75.75 0 0 1-1.125-.54h-.53Z" />
                  <path d="M12 10.875a1.125 1.125 0 1 0 0-2.25 1.125 1.125 0 0 0 0 2.25Z" />
                </svg>
              </div>
              <div>
                <p className="text-sm font-bold tracking-wide">AI Study Coach</p>
                <div className="flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                  <span className="text-[10px] text-slate-300 font-medium">Gemini 1.5 Active</span>
                </div>
              </div>
            </div>
            <button 
              onClick={() => setIsOpen(false)} 
              className="rounded-full p-1 text-slate-400 hover:text-white hover:bg-white/10 transition-colors duration-200" 
              title="Close"
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-5 h-5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Configuration toolbar */}
          <div className="flex items-center gap-2 border-b border-slate-100 bg-slate-50/80 px-4 py-2.5">
            <div className="flex items-center gap-1.5 flex-1">
              <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Target:</span>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="flex-1 rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-medium text-slate-700 shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              >
                {LANGUAGES.map((lang) => (
                  <option key={lang.value} value={lang.value}>
                    {lang.label}
                  </option>
                ))}
              </select>
            </div>
            <button
              onClick={handleClearChat}
              disabled={messages.length === 0}
              className="flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-600 shadow-sm hover:bg-slate-50 hover:text-red-600 disabled:opacity-50 disabled:hover:text-slate-600 disabled:cursor-not-allowed transition-all duration-200"
              type="button"
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.8} stroke="currentColor" className="w-3.5 h-3.5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
              </svg>
              Clear
            </button>
          </div>

          {/* Main Messages area */}
          <div className="flex-1 overflow-y-auto bg-slate-50/50 p-4">
            <div className="space-y-3.5">
              {messages.length === 0 && !loading && (
                <div className="flex flex-col items-center justify-center text-center py-8 px-4 h-full">
                  <div className="h-12 w-12 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center mb-3">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 7.5h1.5m-1.5 3h1.5m-7.5 3h7.5m-7.5 3h7.5m3-9h3.375c.621 0 1.125.504 1.125 1.125V18a2.25 2.25 0 0 1-2.25 2.25H5.25A2.25 2.25 0 0 1 3 18V6.125c0-.621.504-1.125 1.125-1.125H9.75M9 5.25h6m-6 3.75h6M9 12h6m-6 3.75h6" />
                    </svg>
                  </div>
                  <p className="text-xs font-semibold text-slate-700 mb-1">AI Study Assistant is ready!</p>
                  <p className="text-[11px] text-slate-500 leading-relaxed max-w-[200px]">
                    I can correct your grammar, explain vocabulary, or help you learn languages. Send a message to start!
                  </p>
                </div>
              )}

              {messages.map((message) => {
                const isUser = message.role === "user";
                return (
                  <div 
                    key={message._id || `${message.createdAt}-${message.content}`} 
                    className={`flex ${isUser ? "justify-end" : "justify-start"} items-start gap-2.5`}
                  >
                    {!isUser && (
                      <div className="h-7 w-7 flex-shrink-0 rounded-full bg-gradient-to-tr from-purple-500 to-pink-500 text-white font-bold text-[10px] flex items-center justify-center shadow animate-fade-in">
                        AI
                      </div>
                    )}
                    <div 
                      className={`max-w-[78%] rounded-2xl px-3.5 py-2.5 text-xs shadow-sm leading-relaxed whitespace-pre-wrap break-words transition-all duration-150 ${
                        isUser 
                          ? "bg-gradient-to-br from-indigo-500 to-indigo-600 text-white rounded-tr-none font-medium" 
                          : "bg-white text-slate-800 border border-slate-100 rounded-tl-none"
                      }`}
                    >
                      {message.content}
                    </div>
                  </div>
                );
              })}

              {isTyping && (
                <div className="flex justify-start items-center gap-2.5">
                  <div className="h-7 w-7 flex-shrink-0 rounded-full bg-gradient-to-tr from-purple-500 to-pink-500 text-white font-bold text-[10px] flex items-center justify-center shadow">
                    AI
                  </div>
                  <div className="bg-white border border-slate-100 rounded-2xl rounded-tl-none px-4 py-3 shadow-sm flex items-center gap-1">
                    <span className="h-1.5 w-1.5 rounded-full bg-indigo-500 animate-bounce" style={{ animationDelay: '0ms' }}></span>
                    <span className="h-1.5 w-1.5 rounded-full bg-indigo-500 animate-bounce" style={{ animationDelay: '150ms' }}></span>
                    <span className="h-1.5 w-1.5 rounded-full bg-indigo-500 animate-bounce" style={{ animationDelay: '300ms' }}></span>
                  </div>
                </div>
              )}
              {loading && <p className="text-[10px] italic text-slate-400 text-center">Loading conversation...</p>}
              {error && (
                <div className="mx-2 flex items-center gap-2 rounded-xl bg-red-50 border border-red-100 px-3 py-2 text-xs text-red-700 animate-pulse">
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4 flex-shrink-0">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9 3.75h.008v.008H12v-.008Z" />
                  </svg>
                  <span>{error}</span>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>
          </div>

          {/* Message Input toolbar */}
          <div className="border-t border-slate-100 p-3 bg-white">
            <div className="flex items-center gap-2 bg-slate-50 border border-slate-200/80 rounded-full pl-4 pr-1.5 py-1.5 focus-within:ring-2 focus-within:ring-indigo-500 focus-within:border-indigo-500 focus-within:bg-white transition-all duration-200">
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && canSend && handleSend()}
                placeholder="Message study assistant..."
                className="flex-1 bg-transparent border-none outline-none text-xs text-slate-700 placeholder-slate-400"
              />
              <button
                onClick={handleSend}
                disabled={!canSend}
                className="h-8 w-8 rounded-full bg-indigo-600 flex items-center justify-center text-white hover:bg-indigo-700 disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-indigo-600 shadow-sm transition-all duration-200"
              >
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.2} stroke="currentColor" className="w-4 h-4">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 12L3.269 3.126A59.768 59.768 0 0121.485 12 59.77 59.77 0 013.27 20.876L5.999 12zm0 0h7.5" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ChatWidget;
