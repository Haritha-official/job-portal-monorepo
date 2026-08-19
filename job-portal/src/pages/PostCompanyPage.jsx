import { useState } from "react";
import { Navigate } from "react-router-dom";
import { createCompany } from "../api";
import { getCurrentUser, setCurrentUser } from "../currentUser";

const EMPTY_FORM = {
  name: "",
  location: "",
  description: "",
  website: "",
};

export default function PostCompanyPage() {
  const user = getCurrentUser();

  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(null);
  const [success, setSuccess] = useState(false);

  // Gate the page: only signed-in company accounts can create a company.
  if (!user) {
    return (
      <div className="state-message">
        Sign in as a company account to post a company.
      </div>
    );
  }
  if (user.role !== "company") {
    return (
      <div className="state-message">
        Only company accounts can post a company profile.
      </div>
    );
  }
  if (user.company_id) {
    return <Navigate to="/companies" replace />;
  }

  function handleChange(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  function validate() {
    const next = {};
    if (!form.name.trim()) next.name = "Company name is required.";
    if (!form.location.trim()) next.location = "Location is required.";
    if (!form.description.trim()) next.description = "Description is required.";
    if (!form.website.trim()) {
      next.website = "Website is required.";
    } else if (!/^https?:\/\//i.test(form.website.trim())) {
      next.website = "Website must start with http:// or https://";
    }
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
      const company = await createCompany(
        {
          name: form.name.trim(),
          location: form.location.trim(),
          description: form.description.trim(),
          website: form.website.trim(),
        },
        user.id
      );

      // keep the local session in sync so Post a Job unlocks immediately
      setCurrentUser({ ...user, company_id: company.id });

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
        <h1>Post a Company</h1>
        <p>Set up your company profile so you can start posting jobs.</p>
      </div>

      <form className="form-card" onSubmit={handleSubmit} noValidate>
        {success && (
          <div className="form-success">
            Company added! You can now post jobs under it.
          </div>
        )}
        {submitError && (
          <div className="state-message error" style={{ padding: "0 0 16px" }}>
            {submitError}
          </div>
        )}

        <div className="form-field">
          <label htmlFor="name">Company Name</label>
          <input
            id="name"
            type="text"
            value={form.name}
            onChange={(e) => handleChange("name", e.target.value)}
          />
          {errors.name && <div className="field-error">{errors.name}</div>}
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
          <label htmlFor="website">Website</label>
          <input
            id="website"
            type="text"
            placeholder="https://example.com"
            value={form.website}
            onChange={(e) => handleChange("website", e.target.value)}
          />
          {errors.website && (
            <div className="field-error">{errors.website}</div>
          )}
        </div>

        <button className="btn btn-primary" type="submit" disabled={submitting}>
          {submitting ? "Posting..." : "Post Company"}
        </button>
      </form>
    </div>
  );
}