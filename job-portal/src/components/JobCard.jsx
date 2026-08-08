import { Link } from "react-router-dom";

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

  return (
    <Link to={`/jobs/${job.id}`} className="card clickable">
      <h3 className="job-card-title">{job.title}</h3>
      <p className="job-card-company">{job.company_name}</p>
      <div className="job-card-meta">
        {job.location && <span className="pill">{job.location}</span>}
        {type && <span className="pill type">{type}</span>}
        {salary && <span className="pill">{salary}</span>}
      </div>
    </Link>
  );
}
