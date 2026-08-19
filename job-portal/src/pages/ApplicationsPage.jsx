import { useEffect, useState } from "react";
import {
  getApplicationsByUser,
  getApplicationsByCompany,
  updateApplicationStatus,
} from "../api";
import StatusBadge from "../components/StatusBadge.jsx";
import { getCurrentUser } from "../currentUser";

const STATUSES = ["pending", "accepted", "rejected"];

export default function ApplicationsPage() {
  const user = getCurrentUser();

  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);

  const isCompany = user?.role === "company";
  const isJobseeker = user?.role === "jobseeker";

  useEffect(() => {
    if (!user) return;
    load();
  }, [user?.id, user?.role, user?.company_id]);

  async function load() {
    setLoading(true);
    setError(null);
    try {
      let data;
      if (isCompany && user.company_id) {
        data = await getApplicationsByCompany(user.company_id);
      } else if (isJobseeker) {
        data = await getApplicationsByUser(user.id);
      } else {
        data = [];
      }
      setApplications(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleStatusChange(id, status) {
    const previous = applications;
    setUpdatingId(id);
    setApplications((apps) =>
      apps.map((a) => (a.id === id ? { ...a, status } : a))
    );
    try {
      await updateApplicationStatus(id, status);
    } catch (err) {
      setApplications(previous);
      setError(err.message);
    } finally {
      setUpdatingId(null);
    }
  }

  if (!user) {
    return (
      <div>
        <div className="page-header">
          <h1>Applications</h1>
        </div>
        <div className="state-message">Sign in to view applications.</div>
      </div>
    );
  }

  if (isCompany && !user.company_id) {
    return (
      <div>
        <div className="page-header">
          <h1>Applications</h1>
        </div>
        <div className="state-message">
          Set up your company profile first to see applications to your jobs.
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <h1>Applications</h1>
        <p>
          {isCompany
            ? "Applications submitted to your job postings."
            : "Jobs you've applied to."}
        </p>
      </div>

      {loading && (
        <div className="state-message">
          <div className="spinner" />
          Loading applications...
        </div>
      )}

      {!loading && error && (
        <div className="state-message error">
          Couldn't load applications: {error}
        </div>
      )}

      {!loading && !error && applications.length === 0 && (
        <div className="state-message">No applications found.</div>
      )}

      {!loading && !error && applications.length > 0 && (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                {isCompany && <th>Applicant</th>}
                <th>Job</th>
                {isJobseeker && <th>Company</th>}
                <th>Status</th>
                {isCompany && <th>Update</th>}
              </tr>
            </thead>
            <tbody>
              {applications.map((app) => (
                <tr key={app.id}>
                  {isCompany && (
                    <td data-label="Applicant">{app.applicant_name}</td>
                  )}
                  <td data-label="Job">{app.job_title}</td>
                  {isJobseeker && (
                    <td data-label="Company">{app.company_name}</td>
                  )}
                  <td data-label="Status">
                    <StatusBadge status={app.status} />
                  </td>
                  {isCompany && (
                    <td data-label="Update">
                      <select
                        className="status-select"
                        value={app.status || "pending"}
                        disabled={updatingId === app.id}
                        onChange={(e) =>
                          handleStatusChange(app.id, e.target.value)
                        }
                      >
                        {STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}