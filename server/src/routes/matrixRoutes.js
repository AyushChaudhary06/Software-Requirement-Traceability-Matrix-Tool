import express from "express";
import { exportMatrixCsv, getTraceabilityMatrix } from "../controllers/matrixController.js";
import { protect } from "../middleware/auth.js";

export const matrixRoutes = express.Router();

matrixRoutes.use(protect);
matrixRoutes.get("/", getTraceabilityMatrix);
matrixRoutes.get("/export.csv", exportMatrixCsv);
