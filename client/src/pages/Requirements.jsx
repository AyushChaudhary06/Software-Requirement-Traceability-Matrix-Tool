import { Plus } from "lucide-react";
import { useState } from "react";
import { api } from "../api/http.js";
import { DataTable } from "../components/DataTable.jsx";
import { Modal } from "../components/Modal.jsx";
import { PageHeader } from "../components/PageHeader.jsx";
import { StatusBadge } from "../components/StatusBadge.jsx";
import { useProject } from "../context/ProjectContext.jsx";
import { demoRequirements } from "../data/demoData.js";
import { useResource } from "../hooks.js";

export function Requirements() {
  const { activeProjectId } = useProject();
  const projectId = activeProjectId || "demo";
  const { data, setData, isDemo } = useResource(`/requirements?project=${projectId}`, demoRequirements, [projectId]);
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("All");
  const [priority, setPriority] = useState("All");
  const filtered = data.filter((requirement) => {
    const matchesSearch = [requirement.requirementId, requirement.title, requirement.module]
      .join(" ")
      .toLowerCase()
      .includes(search.toLowerCase());
    const matchesStatus = status === "All" || requirement.status === status;
    const matchesPriority = priority === "All" || requirement.priority === priority;
    return matchesSearch && matchesStatus && matchesPriority;
  });

  async function createRequirement(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const payload = Object.fromEntries(form.entries());
    payload.project = projectId;
    if (isDemo) {
      setData([{ ...payload, _id: crypto.randomUUID(), requirementId: `REQ-${String(data.length + 1).padStart(3, "0")}`, version: 1 }, ...data]);
    } else {
      const { data: created } = await api.post("/requirements", payload);
      setData([created, ...data]);
    }
    setOpen(false);
  }

  return (
    <>
      <PageHeader
        eyebrow="Requirements"
        title="Requirement Library"
        actions={<button className="primary-button compact" onClick={() => setOpen(true)}><Plus size={16} /> New Requirement</button>}
      />
      <section className="filter-bar">
        <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search requirements, modules, IDs" />
        <select value={status} onChange={(event) => setStatus(event.target.value)}>
          <option>All</option>
          <option>Draft</option>
          <option>Approved</option>
          <option>In Development</option>
          <option>Implemented</option>
          <option>Deprecated</option>
        </select>
        <select value={priority} onChange={(event) => setPriority(event.target.value)}>
          <option>All</option>
          <option>Critical</option>
          <option>High</option>
          <option>Medium</option>
          <option>Low</option>
        </select>
      </section>
      <DataTable
        rows={filtered}
        columns={[
          { key: "requirementId", label: "ID" },
          { key: "title", label: "Title" },
          { key: "module", label: "Module" },
          { key: "priority", label: "Priority", render: (row) => <StatusBadge value={row.priority} /> },
          { key: "status", label: "Status", render: (row) => <StatusBadge value={row.status} /> },
          { key: "version", label: "Version", render: (row) => `v${row.version}` },
          { key: "release", label: "Release" }
        ]}
      />
      {open && (
        <Modal title="Create Requirement" onClose={() => setOpen(false)}>
          <form className="form-grid" onSubmit={createRequirement}>
            <input name="project" defaultValue="demo" hidden />
            <label>Title<input name="title" required /></label>
            <label>Module<input name="module" required /></label>
            <label>Priority<select name="priority"><option>Medium</option><option>High</option><option>Critical</option><option>Low</option></select></label>
            <label>Type<select name="type"><option>Functional</option><option>Non-Functional</option><option>Business</option><option>Compliance</option></select></label>
            <label>Release<input name="release" defaultValue="R1" /></label>
            <label className="wide">Description<textarea name="description" required /></label>
            <button className="primary-button">Save Requirement</button>
          </form>
        </Modal>
      )}
    </>
  );
}
