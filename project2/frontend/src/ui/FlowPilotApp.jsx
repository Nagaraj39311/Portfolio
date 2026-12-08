import { useEffect, useState } from "react";
import { authenticate, loadCurrentUser, logout } from "../api.js";

const initialValues = {
  name: "",
  email: "",
  password: "",
  organizationName: "",
};

export function FlowPilotApp() {
  const [user, setUser] = useState(undefined);
  const [mode, setMode] = useState("login");
  const [values, setValues] = useState(initialValues);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    loadCurrentUser().then(setUser).catch((requestError) => {
      setError(requestError.message);
      setUser(null);
    });
  }, []);

  function updateField(event) {
    setValues((previous) => ({ ...previous, [event.target.name]: event.target.value }));
    setFieldErrors((previous) => ({ ...previous, [event.target.name]: undefined }));
  }

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setFieldErrors({});
    try {
      const path = mode === "login" ? "/api/v1/auth/login" : "/api/v1/auth/register";
      setUser(await authenticate(path, values));
    } catch (requestError) {
      setError(requestError.message);
      setFieldErrors(requestError.fieldErrors ?? {});
    } finally {
      setBusy(false);
    }
  }

  async function signOut() {
    setBusy(true);
    setError("");
    try {
      await logout();
      setUser(null);
      setValues(initialValues);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  if (user === undefined) {
    return <main className="screen"><p className="loading">Connecting to FlowPilot…</p></main>;
  }

  if (user) {
    return (
      <main className="screen">
        <section className="welcome-panel">
          <div className="brand"><span className="brand-mark">F</span><span>flowpilot</span></div>
          <span className="eyebrow">YOUR WORKSPACE IS READY</span>
          <h1>Welcome, {user.name.split(" ")[0]}.</h1>
          <p>You’re signed in to FlowPilot as an {user.role.toLowerCase()}.</p>
          <div className="workspace"><span className="workspace-dot" /><span>{user.email}</span><span className="role">{user.role}</span></div>
          <p className="next-step">Your account and organization are loaded from the FlowPilot API. Project tools will arrive in the next build phase.</p>
          {error && <p className="error-message" role="alert">{error}</p>}
          <button className="secondary-button" onClick={signOut} disabled={busy}>
            {busy ? "Signing out…" : "Sign out"}
          </button>
        </section>
      </main>
    );
  }

  const registering = mode === "register";
  return (
    <main className="screen">
      <section className="auth-panel">
        <div className="brand"><span className="brand-mark">F</span><span>flowpilot</span></div>
        <span className="eyebrow">{registering ? "GET YOUR TEAM IN SYNC" : "WELCOME BACK"}</span>
        <h1>{registering ? "Create your workspace." : "Work, in good flow."}</h1>
        <p className="intro">{registering
          ? "Start with your organization and administrator account."
          : "Sign in to pick up where your team left off."}</p>
        <form onSubmit={submit} noValidate>
          {registering && <Field label="Your name" name="name" value={values.name} onChange={updateField} error={fieldErrors.name} autoComplete="name" />}
          <Field label="Work email" name="email" type="email" value={values.email} onChange={updateField} error={fieldErrors.email} autoComplete="email" />
          <Field
            label="Password"
            name="password"
            type={showPassword ? "text" : "password"}
            value={values.password}
            onChange={updateField}
            error={fieldErrors.password}
            autoComplete={registering ? "new-password" : "current-password"}
            togglePassword
            passwordVisible={showPassword}
            onTogglePassword={() => setShowPassword((visible) => !visible)}
          />
          {registering && <>
            <Field label="Organization name" name="organizationName" value={values.organizationName} onChange={updateField} error={fieldErrors.organizationName} autoComplete="organization" />
            <p className="hint">Use at least 12 characters for your password.</p>
          </>}
          {error && <p className="error-message" role="alert">{error}</p>}
          <button className="primary-button" type="submit" disabled={busy}>
            {busy ? "Please wait…" : registering ? "Create workspace" : "Sign in"}
          </button>
        </form>
        <p className="switch-mode">
          {registering ? "Already have an account?" : "New to FlowPilot?"}{" "}
          <button type="button" onClick={() => { setMode(registering ? "login" : "register"); setError(""); setFieldErrors({}); }}>
            {registering ? "Sign in" : "Create a workspace"}
          </button>
        </p>
        <p className="security-note">Secure sign-in · Your workspace data stays private</p>
      </section>
      <aside className="side-panel" aria-label="FlowPilot product introduction">
        <div className="side-orbit orbit-one" /><div className="side-orbit orbit-two" />
        <div className="side-content">
          <span className="eyebrow">MAKE WORK WORK BETTER</span>
          <h2>Bring every moving piece into focus.</h2>
          <p>Projects, tasks, and approvals—connected in one calm, clear workspace.</p>
          <div className="mini-card"><span className="mini-check">✓</span><span>Clear owners, clear next steps</span></div>
          <div className="mini-card"><span className="mini-check">✓</span><span>Your whole team in sync</span></div>
        </div>
        <span className="side-caption">Thoughtful work. Better flow.</span>
      </aside>
    </main>
  );
}

function Field({ label, name, type = "text", value, onChange, error, autoComplete, togglePassword, passwordVisible, onTogglePassword }) {
  const inputId = `field-${name}`;
  const errorId = `${name}-error`;
  return (
    <div className="field">
      <div className="field-label-row">
        <label htmlFor={inputId}>{label}</label>
        {togglePassword && <button type="button" className="password-toggle" onClick={onTogglePassword}>{passwordVisible ? "Hide" : "Show"}</button>}
      </div>
      <input
        id={inputId}
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        autoComplete={autoComplete}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : undefined}
        required
      />
      {error && <span className="field-error" id={errorId}>{error}</span>}
    </div>
  );
}
