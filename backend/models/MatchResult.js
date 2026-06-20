import mongoose from "mongoose";

const matchResultSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    topicId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "FlashcardTopic",
      required: true,
      index: true,
    },
    time: {
      type: Number,
      required: true,
      min: 0,
    },
    score: {
      type: Number,
      required: true,
      min: 0,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

matchResultSchema.index({ userId: 1, topicId: 1, createdAt: -1 });

const MatchResult = mongoose.model("MatchResult", matchResultSchema);

export default MatchResult;