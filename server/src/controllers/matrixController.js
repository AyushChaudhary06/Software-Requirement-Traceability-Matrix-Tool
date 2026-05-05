import asyncHandler from "express-async-handler";
import { Requirement } from "../models/Requirement.js";
import { TestCase } from "../models/TestCase.js";
import { Bug } from "../models/Bug.js";
import { ChangeRequest } from "../models/ChangeRequest.js";
import { calculateRequirementRisk, deriveCoverage } from "../utils/risk.js";

export const getTraceabilityMatrix = asyncHandler(async (req, res) => {
  const { project } = req.query;
  const requirements = await Requirement.find({ project }).populate("owner", "name role").sort({ requirementId: 1 });
  const [testCases, bugs, changeRequests] = await Promise.all([
    TestCase.find({ project }),
    Bug.find({ project }),
    ChangeRequest.find({ project })
  ]);

  const rows = requirements.map((requirement) => {
    const linkedTests = testCases.filter((testCase) => String(testCase.requirement) === String(requirement._id));
    const linkedBugs = bugs.filter((bug) => String(bug.requirement) === String(requirement._id));
    const linkedChanges = changeRequests.filter((cr) => String(cr.requirement) === String(requirement._id));
    const risk = calculateRequirementRisk({
      requirement,
      testCases: linkedTests,
      bugs: linkedBugs,
      changeRequests: linkedChanges
    });

    return {
      requirement,
      testCases: linkedTests,
      bugs: linkedBugs,
      changeRequests: linkedChanges,
      coverage: deriveCoverage(linkedTests, linkedBugs),
      coveragePercent: linkedTests.length
        ? Math.round((linkedTests.filter((testCase) => testCase.status === "Passed").length / linkedTests.length) * 100)
        : 0,
      openBugCount: linkedBugs.filter((bug) => !["Closed", "Resolved"].includes(bug.status)).length,
      pendingChangeCount: linkedChanges.filter((cr) => cr.status === "Submitted").length,
      riskScore: risk.riskScore,
      riskLevel: risk.riskLevel,
      riskDrivers: risk.drivers
    };
  });

  res.json(rows);
});

export const exportMatrixCsv = asyncHandler(async (req, res) => {
  const matrixReq = { query: req.query };
  const rows = [];
  const fakeRes = { json: (data) => rows.push(...data) };
  await getTraceabilityMatrix(matrixReq, fakeRes);

  const header = "Requirement ID,Title,Module,Priority,Status,Coverage,Coverage %,Risk Score,Risk Level,Tests,Bugs,Pending Changes";
  const csvRows = rows.map((row) =>
    [
      row.requirement.requirementId,
      row.requirement.title,
      row.requirement.module,
      row.requirement.priority,
      row.requirement.status,
      row.coverage,
      row.coveragePercent,
      row.riskScore,
      row.riskLevel,
      row.testCases.length,
      row.bugs.length,
      row.pendingChangeCount
    ]
      .map((cell) => `"${String(cell).replaceAll("\"", "\"\"")}"`)
      .join(",")
  );

  res.header("Content-Type", "text/csv");
  res.attachment("traceability-matrix.csv");
  res.send([header, ...csvRows].join("\n"));
});
