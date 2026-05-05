import asyncHandler from "express-async-handler";
import { ActivityLog } from "../models/ActivityLog.js";

export const listActivity = asyncHandler(async (req, res) => {
  const query = req.query.project ? { project: req.query.project } : {};
  const activities = await ActivityLog.find(query)
    .populate("actor", "name role email")
    .sort("-createdAt")
    .limit(100);
  res.json(activities);
});
