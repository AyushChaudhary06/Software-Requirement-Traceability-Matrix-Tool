import { createContext, useContext, useMemo, useState } from "react";
import { api } from "../api/http.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const raw = localStorage.getItem("rtm_user");
    return raw ? JSON.parse(raw) : null;
  });

  async function login(email, password) {
    const { data } = await api.post("/auth/login", { email, password });
    localStorage.setItem("rtm_token", data.token);
    localStorage.setItem("rtm_user", JSON.stringify(data.user));
    localStorage.removeItem("rtm_demo");
    setUser(data.user);
  }

  async function register(payload) {
    const { data } = await api.post("/auth/register", payload);
    localStorage.setItem("rtm_token", data.token);
    localStorage.setItem("rtm_user", JSON.stringify(data.user));
    localStorage.removeItem("rtm_demo");
    if (data.project?._id) {
      localStorage.setItem("rtm_project", data.project._id);
    }
    setUser(data.user);
  }

  function demoLogin() {
    const demoUser = { id: "demo", name: "Demo Admin", email: "admin@rtm.local", role: "Admin", avatarColor: "#2563eb" };
    localStorage.setItem("rtm_user", JSON.stringify(demoUser));
    localStorage.setItem("rtm_demo", "true");
    setUser(demoUser);
  }

  function logout() {
    localStorage.removeItem("rtm_token");
    localStorage.removeItem("rtm_user");
    localStorage.removeItem("rtm_demo");
    localStorage.removeItem("rtm_project");
    setUser(null);
  }

  const value = useMemo(() => ({ user, login, register, demoLogin, logout, isDemo: localStorage.getItem("rtm_demo") === "true" }), [user]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
