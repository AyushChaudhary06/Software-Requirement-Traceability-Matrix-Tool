import bcrypt from "bcryptjs";
import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, minlength: 8 },
    role: {
      type: String,
      enum: ["Admin", "Project Manager", "Business Analyst", "Developer", "Tester", "Reviewer"],
      default: "Business Analyst"
    },
    avatarColor: { type: String, default: "#2563eb" },
    resetPasswordOtpHash: String,
    resetPasswordExpires: Date,
    resetPasswordAttempts: { type: Number, default: 0 },
    resetPasswordVerified: { type: Boolean, default: false }
  },
  { timestamps: true }
);

userSchema.pre("save", async function hashPassword(next) {
  if (!this.isModified("password")) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

userSchema.methods.matchPassword = function matchPassword(candidate) {
  return bcrypt.compare(candidate, this.password);
};

export const User = mongoose.model("User", userSchema);
