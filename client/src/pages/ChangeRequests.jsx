import { Plus } from "lucide-react";
import { useState } from "react";
import { api } from "../api/http.js";
import { DataTable } from "../components/DataTable.jsx";
import { Modal } from "../components/Modal.jsx";
import { PageHeader } from "../components/PageHeader.jsx";
import { StatusBadge } from "../components/StatusBadge.jsx";
import { useProject } from "../context/ProjectContext.jsx";
import { demoChanges, demoRequirements } from "../data/demoData.js";
import { useResource } from "../hooks.js";

export function ChangeRequests() {
  const { activeProjectId } = useProject();
  const projectId = activeProjectId || "demo";
  const { data, setData, isDemo } = useResource(`/change-requests?project=${projectId}`, demoChanges, [projectId]);
  const { data: requirements } = useResource(`/requirements?project=${projectId}`, demoRequirements, [projectId]);
  const [open, setOpen] = useState(false);

  async function createChangeRequest(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const payload = Object.fromEntries(form.entries());
    const requirement = requirements.find((item) => item._id === payload.requirement);
    payload.project = projectId;
    payload.oldValue = requirement?.description || "";

    if (isDemo) {
      setData([{ ...payload, _id: crypto.randomUUID(), crId: `CR-${String(data.length + 1).padStart(3, "0")}`, requirement, status: "Submitted" }, ...data]);
    } else {
      const { data: created } = await api.post("/change-requests", payload);
      setData([created, ...data]);
    }
    setOpen(false);
  }

  return (
    <>
      <PageHeader
        eyebrow="Change Control"
        title="Requirement Change Requests"
        actions={<button className="primary-button compact" onClick={() => setOpen(true)}><Plus size={16} /> New Change</button>}
      />
      <DataTable
        rows={data}
        columns={[
          { key: "crId", label: "ID" },
          { key: "title", label: "Title" },
          { key: "requirement", label: "Requirement", render: (row) => row.requirement?.requirementId },
          { key: "impact", label: "Impact", render: (row) => <StatusBadge value={row.impact} /> },
          { key: "status", label: "Status", render: (row) => <StatusBadge value={row.status} /> },
          { key: "reason", label: "Reason" }
        ]}
      />
      {open && (
        <Modal title="Submit Change Request" onClose={() => setOpen(false)}>
          <form className="form-grid" onSubmit={createChangeRequest}>
            <label className="wide">Title<input name="title" required /></label>
            <label>Requirement<select name="requirement" required>{requirements.map((requirement) => <option key={requirement._id} value={requirement._id}>{requirement.requirementId} · {requirement.title}</option>)}</select></label>
            <label>Impact<select name="impact"><option>Medium</option><option>High</option><option>Critical</option><option>Low</option></select></label>
            <label className="wide">Reason<textarea name="reason" required /></label>
            <label className="wide">Proposed Requirement Text<textarea name="newValue" required /></label>
            <button className="primary-button">Submit Change</button>
          </form>
        </Modal>
      )}
    </>
  );
}
