import mongoose from "mongoose";

const matchingExerciseSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    instruction: {
      type: String,
      required: true,
      trim: true,
    },
    chapter_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Chapter",
      required: true,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

const MatchingExercise = mongoose.model("MatchingExercise", matchingExerciseSchema);

export default MatchingExercise;