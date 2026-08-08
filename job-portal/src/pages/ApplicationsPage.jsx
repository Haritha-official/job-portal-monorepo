import { useEffect, useState } from "react";
import { getApplications, updateApplicationStatus } from "../api";
import StatusBadge from "../components/StatusBadge.jsx";

const STATUSES = ["pending", "accepted", "rejected"];

export default function ApplicationsPage() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);

  useEffect(() => {
    load();
  }, []);

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const data = await getApplications();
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
    // optimistic update
    setApplications((apps) =>
      apps.map((a) => (a.id === id ? { ...a, status } : a))
    );
    try {
      await updateApplicationStatus(id, status);
    } catch (err) {
      // revert on failure
      setApplications(previous);
      setError(err.message);
    } finally {
      setUpdatingId(null);
    }
  }

  return (
    <div>
      <div className="page-header">
        <h1>Applications</h1>
        <p>All applications submitted across every job posting.</p>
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
                <th>Applicant</th>
                <th>Job</th>
                <th>Company</th>
                <th>Status</th>
                <th>Update</th>
              </tr>
            </thead>
            <tbody>
              {applications.map((app) => (
                <tr key={app.id}>
                  <td data-label="Applicant">{app.applicant_name}</td>
                  <td data-label="Job">{app.job_title}</td>
                  <td data-label="Company">{app.company_name}</td>
                  <td data-label="Status">
                    <StatusBadge status={app.status} />
                  </td>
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
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
