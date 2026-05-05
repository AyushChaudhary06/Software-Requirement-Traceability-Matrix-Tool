const priorityScore = {
  Low: 4,
  Medium: 10,
  High: 18,
  Critical: 26
};

const severityScore = {
  Low: 4,
  Medium: 8,
  High: 14,
  Critical: 22
};

export function deriveCoverage(testCases, bugs) {
  if (testCases.length === 0) return "Not Covered";
  if (testCases.some((testCase) => testCase.status === "Failed")) return "Failed";
  if (bugs.some((bug) => !["Closed", "Resolved"].includes(bug.status))) return "At Risk";
  if (testCases.every((testCase) => testCase.status === "Passed")) return "Covered";
  return "Partially Covered";
}

export function getRiskLevel(score) {
  if (score >= 75) return "Critical";
  if (score >= 50) return "High";
  if (score >= 25) return "Medium";
  return "Low";
}

export function calculateRequirementRisk({ requirement, testCases, bugs, changeRequests }) {
  const drivers = [];
  let score = priorityScore[requirement.priority] || 8;

  if (requirement.priority === "Critical" || requirement.priority === "High") {
    drivers.push(`${requirement.priority} priority requirement`);
  }

  if (testCases.length === 0) {
    score += 28;
    drivers.push("No linked test cases");
  }

  const failedTests = testCases.filter((testCase) => testCase.status === "Failed").length;
  if (failedTests) {
    score += Math.min(34, failedTests * 18);
    drivers.push(`${failedTests} failed test case${failedTests > 1 ? "s" : ""}`);
  }

  const blockedTests = testCases.filter((testCase) => testCase.status === "Blocked").length;
  if (blockedTests) {
    score += Math.min(18, blockedTests * 9);
    drivers.push(`${blockedTests} blocked test case${blockedTests > 1 ? "s" : ""}`);
  }

  const openBugs = bugs.filter((bug) => !["Closed", "Resolved"].includes(bug.status));
  if (openBugs.length) {
    score += Math.min(32, openBugs.reduce((sum, bug) => sum + (severityScore[bug.severity] || 6), 0));
    drivers.push(`${openBugs.length} open bug${openBugs.length > 1 ? "s" : ""}`);
  }

  const pendingChanges = changeRequests.filter((change) => change.status === "Submitted");
  if (pendingChanges.length) {
    score += Math.min(18, pendingChanges.length * 9);
    drivers.push(`${pendingChanges.length} pending change request${pendingChanges.length > 1 ? "s" : ""}`);
  }

  if (["Draft", "In Development"].includes(requirement.status)) {
    score += 10;
    drivers.push(`Requirement is ${requirement.status.toLowerCase()}`);
  }

  if (requirement.version > 2) {
    score += Math.min(12, (requirement.version - 2) * 4);
    drivers.push(`High volatility: version ${requirement.version}`);
  }

  const riskScore = Math.min(100, score);
  const recommendations = [];

  if (testCases.length === 0) recommendations.push("Create at least one positive and one negative test case.");
  if (failedTests) recommendations.push("Resolve failed tests before release sign-off.");
  if (openBugs.length) recommendations.push("Review open bugs and confirm fix ownership.");
  if (pendingChanges.length) recommendations.push("Complete change request review and update impacted artifacts.");
  if (requirement.status === "Draft") recommendations.push("Send the requirement for approval before development continues.");
  if (recommendations.length === 0) recommendations.push("Maintain regression coverage and monitor future change requests.");

  return {
    riskScore,
    riskLevel: getRiskLevel(riskScore),
    drivers: drivers.length ? drivers : ["No major risk drivers detected"],
    recommendations
  };
}
