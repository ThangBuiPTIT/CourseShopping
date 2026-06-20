import Chat from "../models/Chat.js";

const normalizeLanguage = (language = "english") => String(language || "english").trim().toLowerCase();

export const getAIHistory = async (req, res) => {
  try {
    const userId = req.user?.id;
    const language = normalizeLanguage(req.query.language);

    const chat = await Chat.findOne({ userId, language }).lean();
    return res.json(chat?.messages || []);
  } catch (error) {
    return res.status(500).json({ message: "Không thể tải lịch sử chat AI" });
  }
};

export const clearAIHistory = async (req, res) => {
  try {
    const userId = req.user?.id;
    const language = normalizeLanguage(req.query.language);

    await Chat.findOneAndUpdate(
      { userId, language },
      {
        $set: {
          messages: [],
        },
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    return res.json({ message: "Đã xóa lịch sử chat" });
  } catch {
    return res.status(500).json({ message: "Không thể xóa lịch sử chat AI" });
  }
};
