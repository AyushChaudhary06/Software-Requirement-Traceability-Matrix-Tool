import express from "express";
import { createProject, listProjects, updateProject } from "../controllers/projectController.js";
import { authorize, protect } from "../middleware/auth.js";

export const projectRoutes = express.Router();

projectRoutes.use(protect);
projectRoutes.route("/").get(listProjects).post(authorize("Admin", "Project Manager"), createProject);
projectRoutes.route("/:id").patch(authorize("Admin", "Project Manager"), updateProject);
