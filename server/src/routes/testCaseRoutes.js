import express from "express";
import { createTestCase, listTestCases, updateTestCase } from "../controllers/testCaseController.js";
import { authorize, protect } from "../middleware/auth.js";

export const testCaseRoutes = express.Router();

testCaseRoutes.use(protect);
testCaseRoutes.route("/").get(listTestCases).post(authorize("Admin", "Project Manager", "Tester"), createTestCase);
testCaseRoutes.route("/:id").patch(authorize("Admin", "Project Manager", "Tester"), updateTestCase);
