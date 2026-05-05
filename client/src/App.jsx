import { Navigate, Route, Routes } from "react-router-dom";
import { AppShell } from "./components/AppShell.jsx";
import { useAuth } from "./context/AuthContext.jsx";
import { ProjectProvider } from "./context/ProjectContext.jsx";
import { Bugs } from "./pages/Bugs.jsx";
import { ChangeRequests } from "./pages/ChangeRequests.jsx";
import { Dashboard } from "./pages/Dashboard.jsx";
import { ImpactAnalysis } from "./pages/ImpactAnalysis.jsx";
import { Login } from "./pages/Login.jsx";
import { Projects } from "./pages/Projects.jsx";
import { Requirements } from "./pages/Requirements.jsx";
import { AuditTrail } from "./pages/AuditTrail.jsx";
import { TestCases } from "./pages/TestCases.jsx";
import { TraceabilityMatrix } from "./pages/TraceabilityMatrix.jsx";

function PrivateRoute() {
  const { user } = useAuth();
  return user ? (
    <ProjectProvider>
      <AppShell />
    </ProjectProvider>
  ) : <Navigate to="/login" replace />;
}

export function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route element={<PrivateRoute />}>
        <Route path="/" element={<Dashboard />} />
        <Route path="/projects" element={<Projects />} />
        <Route path="/requirements" element={<Requirements />} />
        <Route path="/test-cases" element={<TestCases />} />
        <Route path="/bugs" element={<Bugs />} />
        <Route path="/change-requests" element={<ChangeRequests />} />
        <Route path="/matrix" element={<TraceabilityMatrix />} />
        <Route path="/impact" element={<ImpactAnalysis />} />
        <Route path="/audit" element={<AuditTrail />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
