import mongoose from "mongoose";

const resultAnswerSchema = new mongoose.Schema(
  {
    paragraph_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Paragraph",
      required: true,
    },
    summary_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Summary",
      required: true,
    },
    is_correct: {
      type: Boolean,
      required: true,
    },
  },
  { _id: false }
);

const resultSchema = new mongoose.Schema(
  {
    user_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    exercise_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "MatchingExercise",
      required: true,
      index: true,
    },
    score: {
      type: Number,
      required: true,
      min: 0,
    },
    answers: {
      type: [resultAnswerSchema],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

resultSchema.index({ user_id: 1, exercise_id: 1, createdAt: -1 });

const Result = mongoose.model("Result", resultSchema);

export default Result;