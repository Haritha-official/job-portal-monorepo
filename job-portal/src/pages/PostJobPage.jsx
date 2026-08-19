import { useEffect, useState } from "react";
import { createJob, getCompany } from "../api";
import { getCurrentUser } from "../currentUser";

const EMPTY_FORM = {
  title: "",
  description: "",
  location: "",
  salary: "",
  type: "",
  skills: "",
};

export default function PostJobPage() {
  const user = getCurrentUser();

  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(null);
  const [success, setSuccess] = useState(false);

  const [company, setCompany] = useState(null);
  const [companyError, setCompanyError] = useState(null);

  useEffect(() => {
    if (!user?.company_id) return;
    getCompany(user.company_id)
      .then(setCompany)
      .catch((err) => setCompanyError(err.message));
  }, [user?.company_id]);

  if (!user) {
    return (
      <div className="state-message">
        Sign in as a company account to post a job.
      </div>
    );
  }
  if (user.role !== "company") {
    return (
      <div className="state-message">
        Only company accounts can post jobs.
      </div>
    );
  }
  if (!user.company_id) {
    return (
      <div className="state-message">
        Set up your company profile first, then come back to post a job.
      </div>
    );
  }

  function handleChange(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  function validate() {
    const next = {};
    if (!form.title.trim()) next.title = "Title is required.";
    if (!form.description.trim()) next.description = "Description is required.";
    if (!form.location.trim()) next.location = "Location is required.";
    if (!form.salary || Number(form.salary) <= 0)
      next.salary = "Enter a valid salary.";
    if (!form.type) next.type = "Select a job type.";
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitError(null);
    setSuccess(false);

    if (!validate()) return;

    setSubmitting(true);
    try {
      await createJob({
        title: form.title.trim(),
        description: form.description.trim(),
        location: form.location.trim(),
        salary: Number(form.salary),
        type: form.type,
        company_id: user.company_id,
        skills: form.skills.trim() || null,
      });
      setSuccess(true);
      setForm(EMPTY_FORM);
      setErrors({});
    } catch (err) {
      setSubmitError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <div className="page-header">
        <h1>Post a Job</h1>
        <p>
          Posting as{" "}
          <strong>{company?.name || companyError || "your company"}</strong>
        </p>
      </div>

      <form className="form-card" onSubmit={handleSubmit} noValidate>
        {success && (
          <div className="form-success">Job posted successfully!</div>
        )}
        {submitError && (
          <div className="state-message error" style={{ padding: "0 0 16px" }}>
            {submitError}
          </div>
        )}

        <div className="form-field">
          <label htmlFor="title">Job Title</label>
          <input
            id="title"
            type="text"
            value={form.title}
            onChange={(e) => handleChange("title", e.target.value)}
          />
          {errors.title && <div className="field-error">{errors.title}</div>}
        </div>

        <div className="form-field">
          <label htmlFor="description">Description</label>
          <textarea
            id="description"
            value={form.description}
            onChange={(e) => handleChange("description", e.target.value)}
          />
          {errors.description && (
            <div className="field-error">{errors.description}</div>
          )}
        </div>

        <div className="form-field">
          <label htmlFor="location">Location</label>
          <input
            id="location"
            type="text"
            value={form.location}
            onChange={(e) => handleChange("location", e.target.value)}
          />
          {errors.location && (
            <div className="field-error">{errors.location}</div>
          )}
        </div>

        <div className="form-field">
          <label htmlFor="salary">Salary (annual, ₹)</label>
          <input
            id="salary"
            type="number"
            min="0"
            value={form.salary}
            onChange={(e) => handleChange("salary", e.target.value)}
          />
          {errors.salary && <div className="field-error">{errors.salary}</div>}
        </div>

        <div className="form-field">
          <label htmlFor="type">Job Type</label>
          <select
            id="type"
            value={form.type}
            onChange={(e) => handleChange("type", e.target.value)}
          >
            <option value="">Select type</option>
            <option value="fulltime">Full-time</option>
            <option value="parttime">Part-time</option>
            <option value="internship">Internship</option>
          </select>
          {errors.type && <div className="field-error">{errors.type}</div>}
        </div>

        <div className="form-field">
          <label htmlFor="skills">Required Skills (comma-separated)</label>
          <input
            id="skills"
            type="text"
            placeholder="React, Node.js, SQL"
            value={form.skills}
            onChange={(e) => handleChange("skills", e.target.value)}
          />
          <p className="field-hint">
            Optional — lets job seekers see which of their skills match.
          </p>
        </div>

        <button className="btn btn-primary" type="submit" disabled={submitting}>
          {submitting ? "Posting..." : "Post Job"}
        </button>
      </form>
    </div>
  );
}