import asyncHandler from "express-async-handler";
import { Bug } from "../models/Bug.js";
import { nextCode } from "../utils/sequence.js";
import { logActivity } from "../utils/activity.js";

export const listBugs = asyncHandler(async (req, res) => {
  const query = req.query.project ? { project: req.query.project } : {};
  const bugs = await Bug.find(query)
    .populate("requirement", "requirementId title module")
    .populate("testCase", "testCaseId title status")
    .populate("assignee reportedBy", "name email role")
    .sort("-createdAt");
  res.json(bugs);
});

export const createBug = asyncHandler(async (req, res) => {
  const bugId = await nextCode(Bug, req.body.project, "bugId", "BUG");
  const bug = await Bug.create({ ...req.body, bugId, reportedBy: req.user._id });

  await logActivity({
    project: bug.project,
    actor: req.user._id,
    action: "created",
    entityType: "Bug",
    entityId: bug._id,
    message: `${req.user.name} reported ${bug.bugId}`
  });

  res.status(201).json(await bug.populate("requirement testCase assignee reportedBy"));
});

export const updateBug = asyncHandler(async (req, res) => {
  const bug = await Bug.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true })
    .populate("requirement", "requirementId title module")
    .populate("testCase", "testCaseId title status")
    .populate("assignee reportedBy", "name email role");
  res.json(bug);
});
