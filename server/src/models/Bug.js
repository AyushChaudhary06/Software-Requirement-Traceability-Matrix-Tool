import mongoose from "mongoose";

const bugSchema = new mongoose.Schema(
  {
    project: { type: mongoose.Schema.Types.ObjectId, ref: "Project", required: true },
    bugId: { type: String, required: true },
    title: { type: String, required: true },
    requirement: { type: mongoose.Schema.Types.ObjectId, ref: "Requirement", required: true },
    testCase: { type: mongoose.Schema.Types.ObjectId, ref: "TestCase" },
    severity: { type: String, enum: ["Low", "Medium", "High", "Critical"], default: "Medium" },
    status: { type: String, enum: ["Open", "In Progress", "Resolved", "Closed"], default: "Open" },
    assignee: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    reportedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    description: { type: String, default: "" }
  },
  { timestamps: true }
);

bugSchema.index({ project: 1, bugId: 1 }, { unique: true });

export const Bug = mongoose.model("Bug", bugSchema);
