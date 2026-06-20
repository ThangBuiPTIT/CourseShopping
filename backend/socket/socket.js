import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import { Server } from "socket.io";
import Chat from "../models/Chat.js";
import Enrollment from "../models/Enrollment.js";
import Message from "../models/Message.js";
import User from "../models/User.js";
import { streamFromGemini } from "../services/geminiService.js";

const getTokenFromSocket = (socket) => {
  const authToken = socket.handshake?.auth?.token;
  if (authToken) return String(authToken).replace(/^Bearer\s+/i, "");

  const authHeader = socket.handshake?.headers?.authorization;
  if (authHeader?.startsWith("Bearer ")) {
    return authHeader.split(" ")[1];
  }

  return null;
};

const isEnrolledCourse = async (userId, courseId) => {
  if (!mongoose.Types.ObjectId.isValid(courseId)) return false;
  const enrolled = await Enrollment.findOne({ user_id: userId, course_id: courseId }).lean();
  return Boolean(enrolled);
};

const normalizeLanguage = (language = "english") => String(language || "english").trim().toLowerCase();

const buildSystemPrompt = (language) => `You are a language learning assistant.

The user is learning: ${language}

Your tasks:
- Correct grammar mistakes
- Rewrite sentence
- Explain errors simply
- Suggest better vocabulary
- Translate if needed

Always respond in format:

Corrected sentence:
...

Explanation:
...

Better version:
...`;

const streamFromOpenAI = async ({ language, chatMessages, onChunk }) => {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    const fallback = `Corrected sentence:\n${chatMessages.at(-1)?.content || ""}\n\nExplanation:\nPlease set OPENAI_API_KEY to enable AI correction and explanation.\n\nBetter version:\nCould you please help me improve this sentence?`;
    onChunk(fallback);
    return fallback;
  }

  const payload = {
    model: process.env.OPENAI_MODEL || "gpt-4o-mini",
    temperature: 0.4,
    stream: true,
    messages: [
      {
        role: "system",
        content: buildSystemPrompt(language),
      },
      ...chatMessages.map((item) => ({
        role: item.role,
        content: item.content,
      })),
    ],
  };

  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok || !response.body) {
    const errorText = await response.text();
    throw new Error(errorText || "OpenAI streaming error");
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder("utf-8");
  let buffer = "";
  let fullText = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop() || "";

    for (const rawLine of lines) {
      const line = rawLine.trim();
      if (!line.startsWith("data:")) continue;

      const data = line.slice(5).trim();
      if (!data || data === "[DONE]") continue;

      try {
        const parsed = JSON.parse(data);
        const chunk = parsed?.choices?.[0]?.delta?.content || "";
        if (!chunk) continue;

        fullText += chunk;
        onChunk(chunk);
      } catch {
        // ignore invalid SSE chunk
      }
    }
  }

  return fullText;
};

const handleAIMessaging = async (socket, payload = {}) => {
  const userId = socket.user?.id;
  const message = String(payload.message || "").trim();
  const language = normalizeLanguage(payload.language);

  if (!message) return;

  const userEntry = {
    role: "user",
    content: message,
    createdAt: new Date(),
  };

  await Chat.findOneAndUpdate(
    { userId, language },
    {
      $setOnInsert: {
        userId,
        language,
      },
      $push: {
        messages: userEntry,
      },
    },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  const chat = await Chat.findOne({ userId, language }).lean();
  const history = (chat?.messages || []).slice(-20);

  socket.emit("AI_TYPING");

  let assistantReply = "";
  try {
    assistantReply = await streamFromGemini({
      language,
      chatMessages: history,
      onChunk: (chunk) => {
        socket.emit("RECEIVE_MESSAGE", chunk);
      },
    });
  } catch (error) {
    console.error("Gemini service error:", error);
    assistantReply = "Xin lỗi, hiện tại AI đang bận. Bạn thử lại sau ít phút nhé.";
    socket.emit("RECEIVE_MESSAGE", assistantReply);
  } finally {
    socket.emit("AI_DONE");
  }

  if (!assistantReply.trim()) return;

  await Chat.findOneAndUpdate(
    { userId, language },
    {
      $push: {
        messages: {
          role: "assistant",
          content: assistantReply,
          createdAt: new Date(),
        },
      },
    }
  );
};

export const initSocketServer = (httpServer) => {
  const io = new Server(httpServer, {
    cors: {
      origin: "*",
      methods: ["GET", "POST"],
    },
  });

  io.use((socket, next) => {
    try {
      const token = getTokenFromSocket(socket);
      if (!token) {
        return next(new Error("Thiếu token"));
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      socket.user = decoded;
      return next();
    } catch {
      return next(new Error("Token không hợp lệ"));
    }
  });

  io.on("connection", (socket) => {
    socket.on("JOIN_ROOM", async ({ courseId }) => {
      try {
        const userId = socket.user?.id;
        const hasAccess = await isEnrolledCourse(userId, courseId);
        if (!hasAccess) {
          socket.emit("SOCKET_ERROR", { message: "Bạn chưa đăng ký khóa học này" });
          return;
        }

        socket.join(String(courseId));
      } catch {
        socket.emit("SOCKET_ERROR", { message: "Không thể tham gia room chat" });
      }
    });

    socket.on("SEND_MESSAGE", async (payload = {}) => {
      try {
        const courseId = payload?.courseId;
        const content = payload?.content;

        if (!courseId) {
          await handleAIMessaging(socket, {
            message: payload?.message || content,
            language: payload?.language,
          });
          return;
        }

        const userId = socket.user?.id;
        const normalizedContent = String(content || "").trim();

        if (!normalizedContent) return;

        const hasAccess = await isEnrolledCourse(userId, courseId);
        if (!hasAccess) {
          socket.emit("SOCKET_ERROR", { message: "Bạn chưa đăng ký khóa học này" });
          return;
        }

        const created = await Message.create({
          user_id: userId,
          course_id: courseId,
          content: normalizedContent,
        });

        const user = await User.findById(userId).select("username first_name last_name avatar_url").lean();

        const messagePayload = {
          _id: created._id,
          course_id: created.course_id,
          content: created.content,
          createdAt: created.createdAt,
          user: {
            _id: user?._id || null,
            username: user?.username || "user",
            first_name: user?.first_name || "",
            last_name: user?.last_name || "",
            avatar_url: user?.avatar_url || "",
          },
        };

        io.to(String(courseId)).emit("RECEIVE_MESSAGE", messagePayload);
      } catch (error) {
        console.error("SEND_MESSAGE socket error:", error?.message || error);
        socket.emit("SOCKET_ERROR", { message: "Không thể gửi tin nhắn" });
      }
    });
  });

  return io;
};
