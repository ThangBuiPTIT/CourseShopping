import mongoose from "mongoose";

const chapterSchema = new mongoose.Schema(
  {
    course_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Course",
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      default: null,
      trim: true,
    },
    sort_order: {
      type: Number,
      required: true,
      min: 1,
    },
  },
  {
    timestamps: true,
  }
);

chapterSchema.index({ course_id: 1, sort_order: 1 }, { unique: true });

const Chapter = mongoose.model("Chapter", chapterSchema);

export default Chapter;