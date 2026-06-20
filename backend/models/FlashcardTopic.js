import mongoose from "mongoose";

const flashcardTopicSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    isPublic: {
      type: Boolean,
      default: false,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

const FlashcardTopic = mongoose.model("FlashcardTopic", flashcardTopicSchema);

export default FlashcardTopic;
