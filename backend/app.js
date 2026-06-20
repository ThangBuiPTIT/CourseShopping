import express from "express";
import cors from "cors";
import http from "http";
import mongoose from "mongoose";
import dotenv from "dotenv";
import authRoutes from "./routes/authRoutes.js";
import courseRoutes from "./routes/course.js";
import enrollmentRoutes from "./routes/enrollment.js";
import orderRoutes from "./routes/order.js";
import learnRoutes from "./routes/learn.js";
import matchRoutes from "./routes/match.js";
import progressRoutes from "./routes/progress.js";
import postRoutes from "./routes/post.js";
import adminRoutes from "./routes/admin.js";
import paymentRoutes from "./routes/payment.js";
import exerciseRoutes from "./routes/exercise.js";
import flashcardRoutes from "./routes/flashcard.js";
import userRoutes from "./routes/user.js";
import messageRoutes from "./routes/message.js";
import aiRoutes from "./routes/ai.js";
import statisticsRoutes from "./routes/statistics.routes.js";
import { initSocketServer } from "./socket/socket.js";

dotenv.config();

const app = express();
const server = http.createServer(app);

app.use(cors());
app.use(express.json());

app.get("/", (_req, res) => {
  res.json({ message: "Auth API is running" });
});

app.use("/api/auth", authRoutes);
app.use("/api/courses", courseRoutes);
app.use("/api/enrollments", enrollmentRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api", matchRoutes);
app.use("/api", learnRoutes);
app.use("/api/progress", progressRoutes);
app.use("/api/posts", postRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/admin/statistics", statisticsRoutes);
app.use("/api/payment", paymentRoutes);
app.use("/api/exercises", exerciseRoutes);
app.use("/api", flashcardRoutes);
app.use("/api/users", userRoutes);
app.use("/api/messages", messageRoutes);
app.use("/api/ai", aiRoutes);

initSocketServer(server);

const PORT = process.env.PORT || 5000;

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB connected");
    server.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  })
  .catch((error) => {
    console.error("MongoDB connection error:", error.message);
    process.exit(1);
  });
