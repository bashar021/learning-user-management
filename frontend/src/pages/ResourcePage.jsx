import { useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import { resourceByKey } from '../config/resources';
import { resourceApi } from '../api';

function emptyForm(fields) {
  const obj = {};
  for (const f of fields) obj[f.name] = '';
  return obj;
}

function formatCell(row, col) {
  const value = row[col.key];
  if (value === null || value === undefined || value === '') return '—';
  if (col.type === 'date') return new Date(value).toLocaleString();
  return String(value);
}

export default function ResourcePage() {
  const { resourceKey } = useParams();
  const config = resourceByKey[resourceKey];

  const api = useMemo(
    () => (config ? resourceApi(config.endpoint) : null),
    [config],
  );

  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [form, setForm] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function load() {
    if (!api) return;
    setLoading(true);
    setError('');
    try {
      setRows(await api.list());
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  // Reset + reload whenever the active resource changes.
  useEffect(() => {
    if (config) {
      setForm(emptyForm(config.fields));
      load();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resourceKey]);

  if (!config) {
    return <div className="page"><h1>Unknown resource</h1></div>;
  }

  async function handleCreate(e) {
    e.preventDefault();
    setFormError('');
    setSubmitting(true);
    try {
      const body = {};
      for (const f of config.fields) {
        const v = typeof form[f.name] === 'string' ? form[f.name].trim() : form[f.name];
        if (v !== '' && v !== undefined) body[f.name] = v;
      }
      await api.create(body);
      setForm(emptyForm(config.fields));
      await load();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(id) {
    if (!confirm(`Delete this ${config.singular}?`)) return;
    try {
      await api.remove(id);
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="page">
      <header className="page-header">
        <div>
          <h1>
            <span className="page-icon">{config.icon}</span> {config.title}
          </h1>
          <p className="muted">{rows.length} total</p>
        </div>
        <button className="ghost" onClick={load} disabled={loading}>
          Refresh
        </button>
      </header>

      <section className="card">
        <h2>Create {config.singular}</h2>
        <form className="resource-form" onSubmit={handleCreate}>
          {config.fields.map((f) => (
            <div className="field" key={f.name}>
              <label>
                {f.label}
                {f.required && <span className="req">*</span>}
              </label>
              {f.type === 'select' ? (
                <select
                  value={form[f.name] ?? ''}
                  onChange={(e) =>
                    setForm({ ...form, [f.name]: e.target.value })
                  }
                >
                  <option value="">(default)</option>
                  {f.options.map((o) => (
                    <option key={o} value={o}>
                      {o}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  type={f.type === 'email' ? 'email' : 'text'}
                  value={form[f.name] ?? ''}
                  required={f.required}
                  placeholder={f.label}
                  onChange={(e) =>
                    setForm({ ...form, [f.name]: e.target.value })
                  }
                />
              )}
            </div>
          ))}
          <button type="submit" disabled={submitting}>
            {submitting ? 'Creating…' : `Create ${config.singular}`}
          </button>
        </form>
        {formError && <p className="error">{formError}</p>}
      </section>

      <section className="card">
        {loading && <p className="muted">Loading…</p>}
        {error && <p className="error">{error}</p>}
        {!loading && !error && rows.length === 0 && (
          <p className="muted">No {config.title.toLowerCase()} yet.</p>
        )}
        {!loading && !error && rows.length > 0 && (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  {config.columns.map((c) => (
                    <th key={c.key}>{c.label}</th>
                  ))}
                  <th aria-label="actions" />
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.id}>
                    {config.columns.map((c) => (
                      <td key={c.key}>{formatCell(row, c)}</td>
                    ))}
                    <td className="row-actions">
                      <button
                        className="danger"
                        onClick={() => handleDelete(row.id)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
