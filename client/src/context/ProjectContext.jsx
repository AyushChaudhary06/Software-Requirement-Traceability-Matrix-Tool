import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { api } from "../api/http.js";
import { demoProjects } from "../data/demoData.js";
import { useAuth } from "./AuthContext.jsx";

const ProjectContext = createContext(null);

export function ProjectProvider({ children }) {
  const { user, isDemo } = useAuth();
  const [projects, setProjects] = useState(isDemo ? demoProjects : []);
  const [activeProjectId, setActiveProjectId] = useState(() => localStorage.getItem("rtm_project") || "demo");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let mounted = true;

    async function loadProjects() {
      if (!user) return;
      if (isDemo) {
        setProjects(demoProjects);
        setActiveProjectId("demo");
        localStorage.setItem("rtm_project", "demo");
        return;
      }

      setLoading(true);
      try {
        const { data } = await api.get("/projects");
        if (!mounted) return;
        const savedProject = localStorage.getItem("rtm_project");
        const nextActive = data.some((project) => project._id === savedProject)
          ? savedProject
          : data[0]?._id || "";
        setProjects(data);
        setActiveProjectId(nextActive);
        if (nextActive) localStorage.setItem("rtm_project", nextActive);
      } finally {
        if (mounted) setLoading(false);
      }
    }

    loadProjects();

    return () => {
      mounted = false;
    };
  }, [user, isDemo]);

  function selectProject(projectId) {
    setActiveProjectId(projectId);
    localStorage.setItem("rtm_project", projectId);
  }

  async function createProject(payload) {
    if (isDemo) {
      const project = {
        _id: crypto.randomUUID(),
        key: payload.key || `DEMO${projects.length + 1}`,
        name: payload.name,
        description: payload.description,
        status: payload.status || "Active",
        members: []
      };
      setProjects([project, ...projects]);
      selectProject(project._id);
      return project;
    }

    const { data } = await api.post("/projects", payload);
    setProjects([data, ...projects]);
    selectProject(data._id);
    return data;
  }

  const activeProject = projects.find((project) => project._id === activeProjectId) || projects[0] || null;
  const value = useMemo(
    () => ({ projects, activeProject, activeProjectId, loading, selectProject, createProject }),
    [projects, activeProject, activeProjectId, loading]
  );

  return <ProjectContext.Provider value={value}>{children}</ProjectContext.Provider>;
}

export function useProject() {
  return useContext(ProjectContext);
}
