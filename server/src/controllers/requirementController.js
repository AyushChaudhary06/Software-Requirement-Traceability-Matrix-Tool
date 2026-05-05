import asyncHandler from "express-async-handler";
import { Requirement } from "../models/Requirement.js";
import { nextCode } from "../utils/sequence.js";
import { logActivity } from "../utils/activity.js";

export const listRequirements = asyncHandler(async (req, res) => {
  const query = req.query.project ? { project: req.query.project } : {};
  const requirements = await Requirement.find(query)
    .populate("owner approvedBy", "name email role")
    .sort({ requirementId: 1 });
  res.json(requirements);
});

export const createRequirement = asyncHandler(async (req, res) => {
  const requirementId = await nextCode(Requirement, req.body.project, "requirementId", "REQ");
  const requirement = await Requirement.create({
    ...req.body,
    requirementId,
    owner: req.body.owner || req.user._id
  });

  await logActivity({
    project: requirement.project,
    actor: req.user._id,
    action: "created",
    entityType: "Requirement",
    entityId: requirement._id,
    message: `${req.user.name} created ${requirement.requirementId}`
  });

  res.status(201).json(await requirement.populate("owner approvedBy", "name email role"));
});

export const updateRequirement = asyncHandler(async (req, res) => {
  const current = await Requirement.findById(req.params.id);
  const history = [];

  ["title", "description", "priority", "status", "module", "release"].forEach((field) => {
    if (req.body[field] !== undefined && String(current[field]) !== String(req.body[field])) {
      history.push({ changedBy: req.user._id, field, from: String(current[field]), to: String(req.body[field]) });
    }
  });

  const update = { ...req.body };
  if (history.length) {
    update.$push = { history: { $each: history } };
    update.version = current.version + 1;
  }

  const requirement = await Requirement.findByIdAndUpdate(req.params.id, update, { new: true, runValidators: true })
    .populate("owner approvedBy", "name email role");

  await logActivity({
    project: requirement.project,
    actor: req.user._id,
    action: "updated",
    entityType: "Requirement",
    entityId: requirement._id,
    message: `${req.user.name} updated ${requirement.requirementId}`
  });

  res.json(requirement);
});

export const deleteRequirement = asyncHandler(async (req, res) => {
  await Requirement.findByIdAndDelete(req.params.id);
  res.status(204).end();
});
