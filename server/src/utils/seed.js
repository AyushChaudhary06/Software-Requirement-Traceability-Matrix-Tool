import dotenv from "dotenv";
import mongoose from "mongoose";
import { connectDB } from "../config/db.js";
import { Bug } from "../models/Bug.js";
import { ChangeRequest } from "../models/ChangeRequest.js";
import { Project } from "../models/Project.js";
import { Requirement } from "../models/Requirement.js";
import { TestCase } from "../models/TestCase.js";
import { User } from "../models/User.js";

dotenv.config();

async function seed() {
  await connectDB();

  await Promise.all([
    Bug.deleteMany({}),
    ChangeRequest.deleteMany({}),
    TestCase.deleteMany({}),
    Requirement.deleteMany({}),
    Project.deleteMany({}),
    User.deleteMany({})
  ]);

  const users = await User.create([
    { name: "Ayush Admin", email: "admin@rtm.local", password: "Password123!", role: "Admin", avatarColor: "#2563eb" },
    { name: "Priya Analyst", email: "analyst@rtm.local", password: "Password123!", role: "Business Analyst", avatarColor: "#7c3aed" },
    { name: "Rohan Tester", email: "tester@rtm.local", password: "Password123!", role: "Tester", avatarColor: "#16a34a" },
    { name: "Neha Developer", email: "developer@rtm.local", password: "Password123!", role: "Developer", avatarColor: "#f59e0b" }
  ]);

  const project = await Project.create({
    name: "Enterprise RTM Platform",
    key: "ERTM",
    description: "A full traceability workspace for requirement, testing, bug, and change control.",
    owner: users[0]._id,
    members: users.map((user) => user._id)
  });

  const requirements = await Requirement.create([
    {
      project: project._id,
      requirementId: "REQ-001",
      title: "Role-based login and secure session management",
      description: "The system shall authenticate users and expose features based on assigned roles.",
      module: "Authentication",
      priority: "Critical",
      status: "Approved",
      version: 2,
      release: "R1",
      owner: users[1]._id,
      acceptanceCriteria: ["JWT session is issued after login", "Unauthorized users cannot access protected modules"]
    },
    {
      project: project._id,
      requirementId: "REQ-002",
      title: "Create and approve project requirements",
      description: "Business analysts shall create requirements and project managers shall approve them.",
      module: "Requirements",
      priority: "High",
      status: "In Development",
      release: "R1",
      owner: users[1]._id
    },
    {
      project: project._id,
      requirementId: "REQ-003",
      title: "Generate traceability matrix with coverage status",
      description: "The system shall show links from requirements to tests, bugs, and change requests.",
      module: "Reporting",
      priority: "Critical",
      status: "Implemented",
      version: 3,
      release: "R2",
      owner: users[1]._id
    }
  ]);

  const testCases = await TestCase.create([
    {
      project: project._id,
      testCaseId: "TC-001",
      title: "Login with valid admin credentials",
      requirement: requirements[0]._id,
      status: "Passed",
      automationStatus: "Automated",
      executedBy: users[2]._id,
      lastExecutedAt: new Date()
    },
    {
      project: project._id,
      testCaseId: "TC-002",
      title: "Prevent tester from approving requirements",
      requirement: requirements[0]._id,
      status: "Passed",
      automationStatus: "Manual",
      executedBy: users[2]._id,
      lastExecutedAt: new Date()
    },
    {
      project: project._id,
      testCaseId: "TC-003",
      title: "Approve requirement from draft state",
      requirement: requirements[1]._id,
      status: "Failed",
      automationStatus: "Manual",
      executedBy: users[2]._id,
      lastExecutedAt: new Date()
    }
  ]);

  await Bug.create([
    {
      project: project._id,
      bugId: "BUG-001",
      title: "Approval button visible to tester role",
      requirement: requirements[1]._id,
      testCase: testCases[2]._id,
      severity: "High",
      status: "Open",
      assignee: users[3]._id,
      reportedBy: users[2]._id,
      description: "Tester role can see a restricted approval control."
    },
    {
      project: project._id,
      bugId: "BUG-002",
      title: "CSV export misses pending change count",
      requirement: requirements[2]._id,
      severity: "Medium",
      status: "In Progress",
      assignee: users[3]._id,
      reportedBy: users[2]._id
    }
  ]);

  await ChangeRequest.create([
    {
      project: project._id,
      crId: "CR-001",
      requirement: requirements[2]._id,
      title: "Add release filter to RTM",
      reason: "Release managers need focused exports.",
      oldValue: requirements[2].description,
      newValue: `${requirements[2].description} The matrix shall support filtering by release.`,
      impact: "Medium",
      status: "Submitted",
      requestedBy: users[1]._id
    },
    {
      project: project._id,
      crId: "CR-002",
      requirement: requirements[1]._id,
      title: "Include compliance requirements",
      reason: "Audit readiness.",
      oldValue: requirements[1].description,
      newValue: `${requirements[1].description} Compliance requirements shall include reviewer approval.`,
      impact: "High",
      status: "Approved",
      requestedBy: users[1]._id,
      reviewedBy: users[0]._id
    }
  ]);

  console.log("Seed complete");
  console.log("Login: admin@rtm.local / Password123!");
  await mongoose.disconnect();
}

seed().catch(async (error) => {
  console.error(error);
  await mongoose.disconnect();
  process.exit(1);
});
