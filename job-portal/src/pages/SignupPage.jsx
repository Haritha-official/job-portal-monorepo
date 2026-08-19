import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { signup } from "../api";
import { setCurrentUser } from "../currentUser";

export default function SignupPage() {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("jobseeker");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const user = await signup({ name: name.trim(), email: email.trim(), password, role });
      setCurrentUser(user);
      navigate(role === "company" ? "/post-company" : "/");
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
          <h1>Create an account</h1>
          <p>Join JobPortal as a job seeker or a company.</p>
        </div>

        {error && (
          <div className="state-message error" style={{ padding: "0 0 16px" }}>
            {error}
          </div>
        )}

        <div className="form-field">
          <label>I am a...</label>
          <div className="radio-group">
            <label className="radio-option">
              <input
                type="radio"
                name="role"
                value="jobseeker"
                checked={role === "jobseeker"}
                onChange={() => setRole("jobseeker")}
              />
              Job seeker
            </label>
            <label className="radio-option">
              <input
                type="radio"
                name="role"
                value="company"
                checked={role === "company"}
                onChange={() => setRole("company")}
              />
              Company
            </label>
          </div>
        </div>

        <div className="form-field">
          <label htmlFor="name">Name</label>
          <input
            id="name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </div>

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
            minLength={6}
            required
          />
        </div>

        <button className="btn btn-primary" type="submit" disabled={submitting}>
          {submitting ? "Creating account..." : "Create account"}
        </button>

        <p className="auth-switch-link">
          Already have an account? <Link to="/login">Log in</Link>
        </p>
      </form>
    </div>
  );
}