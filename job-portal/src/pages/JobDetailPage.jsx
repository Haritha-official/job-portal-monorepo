import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { getJob, getApplicationsByUser, applyToJob } from "../api";

const CURRENT_USER_ID = 1; // hardcoded until auth exists

function formatSalary(salary) {
  if (salary === null || salary === undefined || salary === "") return null;
  const num = Number(salary);
  if (Number.isNaN(num)) return salary;
  return `₹${num.toLocaleString("en-IN")}`;
}

function formatType(type) {
  const map = {
    fulltime: "Full-time",
    parttime: "Part-time",
    internship: "Internship",
  };
  return map[type] || type;
}

export default function JobDetailPage() {
  const { id } = useParams();

  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [alreadyApplied, setAlreadyApplied] = useState(false);
  const [applying, setApplying] = useState(false);
  const [applyError, setApplyError] = useState(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError(null);
      try {
        const [jobData, myApplications] = await Promise.all([
          getJob(id),
          getApplicationsByUser(CURRENT_USER_ID).catch(() => []),
        ]);
        if (cancelled) return;
        setJob(jobData);
        const applied = (myApplications || []).some(
          (app) => String(app.job_id) === String(id)
        );
        setAlreadyApplied(applied);
      } catch (err) {
        if (!cancelled) setError(err.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [id]);

  async function handleApply() {
    setApplying(true);
    setApplyError(null);
    try {
      await applyToJob({ user_id: CURRENT_USER_ID, job_id: Number(id) });
      setAlreadyApplied(true);
    } catch (err) {
      setApplyError(err.message);
    } finally {
      setApplying(false);
    }
  }

  if (loading) {
    return (
      <div className="state-message">
        <div className="spinner" />
        Loading job...
      </div>
    );
  }

  if (error) {
    return <div className="state-message error">Couldn't load job: {error}</div>;
  }

  if (!job) {
    return <div className="state-message">Job not found.</div>;
  }

  const salary = formatSalary(job.salary);

  return (
    <div>
      <Link to="/" className="back-link">
        ← Back to job listings
      </Link>

      <div className="job-detail">
        <h1>{job.title}</h1>
        <p className="company-name">{job.company_name}</p>

        <div className="meta-row">
          {job.location && <span className="pill">{job.location}</span>}
          {job.type && <span className="pill type">{formatType(job.type)}</span>}
          {salary && <span className="pill">{salary}</span>}
        </div>

        <p className="description">{job.description}</p>

        {alreadyApplied ? (
          <span className="applied-badge">✓ Already Applied</span>
        ) : (
          <>
            <button
              className="btn btn-primary"
              onClick={handleApply}
              disabled={applying}
            >
              {applying ? "Applying..." : "Apply Now"}
            </button>
            {applyError && (
              <div className="state-message error" style={{ padding: "12px 0 0" }}>
                {applyError}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
