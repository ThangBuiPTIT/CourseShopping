import mongoose from "mongoose";

const paragraphSchema = new mongoose.Schema(
  {
    exercise_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "MatchingExercise",
      required: true,
      index: true,
    },
    content: {
      type: String,
      required: true,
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

paragraphSchema.index({ exercise_id: 1, sort_order: 1 }, { unique: true });

const Paragraph = mongoose.model("Paragraph", paragraphSchema);

export default Paragraph;