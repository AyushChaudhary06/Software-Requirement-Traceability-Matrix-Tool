import express from "express";
import { listActivity } from "../controllers/activityController.js";
import { protect } from "../middleware/auth.js";

export const activityRoutes = express.Router();

activityRoutes.use(protect);
activityRoutes.get("/", listActivity);
