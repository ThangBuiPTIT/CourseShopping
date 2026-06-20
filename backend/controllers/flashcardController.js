import mongoose from "mongoose";
import Flashcard from "../models/Flashcard.js";
import FlashcardTopic from "../models/FlashcardTopic.js";

const isAdmin = (req) => req.user?.role === "admin";

const canManageTopic = (req, topic) => {
  if (!topic) return false;
  if (isAdmin(req)) return true;
  return String(topic.createdBy) === String(req.user?.id);
};

export const getFlashcardTopics = async (req, res) => {
  try {
    const query = isAdmin(req)
      ? {}
      : {
          $or: [{ isPublic: true }, { createdBy: req.user.id }],
        };

    const topics = await FlashcardTopic.find(query).sort({ createdAt: -1 }).lean();
    const topicIds = topics.map((topic) => topic._id);

    const flashcards = topicIds.length
      ? await Flashcard.find({ topic_id: { $in: topicIds } }).sort({ createdAt: 1 }).lean()
      : [];

    const cardsByTopicId = flashcards.reduce((acc, card) => {
      const key = String(card.topic_id);
      if (!acc[key]) acc[key] = [];
      acc[key].push(card);
      return acc;
    }, {});

    return res.status(200).json(
      topics.map((topic) => ({
        _id: topic._id,
        title: topic.title,
        createdBy: topic.createdBy,
        isPublic: Boolean(topic.isPublic),
        createdAt: topic.createdAt,
        flashcards: cardsByTopicId[String(topic._id)] || [],
      }))
    );
  } catch (error) {
    return res.status(500).json({ message: "Không thể tải danh sách flashcard", error: error.message });
  }
};

export const createFlashcardTopic = async (req, res) => {
  try {
    const { title, isPublic } = req.body;
    if (!title || !String(title).trim()) {
      return res.status(400).json({ message: "Vui lòng nhập tên chủ đề" });
    }

    const topic = await FlashcardTopic.create({
      title: String(title).trim(),
      createdBy: req.user.id,
      isPublic: isAdmin(req) ? (isPublic === undefined ? true : Boolean(isPublic)) : false,
    });

    return res.status(201).json(topic);
  } catch (error) {
    return res.status(500).json({ message: "Không thể tạo chủ đề", error: error.message });
  }
};

export const createFlashcard = async (req, res) => {
  try {
    const { topic_id, term, definition } = req.body;

    if (!topic_id || !mongoose.Types.ObjectId.isValid(topic_id)) {
      return res.status(400).json({ message: "topic_id không hợp lệ" });
    }

    if (!term || !String(term).trim() || !definition || !String(definition).trim()) {
      return res.status(400).json({ message: "term và definition là bắt buộc" });
    }

    const topic = await FlashcardTopic.findById(topic_id).select("_id createdBy").lean();
    if (!topic) {
      return res.status(404).json({ message: "Không tìm thấy topic" });
    }

    if (!canManageTopic(req, topic)) {
      return res.status(403).json({ message: "Bạn không có quyền thêm flashcard vào topic này" });
    }

    const flashcard = await Flashcard.create({
      topic_id,
      term: String(term).trim(),
      definition: String(definition).trim(),
    });

    return res.status(201).json(flashcard);
  } catch (error) {
    return res.status(500).json({ message: "Không thể tạo flashcard", error: error.message });
  }
};

export const updateFlashcard = async (req, res) => {
  try {
    const { id } = req.params;
    const { term, definition } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "id flashcard không hợp lệ" });
    }

    const payload = {};
    if (term !== undefined) payload.term = String(term).trim();
    if (definition !== undefined) payload.definition = String(definition).trim();

    if ((payload.term !== undefined && !payload.term) || (payload.definition !== undefined && !payload.definition)) {
      return res.status(400).json({ message: "term/definition không được để trống" });
    }

    const flashcard = await Flashcard.findById(id);

    if (!flashcard) {
      return res.status(404).json({ message: "Không tìm thấy flashcard" });
    }

    const topic = await FlashcardTopic.findById(flashcard.topic_id).select("createdBy").lean();
    if (!canManageTopic(req, topic)) {
      return res.status(403).json({ message: "Bạn không có quyền cập nhật flashcard này" });
    }

    const updatedFlashcard = await Flashcard.findByIdAndUpdate(id, payload, {
      new: true,
      runValidators: true,
    });

    return res.status(200).json(updatedFlashcard);
  } catch (error) {
    return res.status(500).json({ message: "Không thể cập nhật flashcard", error: error.message });
  }
};

export const deleteFlashcard = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "id flashcard không hợp lệ" });
    }

    const flashcard = await Flashcard.findById(id);
    if (!flashcard) {
      return res.status(404).json({ message: "Không tìm thấy flashcard" });
    }

    const topic = await FlashcardTopic.findById(flashcard.topic_id).select("createdBy").lean();
    if (!canManageTopic(req, topic)) {
      return res.status(403).json({ message: "Bạn không có quyền xóa flashcard này" });
    }

    await Flashcard.findByIdAndDelete(id);

    return res.status(200).json({ message: "Đã xóa flashcard" });
  } catch (error) {
    return res.status(500).json({ message: "Không thể xóa flashcard", error: error.message });
  }
};
