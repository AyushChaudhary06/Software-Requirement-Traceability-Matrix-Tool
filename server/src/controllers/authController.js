import asyncHandler from "express-async-handler";
import { Project } from "../models/Project.js";
import { User } from "../models/User.js";
import { createOtp, hashOtp } from "../utils/otp.js";
import { sendPasswordResetOtp } from "../utils/mailer.js";
import { signToken } from "../utils/token.js";
import { httpError } from "../utils/httpError.js";

export const register = asyncHandler(async (req, res) => {
  const { name, email, password, role, projectName } = req.body;
  const existing = await User.findOne({ email });

  if (existing) {
    throw httpError(409, "Email is already registered");
  }

  const allowedRoles = ["Project Manager", "Business Analyst", "Developer", "Tester", "Reviewer"];
  const safeRole = allowedRoles.includes(role) ? role : "Project Manager";
  const user = await User.create({ name, email, password, role: safeRole });
  const workspaceName = projectName?.trim() || `${name}'s RTM Workspace`;
  const baseKey = workspaceName
    .replace(/[^a-zA-Z0-9]/g, "")
    .slice(0, 5)
    .toUpperCase() || "RTM";
  const key = `${baseKey}${Date.now().toString().slice(-4)}`;
  const project = await Project.create({
    name: workspaceName,
    key,
    description: "Created during signup onboarding.",
    owner: user._id,
    members: [user._id]
  });

  res.status(201).json({
    token: signToken(user),
    user: { id: user._id, name: user.name, email: user.email, role: user.role, avatarColor: user.avatarColor },
    project
  });
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email });

  if (!user || !(await user.matchPassword(password))) {
    throw httpError(401, "Invalid email or password");
  }

  res.json({
    token: signToken(user),
    user: { id: user._id, name: user.name, email: user.email, role: user.role, avatarColor: user.avatarColor }
  });
});

export const me = asyncHandler(async (req, res) => {
  res.json(req.user);
});

export const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;
  const user = await User.findOne({ email });

  if (!user) {
    res.json({ message: "If this email exists, an OTP has been sent." });
    return;
  }

  const otp = createOtp();
  user.resetPasswordOtpHash = hashOtp(user.email, otp);
  user.resetPasswordExpires = new Date(Date.now() + 10 * 60 * 1000);
  user.resetPasswordAttempts = 0;
  user.resetPasswordVerified = false;
  await user.save();

  const mail = await sendPasswordResetOtp({ to: user.email, name: user.name, otp });
  res.json({
    message: mail.sent
      ? "OTP sent to your email."
      : "OTP generated. Configure SMTP to send email automatically.",
    devOtp: mail.devFallback && process.env.NODE_ENV !== "production" ? otp : undefined
  });
});

export const verifyResetOtp = asyncHandler(async (req, res) => {
  const { email, otp } = req.body;
  const user = await User.findOne({ email });

  if (!user || !user.resetPasswordOtpHash || !user.resetPasswordExpires) {
    throw httpError(400, "Request a fresh OTP first");
  }

  if (user.resetPasswordExpires < new Date()) {
    throw httpError(400, "OTP expired. Request a new one.");
  }

  if (user.resetPasswordAttempts >= 5) {
    throw httpError(429, "Too many OTP attempts. Request a new one.");
  }

  const valid = user.resetPasswordOtpHash === hashOtp(user.email, otp);
  user.resetPasswordAttempts += 1;

  if (!valid) {
    await user.save();
    throw httpError(400, "Invalid OTP");
  }

  user.resetPasswordVerified = true;
  await user.save();
  res.json({ message: "OTP verified. You can reset your password now." });
});

export const resetPassword = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email });

  if (!user || !user.resetPasswordVerified || !user.resetPasswordExpires) {
    throw httpError(400, "Verify OTP before resetting password");
  }

  if (user.resetPasswordExpires < new Date()) {
    throw httpError(400, "OTP expired. Request a new one.");
  }

  user.password = password;
  user.resetPasswordOtpHash = undefined;
  user.resetPasswordExpires = undefined;
  user.resetPasswordAttempts = 0;
  user.resetPasswordVerified = false;
  await user.save();

  res.json({ message: "Password reset successful. You can login now." });
});
