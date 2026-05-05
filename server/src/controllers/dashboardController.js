import asyncHandler from "express-async-handler";
import { Requirement } from "../models/Requirement.js";
import { TestCase } from "../models/TestCase.js";
import { Bug } from "../models/Bug.js";
import { ChangeRequest } from "../models/ChangeRequest.js";
import { ActivityLog } from "../models/ActivityLog.js";
import { calculateRequirementRisk } from "../utils/risk.js";

export const getDashboard = asyncHandler(async (req, res) => {
  const { project } = req.query;
  const [requirements, testCases, bugs, changeRequests, activities] = await Promise.all([
    Requirement.find({ project }),
    TestCase.find({ project }),
    Bug.find({ project }),
    ChangeRequest.find({ project }),
    ActivityLog.find({ project }).populate("actor", "name role").sort("-createdAt").limit(8)
  ]);

  const coveredRequirementIds = new Set(
    testCases.filter((testCase) => testCase.status === "Passed").map((testCase) => String(testCase.requirement))
  );
  const moduleCoverage = requirements.reduce((acc, requirement) => {
    const existing = acc.find((item) => item.module === requirement.module) || { module: requirement.module, total: 0, covered: 0 };
    if (!acc.includes(existing)) acc.push(existing);
    existing.total += 1;
    if (coveredRequirementIds.has(String(requirement._id))) existing.covered += 1;
    return acc;
  }, []);
  const riskRows = requirements.map((requirement) => {
    const linkedTests = testCases.filter((testCase) => String(testCase.requirement) === String(requirement._id));
    const linkedBugs = bugs.filter((bug) => String(bug.requirement) === String(requirement._id));
    const linkedChanges = changeRequests.filter((change) => String(change.requirement) === String(requirement._id));
    return {
      requirementId: requirement.requirementId,
      title: requirement.title,
      module: requirement.module,
      ...calculateRequirementRisk({ requirement, testCases: linkedTests, bugs: linkedBugs, changeRequests: linkedChanges })
    };
  });

  res.json({
    totals: {
      requirements: requirements.length,
      testCases: testCases.length,
      bugs: bugs.length,
      changeRequests: changeRequests.length,
      coverage: requirements.length ? Math.round((coveredRequirementIds.size / requirements.length) * 100) : 0,
      pendingApprovals: requirements.filter((requirement) => requirement.status === "Draft").length + changeRequests.filter((cr) => cr.status === "Submitted").length
    },
    testStatus: ["Not Run", "Passed", "Failed", "Blocked"].map((status) => ({
      name: status,
      value: testCases.filter((testCase) => testCase.status === status).length
    })),
    bugSeverity: ["Low", "Medium", "High", "Critical"].map((severity) => ({
      name: severity,
      value: bugs.filter((bug) => bug.severity === severity).length
    })),
    riskDistribution: ["Low", "Medium", "High", "Critical"].map((level) => ({
      name: level,
      value: riskRows.filter((row) => row.riskLevel === level).length
    })),
    topRisks: riskRows.sort((a, b) => b.riskScore - a.riskScore).slice(0, 5),
    moduleCoverage,
    recentActivities: activities
  });
});
