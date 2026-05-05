import asyncHandler from "express-async-handler";
import { Project } from "../models/Project.js";
import { logActivity } from "../utils/activity.js";

export const listProjects = asyncHandler(async (req, res) => {
  const query = req.user.role === "Admin"
    ? {}
    : { $or: [{ owner: req.user._id }, { members: req.user._id }] };
  const projects = await Project.find(query)
    .populate("owner", "name email role")
    .populate("members", "name email role")
    .sort("-updatedAt");
  res.json(projects);
});

export const createProject = asyncHandler(async (req, res) => {
  const project = await Project.create({
    ...req.body,
    owner: req.user._id,
    members: [...new Set([req.user._id.toString(), ...(req.body.members || [])])]
  });

  await logActivity({
    project: project._id,
    actor: req.user._id,
    action: "created",
    entityType: "Project",
    entityId: project._id,
    message: `${req.user.name} created project ${project.name}`
  });

  res.status(201).json(await project.populate("owner members", "name email role"));
});

export const updateProject = asyncHandler(async (req, res) => {
  const project = await Project.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true })
    .populate("owner members", "name email role");
  res.json(project);
});
