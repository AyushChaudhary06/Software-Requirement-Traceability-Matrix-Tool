import express from "express";
import { createBug, listBugs, updateBug } from "../controllers/bugController.js";
import { authorize, protect } from "../middleware/auth.js";

export const bugRoutes = express.Router();

bugRoutes.use(protect);
bugRoutes.route("/").get(listBugs).post(authorize("Admin", "Project Manager", "Tester", "Developer"), createBug);
bugRoutes.route("/:id").patch(authorize("Admin", "Project Manager", "Tester", "Developer"), updateBug);
