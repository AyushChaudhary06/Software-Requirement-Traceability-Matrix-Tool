import { Download } from "lucide-react";
import { useMemo, useState } from "react";
import { api } from "../api/http.js";
import { DataTable } from "../components/DataTable.jsx";
import { PageHeader } from "../components/PageHeader.jsx";
import { StatCard } from "../components/StatCard.jsx";
import { StatusBadge } from "../components/StatusBadge.jsx";
import { useProject } from "../context/ProjectContext.jsx";
import { demoMatrix } from "../data/demoData.js";
import { useResource } from "../hooks.js";

export function TraceabilityMatrix() {
  const { activeProjectId } = useProject();
  const projectId = activeProjectId || "demo";
  const { data, isDemo } = useResource(`/matrix?project=${projectId}`, demoMatrix, [projectId]);
  const [search, setSearch] = useState("");
  const [module, setModule] = useState("All");
  const [coverage, setCoverage] = useState("All");
  const [risk, setRisk] = useState("All");
  const modules = useMemo(() => ["All", ...new Set(data.map((row) => row.requirement.module))], [data]);
  const filteredRows = data.filter((row) => {
    const haystack = [
      row.requirement.requirementId,
      row.requirement.title,
      row.requirement.module,
      row.coverage,
      ...row.testCases.map((test) => test.testCaseId),
      ...row.bugs.map((bug) => bug.bugId)
    ].join(" ").toLowerCase();
    return haystack.includes(search.toLowerCase())
      && (module === "All" || row.requirement.module === module)
      && (coverage === "All" || row.coverage === coverage)
      && (risk === "All" || row.riskLevel === risk);
  });
  const summary = {
    total: data.length,
    covered: data.filter((row) => row.coverage === "Covered").length,
    atRisk: data.filter((row) => ["Failed", "At Risk", "Not Covered"].includes(row.coverage) || ["High", "Critical"].includes(row.riskLevel)).length,
    avgCoverage: data.length
      ? Math.round(data.reduce((sum, row) => sum + row.coveragePercent, 0) / data.length)
      : 0
  };

  async function exportCsv() {
    if (isDemo) {
      const lines = ["Requirement ID,Title,Coverage,Coverage %,Tests,Bugs"];
      data.forEach((row) => {
        lines.push([row.requirement.requirementId, row.requirement.title, row.coverage, row.coveragePercent, row.testCases.length, row.bugs.length].join(","));
      });
      const blob = new Blob([lines.join("\n")], { type: "text/csv" });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = "traceability-matrix.csv";
      anchor.click();
      URL.revokeObjectURL(url);
      return;
    }
    const project = projectId;
    const response = await api.get(`/matrix/export.csv?project=${project}`, { responseType: "blob" });
    const url = URL.createObjectURL(response.data);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "traceability-matrix.csv";
    anchor.click();
    URL.revokeObjectURL(url);
  }

  return (
    <>
      <PageHeader
        eyebrow="Traceability"
        title="Requirement Traceability Matrix"
        actions={<button className="secondary-button compact" onClick={exportCsv}><Download size={16} /> Export CSV</button>}
      />
      <section className="stats-grid compact-stats">
        <StatCard label="Requirements" value={summary.total} />
        <StatCard label="Covered" value={summary.covered} tone="good" />
        <StatCard label="At Risk" value={summary.atRisk} tone="warn" />
        <StatCard label="Average Coverage" value={`${summary.avgCoverage}%`} />
      </section>
      <section className="filter-bar">
        <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search IDs, modules, tests, bugs" />
        <select value={module} onChange={(event) => setModule(event.target.value)}>
          {modules.map((item) => <option key={item}>{item}</option>)}
        </select>
        <select value={coverage} onChange={(event) => setCoverage(event.target.value)}>
          <option>All</option>
          <option>Covered</option>
          <option>Partially Covered</option>
          <option>Not Covered</option>
          <option>Failed</option>
          <option>At Risk</option>
        </select>
        <select value={risk} onChange={(event) => setRisk(event.target.value)}>
          <option>All</option>
          <option>Critical</option>
          <option>High</option>
          <option>Medium</option>
          <option>Low</option>
        </select>
      </section>
      <DataTable
        rows={filteredRows}
        columns={[
          { key: "requirement", label: "Requirement", render: (row) => <strong>{row.requirement.requirementId}</strong> },
          { key: "title", label: "Title", render: (row) => row.requirement.title },
          { key: "module", label: "Module", render: (row) => row.requirement.module },
          { key: "coverage", label: "Coverage", render: (row) => <StatusBadge value={row.coverage} /> },
          { key: "coveragePercent", label: "Coverage %", render: (row) => `${row.coveragePercent}%` },
          { key: "riskLevel", label: "Risk", render: (row) => <StatusBadge value={row.riskLevel || "Low"} /> },
          { key: "riskScore", label: "Risk Score", render: (row) => `${row.riskScore || 0}%` },
          { key: "tests", label: "Tests", render: (row) => row.testCases.map((test) => test.testCaseId).join(", ") || "None" },
          { key: "bugs", label: "Bugs", render: (row) => row.bugs.map((bug) => bug.bugId).join(", ") || "None" },
          { key: "changes", label: "Pending CRs", render: (row) => row.pendingChangeCount }
        ]}
      />
    </>
  );
}
