import express from "express";
import {
  forgotPassword,
  login,
  me,
  register,
  resetPassword,
  verifyResetOtp
} from "../controllers/authController.js";
import { protect } from "../middleware/auth.js";

export const authRoutes = express.Router();

authRoutes.post("/register", register);
authRoutes.post("/login", login);
authRoutes.post("/forgot-password", forgotPassword);
authRoutes.post("/verify-reset-otp", verifyResetOtp);
authRoutes.post("/reset-password", resetPassword);
authRoutes.get("/me", protect, me);
