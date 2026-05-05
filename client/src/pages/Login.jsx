import { GitBranch, KeyRound, MailCheck, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { Navigate } from "react-router-dom";
import { api } from "../api/http.js";
import { useAuth } from "../context/AuthContext.jsx";

function getAuthErrorMessage(error, mode) {
  const message = error?.response?.data?.message;
  const status = error?.response?.status;

  if (!error?.response) {
    return "Backend API is not reachable. Start MongoDB and run npm run dev, then try again.";
  }

  if (mode === "login" && status === 401) {
    return "No account found with these credentials. Use Signup first, or check your password.";
  }

  if (mode === "signup" && status === 409) {
    return "This email is already registered. Switch to Login and use your password.";
  }

  return message || (mode === "signup" ? "Signup failed. Please check the form and try again." : "Login failed. Please check your details and try again.");
}

export function Login() {
  const { user, login, register, demoLogin } = useAuth();
  const [mode, setMode] = useState("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("admin@rtm.local");
  const [password, setPassword] = useState("Password123!");
  const [role, setRole] = useState("Project Manager");
  const [projectName, setProjectName] = useState("My RTM Workspace");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [resetStep, setResetStep] = useState("request");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);

  if (user) return <Navigate to="/" replace />;

  function switchMode(nextMode) {
    setMode(nextMode);
    setError("");
    setNotice("");
    if (nextMode === "login") {
      setEmail("admin@rtm.local");
      setPassword("Password123!");
    }
    if (nextMode === "signup") {
      setEmail("");
      setPassword("");
    }
    if (nextMode === "forgot") {
      setPassword("");
      setResetStep("request");
      setOtp("");
      setNewPassword("");
      setConfirmPassword("");
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setNotice("");
    setLoading(true);
    try {
      if (mode === "signup") {
        await register({ name, email, password, role, projectName });
      } else {
        await login(email, password);
      }
    } catch (error) {
      setError(getAuthErrorMessage(error, mode));
    } finally {
      setLoading(false);
    }
  }

  async function handleForgotPassword(event) {
    event.preventDefault();
    setError("");
    setNotice("");
    setLoading(true);

    try {
      if (resetStep === "request") {
        const { data } = await api.post("/auth/forgot-password", { email });
        setNotice(data.devOtp ? `${data.message} Development OTP: ${data.devOtp}` : data.message);
        setResetStep("verify");
      } else if (resetStep === "verify") {
        const { data } = await api.post("/auth/verify-reset-otp", { email, otp });
        setNotice(data.message);
        setResetStep("reset");
      } else {
        if (newPassword !== confirmPassword) {
          setError("New password and confirm password do not match.");
          return;
        }
        const { data } = await api.post("/auth/reset-password", { email, password: newPassword });
        const resetEmail = email;
        setMode("login");
        setEmail(resetEmail);
        setPassword("");
        setOtp("");
        setNewPassword("");
        setConfirmPassword("");
        setResetStep("request");
        setError("");
        setNotice(data.message);
      }
    } catch (error) {
      setError(error?.response?.data?.message || "Password reset failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="login-page">
      <section className="login-panel">
        <div className="auth-info-panel">
          <div className="login-brand">
            <GitBranch size={34} />
            <div>
              <h1>TraceGrid</h1>
              <p>Software Requirement Traceability Matrix Tool</p>
            </div>
          </div>
          <div className="auth-signal-grid">
            <span><ShieldCheck size={18} /> RBAC</span>
            <span><GitBranch size={18} /> RTM</span>
            <span><MailCheck size={18} /> OTP</span>
          </div>
          <div className="auth-metrics">
            <article><strong>92%</strong><span>Coverage target</span></article>
            <article><strong>4</strong><span>Risk levels</span></article>
            <article><strong>10m</strong><span>OTP expiry</span></article>
          </div>
        </div>

        <div className="auth-form-panel">
          <div className="segmented-control">
            <button type="button" className={mode === "login" ? "active" : ""} onClick={() => switchMode("login")}>Login</button>
            <button type="button" className={mode === "signup" ? "active" : ""} onClick={() => switchMode("signup")}>Signup</button>
          </div>

          {mode === "forgot" ? (
            <form onSubmit={handleForgotPassword}>
              <div className="reset-stepper">
                <span className={resetStep === "request" ? "active" : ""}>Email</span>
                <span className={resetStep === "verify" ? "active" : ""}>OTP</span>
                <span className={resetStep === "reset" ? "active" : ""}>Reset</span>
              </div>
              <label>Email</label>
              <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} required disabled={resetStep !== "request"} />
              {resetStep === "verify" && (
                <>
                  <label>OTP</label>
                  <input value={otp} onChange={(event) => setOtp(event.target.value.replace(/\D/g, "").slice(0, 6))} required minLength="6" maxLength="6" inputMode="numeric" />
                </>
              )}
              {resetStep === "reset" && (
                <>
                  <label>New Password</label>
                  <input type="password" value={newPassword} onChange={(event) => setNewPassword(event.target.value)} required minLength="8" />
                  <label>Confirm Password</label>
                  <input type="password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} required minLength="8" />
                </>
              )}
              {notice && <div className="form-success-box"><p>{notice}</p></div>}
              {error && <div className="form-error-box"><p>{error}</p></div>}
              <button type="submit" className="primary-button" disabled={loading}>
                <KeyRound size={16} />
                {resetStep === "request" ? "Send OTP" : resetStep === "verify" ? "Verify OTP" : "Reset Password"}
              </button>
              <button type="button" className="secondary-button" onClick={() => switchMode("login")}>Back to Login</button>
            </form>
          ) : (
            <form onSubmit={handleSubmit}>
              {mode === "signup" && (
                <>
                  <label>Name</label>
                  <input value={name} onChange={(event) => setName(event.target.value)} required />
                  <label>Role</label>
                  <select value={role} onChange={(event) => setRole(event.target.value)}>
                    <option>Project Manager</option>
                    <option>Business Analyst</option>
                    <option>Developer</option>
                    <option>Tester</option>
                    <option>Reviewer</option>
                  </select>
                  <label>First Project</label>
                  <input value={projectName} onChange={(event) => setProjectName(event.target.value)} required />
                </>
              )}
              <label>Email</label>
              <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
              <label>Password</label>
              <input type="password" value={password} onChange={(event) => setPassword(event.target.value)} required minLength="8" />
              {mode === "login" && (
                <button type="button" className="text-button" onClick={() => switchMode("forgot")}>Forgot password?</button>
              )}
              {notice && <div className="form-success-box"><p>{notice}</p></div>}
              {error && (
                <div className="form-error-box">
                  <p>{error}</p>
                  {mode === "login" && (
                    <button type="button" onClick={() => switchMode("signup")}>Create an account</button>
                  )}
                </div>
              )}
              <button type="submit" className="primary-button" disabled={loading}>{mode === "signup" ? "Create Account" : "Login"}</button>
              <button type="button" className="secondary-button" onClick={demoLogin}>Open Demo Workspace</button>
            </form>
          )}
        </div>
      </section>
    </main>
  );
}
