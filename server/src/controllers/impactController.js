import asyncHandler from "express-async-handler";
import { Bug } from "../models/Bug.js";
import { ChangeRequest } from "../models/ChangeRequest.js";
import { Requirement } from "../models/Requirement.js";
import { TestCase } from "../models/TestCase.js";
import { calculateRequirementRisk, deriveCoverage } from "../utils/risk.js";

export const getImpactAnalysis = asyncHandler(async (req, res) => {
  const { project } = req.query;
  const [requirements, testCases, bugs, changeRequests] = await Promise.all([
    Requirement.find({ project }).populate("owner", "name role"),
    TestCase.find({ project }),
    Bug.find({ project }).populate("assignee", "name role"),
    ChangeRequest.find({ project })
  ]);

  const rows = requirements.map((requirement) => {
    const linkedTests = testCases.filter((testCase) => String(testCase.requirement) === String(requirement._id));
    const linkedBugs = bugs.filter((bug) => String(bug.requirement) === String(requirement._id));
    const linkedChanges = changeRequests.filter((change) => String(change.requirement) === String(requirement._id));
    const risk = calculateRequirementRisk({
      requirement,
      testCases: linkedTests,
      bugs: linkedBugs,
      changeRequests: linkedChanges
    });

    return {
      requirement,
      coverage: deriveCoverage(linkedTests, linkedBugs),
      riskScore: risk.riskScore,
      riskLevel: risk.riskLevel,
      drivers: risk.drivers,
      recommendations: risk.recommendations,
      affectedArtifacts: {
        testCases: linkedTests,
        bugs: linkedBugs,
        changeRequests: linkedChanges
      },
      impactRadius: linkedTests.length + linkedBugs.length + linkedChanges.length,
      releaseReadiness: risk.riskScore >= 50 ? "Needs Review" : "Release Candidate"
    };
  });

  res.json(rows.sort((a, b) => b.riskScore - a.riskScore));
});
