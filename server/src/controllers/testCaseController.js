import asyncHandler from "express-async-handler";
import { TestCase } from "../models/TestCase.js";
import { nextCode } from "../utils/sequence.js";
import { logActivity } from "../utils/activity.js";

export const listTestCases = asyncHandler(async (req, res) => {
  const query = req.query.project ? { project: req.query.project } : {};
  const testCases = await TestCase.find(query)
    .populate("requirement", "requirementId title module priority status")
    .populate("executedBy", "name email role")
    .sort({ testCaseId: 1 });
  res.json(testCases);
});

export const createTestCase = asyncHandler(async (req, res) => {
  const testCaseId = await nextCode(TestCase, req.body.project, "testCaseId", "TC");
  const testCase = await TestCase.create({ ...req.body, testCaseId });

  await logActivity({
    project: testCase.project,
    actor: req.user._id,
    action: "created",
    entityType: "TestCase",
    entityId: testCase._id,
    message: `${req.user.name} created ${testCase.testCaseId}`
  });

  res.status(201).json(await testCase.populate("requirement", "requirementId title module priority status"));
});

export const updateTestCase = asyncHandler(async (req, res) => {
  const body = { ...req.body };
  if (body.status && body.status !== "Not Run") {
    body.executedBy = req.user._id;
    body.lastExecutedAt = new Date();
  }
  const testCase = await TestCase.findByIdAndUpdate(req.params.id, body, { new: true, runValidators: true })
    .populate("requirement", "requirementId title module priority status")
    .populate("executedBy", "name email role");
  res.json(testCase);
});
