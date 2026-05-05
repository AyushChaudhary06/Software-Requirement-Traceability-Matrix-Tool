import { useEffect, useState } from "react";
import { api } from "./api/http.js";

export function useResource(path, fallback, deps = []) {
  const [data, setData] = useState(fallback);
  const [loading, setLoading] = useState(false);
  const isDemo = localStorage.getItem("rtm_demo") === "true";

  useEffect(() => {
    let mounted = true;
    if (isDemo) return;

    async function load() {
      setLoading(true);
      let requestPath = path;
      if (path.includes("project=demo")) {
        const projects = await api.get("/projects");
        const project = projects.data[0];
        if (!project) {
          setData(fallback);
          setLoading(false);
          return;
        }
        localStorage.setItem("rtm_project", project._id);
        requestPath = path.replace("project=demo", `project=${project._id}`);
      }

      api
      .get(requestPath)
      .then((res) => mounted && setData(res.data))
      .catch(() => mounted && setData(fallback))
      .finally(() => mounted && setLoading(false));
    }

    load().catch(() => {
      if (mounted) {
        setData(fallback);
        setLoading(false);
      }
    });

    return () => {
      mounted = false;
    };
  }, deps);

  return { data, setData, loading, isDemo };
}
