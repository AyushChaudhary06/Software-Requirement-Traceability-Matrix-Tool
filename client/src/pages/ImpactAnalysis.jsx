import { ShieldAlert } from "lucide-react";
import { useState } from "react";
import { DataTable } from "../components/DataTable.jsx";
import { PageHeader } from "../components/PageHeader.jsx";
import { StatCard } from "../components/StatCard.jsx";
import { StatusBadge } from "../components/StatusBadge.jsx";
import { useProject } from "../context/ProjectContext.jsx";
import { demoImpact } from "../data/demoData.js";
import { useResource } from "../hooks.js";

export function ImpactAnalysis() {
  const { activeProjectId } = useProject();
  const projectId = activeProjectId || "demo";
  const { data } = useResource(`/impact?project=${projectId}`, demoImpact, [projectId]);
  const [selectedId, setSelectedId] = useState("");
  const selected = data.find((row) => row.requirement._id === selectedId) || data[0];
  const summary = {
    analyzed: data.length,
    critical: data.filter((row) => row.riskLevel === "Critical").length,
    needsReview: data.filter((row) => row.releaseReadiness === "Needs Review").length,
    avgRisk: data.length ? Math.round(data.reduce((sum, row) => sum + row.riskScore, 0) / data.length) : 0
  };

  return (
    <>
      <PageHeader
        eyebrow="Risk Intelligence"
        title="Requirement Impact Analysis"
        actions={<ShieldAlert size={22} />}
      />

      <section className="stats-grid compact-stats">
        <StatCard label="Analyzed" value={summary.analyzed} />
        <StatCard label="Critical Risks" value={summary.critical} tone="warn" />
        <StatCard label="Needs Review" value={summary.needsReview} tone="warn" />
        <StatCard label="Average Risk" value={`${summary.avgRisk}%`} />
      </section>

      <section className="split-grid">
        <DataTable
          rows={data}
          empty="No requirements available for impact analysis"
          columns={[
            { key: "requirement", label: "Requirement", render: (row) => <strong>{row.requirement.requirementId}</strong> },
            { key: "title", label: "Title", render: (row) => row.requirement.title },
            { key: "coverage", label: "Coverage", render: (row) => <StatusBadge value={row.coverage} /> },
            { key: "riskLevel", label: "Risk", render: (row) => <StatusBadge value={row.riskLevel} /> },
            { key: "riskScore", label: "Score", render: (row) => `${row.riskScore}%` },
            { key: "impactRadius", label: "Artifacts" },
            {
              key: "select",
              label: "Analysis",
              render: (row) => <button className="secondary-button compact" onClick={() => setSelectedId(row.requirement._id)}>Open</button>
            }
          ]}
        />

        {selected && (
          <aside className="analysis-panel">
            <header>
              <span>{selected.requirement.requirementId}</span>
              <h2>{selected.requirement.title}</h2>
              <StatusBadge value={selected.releaseReadiness} />
            </header>
            <div className="risk-meter">
              <span style={{ width: `${selected.riskScore}%` }} />
            </div>
            <strong className="risk-score">{selected.riskScore}% · {selected.riskLevel} Risk</strong>

            <h3>Risk Drivers</h3>
            <ul>
              {selected.drivers.map((driver) => <li key={driver}>{driver}</li>)}
            </ul>

            <h3>Recommended Actions</h3>
            <ul>
              {selected.recommendations.map((item) => <li key={item}>{item}</li>)}
            </ul>

            <h3>Affected Artifacts</h3>
            <div className="artifact-grid">
              <span>Tests <strong>{selected.affectedArtifacts.testCases.length}</strong></span>
              <span>Bugs <strong>{selected.affectedArtifacts.bugs.length}</strong></span>
              <span>Changes <strong>{selected.affectedArtifacts.changeRequests.length}</strong></span>
            </div>
          </aside>
        )}
      </section>
    </>
  );
}
