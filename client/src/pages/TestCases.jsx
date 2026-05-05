import { Plus } from "lucide-react";
import { useState } from "react";
import { api } from "../api/http.js";
import { DataTable } from "../components/DataTable.jsx";
import { Modal } from "../components/Modal.jsx";
import { PageHeader } from "../components/PageHeader.jsx";
import { StatusBadge } from "../components/StatusBadge.jsx";
import { useProject } from "../context/ProjectContext.jsx";
import { demoRequirements, demoTestCases } from "../data/demoData.js";
import { useResource } from "../hooks.js";

export function TestCases() {
  const { activeProjectId } = useProject();
  const projectId = activeProjectId || "demo";
  const { data, setData, isDemo } = useResource(`/test-cases?project=${projectId}`, demoTestCases, [projectId]);
  const { data: requirements } = useResource(`/requirements?project=${projectId}`, demoRequirements, [projectId]);
  const [open, setOpen] = useState(false);

  async function createTestCase(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const payload = Object.fromEntries(form.entries());
    payload.project = projectId;
    payload.steps = [
      { step: payload.step || "Execute the business workflow", expected: payload.expected || "System behaves as required" }
    ];
    delete payload.step;
    delete payload.expected;

    if (isDemo) {
      const requirement = requirements.find((item) => item._id === payload.requirement);
      setData([{ ...payload, _id: crypto.randomUUID(), testCaseId: `TC-${String(data.length + 1).padStart(3, "0")}`, requirement }, ...data]);
    } else {
      const { data: created } = await api.post("/test-cases", payload);
      setData([created, ...data]);
    }
    setOpen(false);
  }

  return (
    <>
      <PageHeader
        eyebrow="Verification"
        title="Test Case Management"
        actions={<button className="primary-button compact" onClick={() => setOpen(true)}><Plus size={16} /> New Test</button>}
      />
      <DataTable
        rows={data}
        columns={[
          { key: "testCaseId", label: "ID" },
          { key: "title", label: "Title" },
          { key: "requirement", label: "Requirement", render: (row) => row.requirement?.requirementId },
          { key: "status", label: "Status", render: (row) => <StatusBadge value={row.status} /> },
          { key: "automationStatus", label: "Automation", render: (row) => <StatusBadge value={row.automationStatus} /> }
        ]}
      />
      {open && (
        <Modal title="Create Test Case" onClose={() => setOpen(false)}>
          <form className="form-grid" onSubmit={createTestCase}>
            <label className="wide">Title<input name="title" required /></label>
            <label>Requirement<select name="requirement" required>{requirements.map((requirement) => <option key={requirement._id} value={requirement._id}>{requirement.requirementId} · {requirement.title}</option>)}</select></label>
            <label>Status<select name="status"><option>Not Run</option><option>Passed</option><option>Failed</option><option>Blocked</option></select></label>
            <label>Automation<select name="automationStatus"><option>Manual</option><option>Automated</option><option>Planned</option></select></label>
            <label>Preconditions<input name="preconditions" /></label>
            <label>Step<input name="step" placeholder="Perform login and open the module" /></label>
            <label>Expected Result<input name="expected" placeholder="Requirement behavior is verified" /></label>
            <button className="primary-button">Save Test Case</button>
          </form>
        </Modal>
      )}
    </>
  );
}
