import { Bar, BarChart, CartesianGrid, Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { PageHeader } from "../components/PageHeader.jsx";
import { StatCard } from "../components/StatCard.jsx";
import { useProject } from "../context/ProjectContext.jsx";
import { demoDashboard } from "../data/demoData.js";
import { useResource } from "../hooks.js";

const colors = ["#2563eb", "#16a34a", "#dc2626", "#f59e0b"];

export function Dashboard() {
  const { activeProject, activeProjectId } = useProject();
  const projectId = activeProjectId || "demo";
  const { data } = useResource(`/dashboard?project=${projectId}`, demoDashboard, [projectId]);

  return (
    <>
      <PageHeader eyebrow={activeProject?.name || "Project Control Center"} title="Requirement Coverage Dashboard" />
      <section className="stats-grid">
        <StatCard label="Requirements" value={data.totals.requirements} />
        <StatCard label="Test Cases" value={data.totals.testCases} />
        <StatCard label="Open Bugs" value={data.totals.bugs} tone="warn" />
        <StatCard label="Coverage" value={`${data.totals.coverage}%`} tone="good" />
        <StatCard label="Change Requests" value={data.totals.changeRequests} />
        <StatCard label="Pending Approvals" value={data.totals.pendingApprovals} tone="warn" />
      </section>

      <section className="analytics-grid">
        <div className="panel">
          <h2>Module Coverage</h2>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={data.moduleCoverage}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="module" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="total" fill="#94a3b8" />
              <Bar dataKey="covered" fill="#16a34a" />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="panel">
          <h2>Test Execution</h2>
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie data={data.testStatus} dataKey="value" nameKey="name" outerRadius={88} label>
                {data.testStatus.map((entry, index) => <Cell key={entry.name} fill={colors[index]} />)}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="panel">
          <h2>Bug Severity</h2>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={data.bugSeverity}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="value" fill="#dc2626" />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="panel">
          <h2>Risk Distribution</h2>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={data.riskDistribution || []}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="value" fill="#7c3aed" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      <section className="panel top-risk-panel">
        <h2>Top Requirement Risks</h2>
        <div className="risk-list">
          {(data.topRisks || []).map((item) => (
            <article key={item.requirementId}>
              <strong>{item.requirementId} · {item.title}</strong>
              <span>{item.module}</span>
              <b>{item.riskScore}%</b>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
