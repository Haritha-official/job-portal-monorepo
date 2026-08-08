import { useEffect, useState } from "react";
import { getCompanies } from "../api";

export default function CompaniesPage() {
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError(null);
      try {
        const data = await getCompanies();
        if (!cancelled) setCompanies(Array.isArray(data) ? data : []);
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

  return (
    <div>
      <div className="page-header">
        <h1>Companies</h1>
        <p>Every company hiring through JobPortal.</p>
      </div>

      {loading && (
        <div className="state-message">
          <div className="spinner" />
          Loading companies...
        </div>
      )}

      {!loading && error && (
        <div className="state-message error">
          Couldn't load companies: {error}
        </div>
      )}

      {!loading && !error && companies.length === 0 && (
        <div className="state-message">No companies found.</div>
      )}

      {!loading && !error && companies.length > 0 && (
        <div className="company-grid">
          {companies.map((company) => (
            <div key={company.id} className="card company-card">
              <h3>{company.name}</h3>
              {company.location && (
                <p className="company-location">{company.location}</p>
              )}
              {company.description && (
                <p className="description">{company.description}</p>
              )}
              {company.website && (
                <a
                  className="website"
                  href={company.website}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Visit website ↗
                </a>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
