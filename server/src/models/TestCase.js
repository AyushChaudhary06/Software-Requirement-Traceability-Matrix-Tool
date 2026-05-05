import mongoose from "mongoose";

const testStepSchema = new mongoose.Schema(
  {
    step: String,
    expected: String
  },
  { _id: false }
);

const testCaseSchema = new mongoose.Schema(
  {
    project: { type: mongoose.Schema.Types.ObjectId, ref: "Project", required: true },
    testCaseId: { type: String, required: true },
    title: { type: String, required: true },
    requirement: { type: mongoose.Schema.Types.ObjectId, ref: "Requirement", required: true },
    preconditions: { type: String, default: "" },
    steps: [testStepSchema],
    status: { type: String, enum: ["Not Run", "Passed", "Failed", "Blocked"], default: "Not Run" },
    automationStatus: { type: String, enum: ["Manual", "Automated", "Planned"], default: "Manual" },
    executedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    lastExecutedAt: Date
  },
  { timestamps: true }
);

testCaseSchema.index({ project: 1, testCaseId: 1 }, { unique: true });

export const TestCase = mongoose.model("TestCase", testCaseSchema);
