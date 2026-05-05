import express from "express";
import {
  createChangeRequest,
  listChangeRequests,
  updateChangeRequest
} from "../controllers/changeRequestController.js";
import { authorize, protect } from "../middleware/auth.js";

export const changeRequestRoutes = express.Router();

changeRequestRoutes.use(protect);
changeRequestRoutes.route("/").get(listChangeRequests).post(createChangeRequest);
changeRequestRoutes
  .route("/:id")
  .patch(authorize("Admin", "Project Manager", "Business Analyst", "Reviewer"), updateChangeRequest);
