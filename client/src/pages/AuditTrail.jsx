import { DataTable } from "../components/DataTable.jsx";
import { PageHeader } from "../components/PageHeader.jsx";
import { StatusBadge } from "../components/StatusBadge.jsx";
import { useProject } from "../context/ProjectContext.jsx";
import { demoActivities } from "../data/demoData.js";
import { useResource } from "../hooks.js";

export function AuditTrail() {
  const { activeProjectId } = useProject();
  const projectId = activeProjectId || "demo";
  const { data } = useResource(`/activity?project=${projectId}`, demoActivities, [projectId]);

  return (
    <>
      <PageHeader eyebrow="Governance" title="Audit Trail" />
      <DataTable
        rows={data}
        empty="No activity has been recorded yet"
        columns={[
          { key: "createdAt", label: "Time", render: (row) => new Date(row.createdAt).toLocaleString() },
          { key: "actor", label: "Actor", render: (row) => row.actor?.name || "System" },
          { key: "role", label: "Role", render: (row) => row.actor?.role || "System" },
          { key: "entityType", label: "Entity", render: (row) => <StatusBadge value={row.entityType} /> },
          { key: "action", label: "Action", render: (row) => <StatusBadge value={row.action} /> },
          { key: "message", label: "Message" }
        ]}
      />
    </>
  );
}
