import express from "express";
import {
  createRequirement,
  deleteRequirement,
  listRequirements,
  updateRequirement
} from "../controllers/requirementController.js";
import { authorize, protect } from "../middleware/auth.js";

export const requirementRoutes = express.Router();

requirementRoutes.use(protect);
requirementRoutes
  .route("/")
  .get(listRequirements)
  .post(authorize("Admin", "Project Manager", "Business Analyst"), createRequirement);
requirementRoutes
  .route("/:id")
  .patch(authorize("Admin", "Project Manager", "Business Analyst"), updateRequirement)
  .delete(authorize("Admin", "Project Manager"), deleteRequirement);
