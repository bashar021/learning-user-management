import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { resources } from '../config/resources';
import { resourceApi } from '../api';

export default function Dashboard() {
  const [counts, setCounts] = useState({});
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    async function loadCounts() {
      try {
        const entries = await Promise.all(
          resources.map(async (r) => {
            try {
              const rows = await resourceApi(r.endpoint).list();
              return [r.key, Array.isArray(rows) ? rows.length : 0];
            } catch {
              return [r.key, null];
            }
          }),
        );
        if (!cancelled) setCounts(Object.fromEntries(entries));
      } catch (err) {
        if (!cancelled) setError(err.message);
      }
    }
    loadCounts();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="page">
      <header className="page-header">
        <div>
          <h1>Dashboard</h1>
          <p className="muted">Overview of the user-management system</p>
        </div>
      </header>

      {error && <p className="error">{error}</p>}

      <div className="stat-grid">
        {resources.map((r) => (
          <Link key={r.key} to={`/resources/${r.key}`} className="stat-card">
            <span className="stat-icon">{r.icon}</span>
            <span className="stat-value">
              {counts[r.key] === null ? '—' : counts[r.key] ?? '…'}
            </span>
            <span className="stat-label">{r.title}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
