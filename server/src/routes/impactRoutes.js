import express from "express";
import { getImpactAnalysis } from "../controllers/impactController.js";
import { protect } from "../middleware/auth.js";

export const impactRoutes = express.Router();

impactRoutes.use(protect);
impactRoutes.get("/", getImpactAnalysis);
