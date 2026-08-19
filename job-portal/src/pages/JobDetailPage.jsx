import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { getJob, getApplicationsByUser, applyToJob, deleteJob } from "../api";
import { getCurrentUser } from "../currentUser";
import { matchSkills } from "../skillMatch";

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
  const navigate = useNavigate();
  const user = getCurrentUser();

  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [alreadyApplied, setAlreadyApplied] = useState(false);
  const [applying, setApplying] = useState(false);
  const [applyError, setApplyError] = useState(null);

  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError(null);
      try {
        const [jobData, myApplications] = await Promise.all([
          getJob(id),
          user?.role === "jobseeker"
            ? getApplicationsByUser(user.id).catch(() => [])
            : Promise.resolve([]),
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
  }, [id, user?.id, user?.role]);

  async function handleApply() {
    if (!user) {
      setApplyError("Sign in first before applying.");
      return;
    }

    setApplying(true);
    setApplyError(null);
    try {
      await applyToJob({ user_id: user.id, job_id: Number(id) });
      setAlreadyApplied(true);
    } catch (err) {
      setApplyError(err.message);
    } finally {
      setApplying(false);
    }
  }

  async function handleDelete() {
    if (!window.confirm("Delete this job posting? This can't be undone.")) return;

    setDeleting(true);
    setDeleteError(null);
    try {
      await deleteJob(id);
      navigate("/");
    } catch (err) {
      setDeleteError(err.message);
      setDeleting(false);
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
  const isOwner = user?.role === "company" && user.company_id === job.company_id;
  const isJobseeker = user?.role === "jobseeker";

  const showSkillMatch = isJobseeker && job.skills;
  const { matched, unmatched } = showSkillMatch
    ? matchSkills(job.skills, user.skills)
    : { matched: [], unmatched: [] };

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

        {job.skills && (
          <div className="job-skills-block">
            <h4>Skills required</h4>
            <div className="skill-pills">
              {showSkillMatch ? (
                <>
                  {matched.map((skill) => (
                    <span key={skill} className="skill-pill matched">
                      ✓ {skill}
                    </span>
                  ))}
                  {unmatched.map((skill) => (
                    <span key={skill} className="skill-pill">
                      {skill}
                    </span>
                  ))}
                </>
              ) : (
                job.skills
                  .split(",")
                  .map((s) => s.trim())
                  .filter(Boolean)
                  .map((skill) => (
                    <span key={skill} className="skill-pill">
                      {skill}
                    </span>
                  ))
              )}
            </div>
            {showSkillMatch && matched.length > 0 && (
              <p className="skill-match-summary matched" style={{ marginTop: 8 }}>
                ✓ You match {matched.length} of {matched.length + unmatched.length}{" "}
                required skills
              </p>
            )}
          </div>
        )}

        <p className="description">{job.description}</p>

        {isJobseeker &&
          (alreadyApplied ? (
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
          ))}

        {!user && (
          <div className="state-message" style={{ padding: "12px 0 0" }}>
            Sign in as a job seeker to apply.
          </div>
        )}

        {user && !isJobseeker && !isOwner && (
          <div className="state-message" style={{ padding: "12px 0 0" }}>
            {user.role === "company"
              ? "Company accounts can't apply to jobs."
              : "Your session looks out of date — log out and log back in to continue."}
          </div>
        )}

        {isOwner && (
          <div style={{ marginTop: 16 }}>
            <button
              className="btn btn-danger"
              onClick={handleDelete}
              disabled={deleting}
            >
              {deleting ? "Deleting..." : "Delete this job posting"}
            </button>
            {deleteError && (
              <div className="state-message error" style={{ padding: "12px 0 0" }}>
                {deleteError}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}