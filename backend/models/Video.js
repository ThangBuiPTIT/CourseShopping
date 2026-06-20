import mongoose from "mongoose";

const videoSchema = new mongoose.Schema(
  {
    chapter_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Chapter",
      required: true,
      index: true,
    },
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
    video_url: {
      type: String,
      required: true,
      trim: true,
    },
    duration_seconds: {
      type: Number,
      default: 0,
      min: 0,
    },
    sort_order: {
      type: Number,
      required: true,
      min: 1,
    },
    is_free_preview: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

videoSchema.index({ chapter_id: 1, sort_order: 1 }, { unique: true });

const Video = mongoose.model("Video", videoSchema);

export default Video;