import mongoose from "mongoose";

const changeRequestSchema = new mongoose.Schema(
  {
    project: { type: mongoose.Schema.Types.ObjectId, ref: "Project", required: true },
    crId: { type: String, required: true },
    requirement: { type: mongoose.Schema.Types.ObjectId, ref: "Requirement", required: true },
    title: { type: String, required: true },
    reason: { type: String, required: true },
    oldValue: { type: String, default: "" },
    newValue: { type: String, required: true },
    impact: { type: String, enum: ["Low", "Medium", "High", "Critical"], default: "Medium" },
    status: { type: String, enum: ["Submitted", "Approved", "Rejected", "Implemented"], default: "Submitted" },
    requestedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" }
  },
  { timestamps: true }
);

changeRequestSchema.index({ project: 1, crId: 1 }, { unique: true });

export const ChangeRequest = mongoose.model("ChangeRequest", changeRequestSchema);
