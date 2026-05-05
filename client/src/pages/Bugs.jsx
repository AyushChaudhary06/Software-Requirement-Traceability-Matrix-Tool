import { Plus } from "lucide-react";
import { useState } from "react";
import { api } from "../api/http.js";
import { DataTable } from "../components/DataTable.jsx";
import { Modal } from "../components/Modal.jsx";
import { PageHeader } from "../components/PageHeader.jsx";
import { StatusBadge } from "../components/StatusBadge.jsx";
import { useProject } from "../context/ProjectContext.jsx";
import { demoBugs, demoRequirements, demoTestCases } from "../data/demoData.js";
import { useResource } from "../hooks.js";

export function Bugs() {
  const { activeProjectId } = useProject();
  const projectId = activeProjectId || "demo";
  const { data, setData, isDemo } = useResource(`/bugs?project=${projectId}`, demoBugs, [projectId]);
  const { data: requirements } = useResource(`/requirements?project=${projectId}`, demoRequirements, [projectId]);
  const { data: testCases } = useResource(`/test-cases?project=${projectId}`, demoTestCases, [projectId]);
  const [open, setOpen] = useState(false);

  async function createBug(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const payload = Object.fromEntries(form.entries());
    payload.project = projectId;
    if (!payload.testCase) delete payload.testCase;

    if (isDemo) {
      const requirement = requirements.find((item) => item._id === payload.requirement);
      const testCase = testCases.find((item) => item._id === payload.testCase);
      setData([{ ...payload, _id: crypto.randomUUID(), bugId: `BUG-${String(data.length + 1).padStart(3, "0")}`, requirement, testCase }, ...data]);
    } else {
      const { data: created } = await api.post("/bugs", payload);
      setData([created, ...data]);
    }
    setOpen(false);
  }

  return (
    <>
      <PageHeader
        eyebrow="Quality Risks"
        title="Defect Tracking"
        actions={<button className="primary-button compact" onClick={() => setOpen(true)}><Plus size={16} /> New Bug</button>}
      />
      <DataTable
        rows={data}
        columns={[
          { key: "bugId", label: "ID" },
          { key: "title", label: "Title" },
          { key: "requirement", label: "Requirement", render: (row) => row.requirement?.requirementId },
          { key: "severity", label: "Severity", render: (row) => <StatusBadge value={row.severity} /> },
          { key: "status", label: "Status", render: (row) => <StatusBadge value={row.status} /> }
        ]}
      />
      {open && (
        <Modal title="Report Bug" onClose={() => setOpen(false)}>
          <form className="form-grid" onSubmit={createBug}>
            <label className="wide">Title<input name="title" required /></label>
            <label>Requirement<select name="requirement" required>{requirements.map((requirement) => <option key={requirement._id} value={requirement._id}>{requirement.requirementId} · {requirement.title}</option>)}</select></label>
            <label>Test Case<select name="testCase"><option value="">None</option>{testCases.map((testCase) => <option key={testCase._id} value={testCase._id}>{testCase.testCaseId} · {testCase.title}</option>)}</select></label>
            <label>Severity<select name="severity"><option>Medium</option><option>High</option><option>Critical</option><option>Low</option></select></label>
            <label>Status<select name="status"><option>Open</option><option>In Progress</option><option>Resolved</option><option>Closed</option></select></label>
            <label className="wide">Description<textarea name="description" /></label>
            <button className="primary-button">Save Bug</button>
          </form>
        </Modal>
      )}
    </>
  );
}
