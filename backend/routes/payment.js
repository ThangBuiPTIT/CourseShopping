import express from "express";
import { createPayment, getPaymentStatus, checkPayment } from "../controllers/paymentController.js";
import verifyToken from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/create", verifyToken, createPayment);
router.get("/:id", verifyToken, getPaymentStatus);
router.post("/check", checkPayment);

export default router;
