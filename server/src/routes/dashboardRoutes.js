import express from "express";
import { getDashboard } from "../controllers/dashboardController.js";
import { protect } from "../middleware/auth.js";

export const dashboardRoutes = express.Router();

dashboardRoutes.use(protect);
dashboardRoutes.get("/", getDashboard);
