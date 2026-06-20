import mongoose from "mongoose";

const summarySchema = new mongoose.Schema(
  {
    exercise_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "MatchingExercise",
      required: true,
      index: true,
    },
    paragraph_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Paragraph",
      required: true,
      index: true,
    },
    summary_text: {
      type: String,
      required: true,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

summarySchema.index({ exercise_id: 1, summary_text: 1 }, { unique: true });

const Summary = mongoose.model("Summary", summarySchema);

export default Summary;