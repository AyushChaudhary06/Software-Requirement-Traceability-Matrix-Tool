import { Activity, Bug, ClipboardCheck, FileText, FolderKanban, GitBranch, History, LayoutDashboard, LogOut, RefreshCw, ShieldAlert } from "lucide-react";
import { NavLink, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { useProject } from "../context/ProjectContext.jsx";

const navItems = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard },
  { to: "/projects", label: "Projects", icon: FolderKanban },
  { to: "/requirements", label: "Requirements", icon: FileText },
  { to: "/test-cases", label: "Test Cases", icon: ClipboardCheck },
  { to: "/bugs", label: "Bugs", icon: Bug },
  { to: "/change-requests", label: "Changes", icon: RefreshCw },
  { to: "/matrix", label: "RTM Matrix", icon: GitBranch },
  { to: "/impact", label: "Impact", icon: ShieldAlert },
  { to: "/audit", label: "Audit Trail", icon: History }
];

export function AppShell() {
  const { user, logout, isDemo } = useAuth();
  const { projects, activeProjectId, selectProject } = useProject();

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <Activity size={26} />
          <div>
            <strong>TraceGrid</strong>
            <span>RTM Workspace</span>
          </div>
        </div>

        <label className="project-switcher">
          <small>Active project</small>
          <select value={activeProjectId || ""} onChange={(event) => selectProject(event.target.value)}>
            {projects.map((project) => (
              <option key={project._id} value={project._id}>
                {project.key} · {project.name}
              </option>
            ))}
          </select>
        </label>

        <nav>
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink key={item.to} to={item.to} end={item.to === "/"}>
                <Icon size={18} />
                {item.label}
              </NavLink>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <div className="user-chip">
            <span style={{ background: user.avatarColor || "#2563eb" }}>{user.name?.slice(0, 1)}</span>
            <div>
              <strong>{user.name}</strong>
              <small>{isDemo ? "Demo mode" : user.role}</small>
            </div>
          </div>
          <button className="icon-button" onClick={logout} title="Log out">
            <LogOut size={18} />
          </button>
        </div>
      </aside>

      <main className="main-panel">
        <Outlet />
      </main>
    </div>
  );
}
