import { Link } from "react-router-dom";
import { matchSkills } from "../skillMatch";
import { getCurrentUser } from "../currentUser";

function formatSalary(salary) {
  if (salary === null || salary === undefined || salary === "") return null;
  const num = Number(salary);
  if (Number.isNaN(num)) return salary;
  return `₹${num.toLocaleString("en-IN")}`;
}

function formatType(type) {
  if (!type) return null;
  const map = {
    fulltime: "Full-time",
    parttime: "Part-time",
    internship: "Internship",
  };
  return map[type] || type;
}

export default function JobCard({ job }) {
  const salary = formatSalary(job.salary);
  const type = formatType(job.type);
  const user = getCurrentUser();

  const showSkillMatch = user?.role === "jobseeker" && job.skills;
  const { matched, unmatched } = showSkillMatch
    ? matchSkills(job.skills, user.skills)
    : { matched: [], unmatched: [] };

  return (
    <Link to={`/jobs/${job.id}`} className="card clickable">
      <h3 className="job-card-title">{job.title}</h3>
      <p className="job-card-company">{job.company_name}</p>
      <div className="job-card-meta">
        {job.location && <span className="pill">{job.location}</span>}
        {type && <span className="pill type">{type}</span>}
        {salary && <span className="pill">{salary}</span>}
      </div>

      {showSkillMatch && (matched.length > 0 || unmatched.length > 0) && (
        <div className="skill-match-row">
          {matched.length > 0 && (
            <span className="skill-match-summary matched">
              ✓ {matched.length} skill{matched.length > 1 ? "s" : ""} matched
            </span>
          )}
          <div className="skill-pills">
            {matched.map((skill) => (
              <span key={skill} className="skill-pill matched">
                {skill}
              </span>
            ))}
            {unmatched.map((skill) => (
              <span key={skill} className="skill-pill">
                {skill}
              </span>
            ))}
          </div>
        </div>
      )}
    </Link>
  );
}