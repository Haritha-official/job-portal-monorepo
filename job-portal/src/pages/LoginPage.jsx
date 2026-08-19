import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { login } from "../api";
import { setCurrentUser } from "../currentUser";

export default function LoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const user = await login({ email: email.trim(), password });
      setCurrentUser(user);
      navigate("/");
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="auth-page">
      <form className="form-card auth-page-card" onSubmit={handleSubmit} noValidate>
        <div className="page-header">
          <h1>Log in</h1>
          <p>Welcome back to JobPortal.</p>
        </div>

        {error && (
          <div className="state-message error" style={{ padding: "0 0 16px" }}>
            {error}
          </div>
        )}

        <div className="form-field">
          <label htmlFor="email">Email</label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>

        <div className="form-field">
          <label htmlFor="password">Password</label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>

        <button className="btn btn-primary" type="submit" disabled={submitting}>
          {submitting ? "Logging in..." : "Log in"}
        </button>

        <p className="auth-switch-link">
          New here? <Link to="/signup">Create an account</Link>
        </p>
      </form>
    </div>
  );
}