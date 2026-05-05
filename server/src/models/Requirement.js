import mongoose from "mongoose";

const historySchema = new mongoose.Schema(
  {
    changedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    field: String,
    from: String,
    to: String,
    note: String
  },
  { timestamps: true }
);

const requirementSchema = new mongoose.Schema(
  {
    project: { type: mongoose.Schema.Types.ObjectId, ref: "Project", required: true },
    requirementId: { type: String, required: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    type: { type: String, enum: ["Functional", "Non-Functional", "Business", "Compliance"], default: "Functional" },
    module: { type: String, required: true },
    priority: { type: String, enum: ["Low", "Medium", "High", "Critical"], default: "Medium" },
    status: { type: String, enum: ["Draft", "Approved", "In Development", "Implemented", "Deprecated"], default: "Draft" },
    version: { type: Number, default: 1 },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    approvedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    release: { type: String, default: "Unassigned" },
    acceptanceCriteria: [{ type: String }],
    tags: [{ type: String }],
    history: [historySchema]
  },
  { timestamps: true }
);

requirementSchema.index({ project: 1, requirementId: 1 }, { unique: true });

export const Requirement = mongoose.model("Requirement", requirementSchema);
