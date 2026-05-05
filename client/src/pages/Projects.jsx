import { Plus } from "lucide-react";
import { useState } from "react";
import { DataTable } from "../components/DataTable.jsx";
import { Modal } from "../components/Modal.jsx";
import { PageHeader } from "../components/PageHeader.jsx";
import { StatusBadge } from "../components/StatusBadge.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { useProject } from "../context/ProjectContext.jsx";

export function Projects() {
  const { user } = useAuth();
  const { projects, activeProjectId, selectProject, createProject } = useProject();
  const [open, setOpen] = useState(false);
  const canCreate = ["Admin", "Project Manager"].includes(user.role);

  async function handleCreate(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const payload = Object.fromEntries(form.entries());
    await createProject(payload);
    setOpen(false);
  }

  return (
    <>
      <PageHeader
        eyebrow="Workspace"
        title="Project Portfolio"
        actions={canCreate && <button className="primary-button compact" onClick={() => setOpen(true)}><Plus size={16} /> New Project</button>}
      />

      <DataTable
        rows={projects}
        empty="No projects available"
        columns={[
          { key: "key", label: "Key", render: (row) => <strong>{row.key}</strong> },
          { key: "name", label: "Project" },
          { key: "description", label: "Description" },
          { key: "status", label: "Status", render: (row) => <StatusBadge value={row.status || "Active"} /> },
          { key: "members", label: "Members", render: (row) => row.members?.length || 1 },
          {
            key: "active",
            label: "Workspace",
            render: (row) => row._id === activeProjectId
              ? <StatusBadge value="Active" />
              : <button className="secondary-button compact" onClick={() => selectProject(row._id)}>Open</button>
          }
        ]}
      />

      {open && (
        <Modal title="Create Project" onClose={() => setOpen(false)}>
          <form className="form-grid" onSubmit={handleCreate}>
            <label>Project Name<input name="name" required placeholder="Claims Modernization Platform" /></label>
            <label>Project Key<input name="key" required maxLength="8" placeholder="CLAIMS" /></label>
            <label>Status<select name="status"><option>Active</option><option>Planning</option><option>On Hold</option><option>Completed</option></select></label>
            <label className="wide">Description<textarea name="description" placeholder="Short project scope and traceability goal" /></label>
            <button className="primary-button">Create Project</button>
          </form>
        </Modal>
      )}
    </>
  );
}
