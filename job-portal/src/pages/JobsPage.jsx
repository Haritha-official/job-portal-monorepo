import { useEffect, useMemo, useState } from "react";
import { getJobs } from "../api";
import JobCard from "../components/JobCard.jsx";

export default function JobsPage() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [search, setSearch] = useState("");
  const [location, setLocation] = useState("");
  const [type, setType] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError(null);
      try {
        const data = await getJobs();
        if (!cancelled) setJobs(Array.isArray(data) ? data : []);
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
  }, []);

  const locations = useMemo(
    () =>
      [...new Set(jobs.map((j) => j.location).filter(Boolean))].sort(),
    [jobs]
  );

  const types = useMemo(
    () => [...new Set(jobs.map((j) => j.type).filter(Boolean))].sort(),
    [jobs]
  );

  const filteredJobs = useMemo(() => {
    return jobs.filter((job) => {
      const matchesSearch = job.title
        ?.toLowerCase()
        .includes(search.trim().toLowerCase());
      const matchesLocation = !location || job.location === location;
      const matchesType = !type || job.type === type;
      return matchesSearch && matchesLocation && matchesType;
    });
  }, [jobs, search, location, type]);

  return (
    <div>
      <div className="page-header">
        <h1>Find your next role</h1>
        <p>Browse open positions from every company on JobPortal.</p>
      </div>

      <div className="filters">
        <input
          type="text"
          placeholder="Search jobs by title..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          aria-label="Search jobs by title"
        />
        <select
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          aria-label="Filter by location"
        >
          <option value="">All locations</option>
          {locations.map((loc) => (
            <option key={loc} value={loc}>
              {loc}
            </option>
          ))}
        </select>
        <select
          value={type}
          onChange={(e) => setType(e.target.value)}
          aria-label="Filter by type"
        >
          <option value="">All types</option>
          {types.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
      </div>

      {loading && (
        <div className="state-message">
          <div className="spinner" />
          Loading jobs...
        </div>
      )}

      {!loading && error && (
        <div className="state-message error">
          Couldn't load jobs: {error}
        </div>
      )}

      {!loading && !error && filteredJobs.length === 0 && (
        <div className="state-message">No jobs found.</div>
      )}

      {!loading && !error && filteredJobs.length > 0 && (
        <div className="job-grid">
          {filteredJobs.map((job) => (
            <JobCard key={job.id} job={job} />
          ))}
        </div>
      )}
    </div>
  );
}
