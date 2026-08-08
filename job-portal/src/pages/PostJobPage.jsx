import { useEffect, useState } from "react";
import { createJob, getCompanies } from "../api";

const EMPTY_FORM = {
  title: "",
  description: "",
  location: "",
  salary: "",
  type: "",
  company_id: "",
};

export default function PostJobPage() {
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(null);
  const [success, setSuccess] = useState(false);

  const [companies, setCompanies] = useState([]);
  const [companiesError, setCompaniesError] = useState(null);

  useEffect(() => {
    getCompanies()
      .then((data) => setCompanies(Array.isArray(data) ? data : []))
      .catch((err) => setCompaniesError(err.message));
  }, []);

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
    if (!form.company_id) next.company_id = "Select a company.";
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
        company_id: Number(form.company_id),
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
        <p>Fill in the details below to list a new opening.</p>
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
          <label htmlFor="company_id">Company</label>
          <select
            id="company_id"
            value={form.company_id}
            onChange={(e) => handleChange("company_id", e.target.value)}
          >
            <option value="">Select company</option>
            {companies.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          {errors.company_id && (
            <div className="field-error">{errors.company_id}</div>
          )}
          {companiesError && (
            <div className="field-error">
              Couldn't load companies: {companiesError}
            </div>
          )}
        </div>

        <button className="btn btn-primary" type="submit" disabled={submitting}>
          {submitting ? "Posting..." : "Post Job"}
        </button>
      </form>
    </div>
  );
}
