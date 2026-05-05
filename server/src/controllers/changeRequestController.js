import asyncHandler from "express-async-handler";
import { ChangeRequest } from "../models/ChangeRequest.js";
import { Requirement } from "../models/Requirement.js";
import { nextCode } from "../utils/sequence.js";
import { logActivity } from "../utils/activity.js";

export const listChangeRequests = asyncHandler(async (req, res) => {
  const query = req.query.project ? { project: req.query.project } : {};
  const changeRequests = await ChangeRequest.find(query)
    .populate("requirement", "requirementId title module description")
    .populate("requestedBy reviewedBy", "name email role")
    .sort("-createdAt");
  res.json(changeRequests);
});

export const createChangeRequest = asyncHandler(async (req, res) => {
  const crId = await nextCode(ChangeRequest, req.body.project, "crId", "CR");
  const changeRequest = await ChangeRequest.create({ ...req.body, crId, requestedBy: req.user._id });

  await logActivity({
    project: changeRequest.project,
    actor: req.user._id,
    action: "created",
    entityType: "ChangeRequest",
    entityId: changeRequest._id,
    message: `${req.user.name} submitted ${changeRequest.crId}`
  });

  res.status(201).json(await changeRequest.populate("requirement requestedBy reviewedBy"));
});

export const updateChangeRequest = asyncHandler(async (req, res) => {
  const body = { ...req.body };
  if (["Approved", "Rejected"].includes(body.status)) {
    body.reviewedBy = req.user._id;
  }

  const changeRequest = await ChangeRequest.findByIdAndUpdate(req.params.id, body, { new: true, runValidators: true })
    .populate("requirement requestedBy reviewedBy");

  if (changeRequest.status === "Implemented") {
    await Requirement.findByIdAndUpdate(changeRequest.requirement._id, {
      description: changeRequest.newValue,
      $inc: { version: 1 },
      $push: {
        history: {
          changedBy: req.user._id,
          field: "description",
          from: changeRequest.oldValue,
          to: changeRequest.newValue,
          note: `Implemented ${changeRequest.crId}`
        }
      }
    });
  }

  res.json(changeRequest);
});
