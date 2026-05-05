export const demoDashboard = {
  totals: {
    requirements: 18,
    testCases: 42,
    bugs: 9,
    changeRequests: 6,
    coverage: 72,
    pendingApprovals: 5
  },
  testStatus: [
    { name: "Not Run", value: 8 },
    { name: "Passed", value: 25 },
    { name: "Failed", value: 6 },
    { name: "Blocked", value: 3 }
  ],
  bugSeverity: [
    { name: "Low", value: 2 },
    { name: "Medium", value: 3 },
    { name: "High", value: 3 },
    { name: "Critical", value: 1 }
  ],
  riskDistribution: [
    { name: "Low", value: 1 },
    { name: "Medium", value: 0 },
    { name: "High", value: 0 },
    { name: "Critical", value: 2 }
  ],
  topRisks: [
    { requirementId: "REQ-002", title: "Create and approve project requirements", module: "Requirements", riskScore: 82 },
    { requirementId: "REQ-003", title: "Generate traceability matrix with coverage status", module: "Reporting", riskScore: 76 }
  ],
  moduleCoverage: [
    { module: "Authentication", total: 5, covered: 5 },
    { module: "Requirements", total: 6, covered: 4 },
    { module: "Testing", total: 4, covered: 2 },
    { module: "Reporting", total: 3, covered: 2 }
  ],
  recentActivities: []
};

export const demoProjects = [
  {
    _id: "demo",
    name: "Enterprise RTM Platform",
    key: "ERTM",
    description: "Demo workspace for advanced traceability, QA coverage, change control, and release readiness.",
    status: "Active",
    members: []
  }
];

export const demoRequirements = [
  {
    _id: "r1",
    requirementId: "REQ-001",
    title: "Role-based login and secure session management",
    module: "Authentication",
    priority: "Critical",
    status: "Approved",
    version: 2,
    release: "R1",
    type: "Functional",
    description: "The system shall authenticate users and expose features based on assigned roles."
  },
  {
    _id: "r2",
    requirementId: "REQ-002",
    title: "Create and approve project requirements",
    module: "Requirements",
    priority: "High",
    status: "In Development",
    version: 1,
    release: "R1",
    type: "Functional",
    description: "Business analysts shall create requirements and managers shall approve them."
  },
  {
    _id: "r3",
    requirementId: "REQ-003",
    title: "Generate traceability matrix with coverage status",
    module: "Reporting",
    priority: "Critical",
    status: "Implemented",
    version: 3,
    release: "R2",
    type: "Functional",
    description: "The system shall show requirement links to test cases, bugs, and change requests."
  }
];

export const demoTestCases = [
  { _id: "t1", testCaseId: "TC-001", title: "Login with valid admin credentials", status: "Passed", automationStatus: "Automated", requirement: demoRequirements[0] },
  { _id: "t2", testCaseId: "TC-002", title: "Prevent tester from approving requirements", status: "Passed", automationStatus: "Manual", requirement: demoRequirements[0] },
  { _id: "t3", testCaseId: "TC-003", title: "Approve requirement from draft state", status: "Failed", automationStatus: "Manual", requirement: demoRequirements[1] }
];

export const demoBugs = [
  { _id: "b1", bugId: "BUG-001", title: "Approval button visible to tester role", severity: "High", status: "Open", requirement: demoRequirements[1], testCase: demoTestCases[2] },
  { _id: "b2", bugId: "BUG-002", title: "CSV export misses pending change count", severity: "Medium", status: "In Progress", requirement: demoRequirements[2] }
];

export const demoChanges = [
  { _id: "c1", crId: "CR-001", title: "Add release filter to RTM", impact: "Medium", status: "Submitted", requirement: demoRequirements[2], reason: "Release managers need a focused export." },
  { _id: "c2", crId: "CR-002", title: "Include compliance requirements", impact: "High", status: "Approved", requirement: demoRequirements[1], reason: "Audit readiness." }
];

export const demoMatrix = [
  { requirement: demoRequirements[0], testCases: demoTestCases.slice(0, 2), bugs: [], changeRequests: [], coverage: "Covered", coveragePercent: 100, openBugCount: 0, pendingChangeCount: 0, riskScore: 24, riskLevel: "Low", riskDrivers: ["Critical priority requirement"] },
  { requirement: demoRequirements[1], testCases: [demoTestCases[2]], bugs: [demoBugs[0]], changeRequests: [demoChanges[1]], coverage: "Failed", coveragePercent: 0, openBugCount: 1, pendingChangeCount: 0, riskScore: 82, riskLevel: "Critical", riskDrivers: ["High priority requirement", "1 failed test case", "1 open bug"] },
  { requirement: demoRequirements[2], testCases: [], bugs: [demoBugs[1]], changeRequests: [demoChanges[0]], coverage: "Not Covered", coveragePercent: 0, openBugCount: 1, pendingChangeCount: 1, riskScore: 76, riskLevel: "Critical", riskDrivers: ["Critical priority requirement", "No linked test cases", "1 pending change request"] }
];

export const demoImpact = demoMatrix.map((row) => ({
  requirement: row.requirement,
  coverage: row.coverage,
  riskScore: row.riskScore,
  riskLevel: row.riskLevel,
  drivers: row.riskDrivers,
  recommendations: row.riskScore > 50
    ? ["Review linked defects before release sign-off.", "Update test coverage for impacted workflows.", "Confirm owner and target release."]
    : ["Maintain regression coverage and monitor future change requests."],
  affectedArtifacts: {
    testCases: row.testCases,
    bugs: row.bugs,
    changeRequests: row.changeRequests
  },
  impactRadius: row.testCases.length + row.bugs.length + row.changeRequests.length,
  releaseReadiness: row.riskScore >= 50 ? "Needs Review" : "Release Candidate"
}));

export const demoActivities = [
  { _id: "a1", action: "created", entityType: "Requirement", message: "Priya Analyst created REQ-003", actor: { name: "Priya Analyst", role: "Business Analyst" }, createdAt: new Date().toISOString() },
  { _id: "a2", action: "created", entityType: "Bug", message: "Rohan Tester reported BUG-001", actor: { name: "Rohan Tester", role: "Tester" }, createdAt: new Date(Date.now() - 3600000).toISOString() },
  { _id: "a3", action: "created", entityType: "ChangeRequest", message: "Priya Analyst submitted CR-001", actor: { name: "Priya Analyst", role: "Business Analyst" }, createdAt: new Date(Date.now() - 7200000).toISOString() }
];
