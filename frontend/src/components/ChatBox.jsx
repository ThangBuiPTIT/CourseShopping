const getDisplayName = (user = {}) => {
  const fullName = [user.first_name, user.last_name].filter(Boolean).join(" ").trim();
  return fullName || user.username || "User";
};

const ChatBox = ({ messages, currentUserId }) => {
  return (
    <div className="h-[460px] overflow-y-auto rounded-xl border border-slate-200 bg-slate-50 p-3">
      <div className="space-y-2">
        {messages.map((message) => {
          const isMine = String(message.user?._id) === String(currentUserId);

          return (
            <div key={message._id || `${message.createdAt}-${message.content}`} className={`flex ${isMine ? "justify-end" : "justify-start"}`}>
              <div
                className={`max-w-[80%] rounded-2xl px-3 py-2 text-sm shadow-sm ${
                  isMine ? "bg-green-500 text-white" : "bg-gray-200 text-slate-800"
                }`}
              >
                {!isMine && <p className="mb-1 text-xs font-semibold text-slate-600">{getDisplayName(message.user)}</p>}
                <p className="whitespace-pre-wrap break-words">{message.content}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default ChatBox;
