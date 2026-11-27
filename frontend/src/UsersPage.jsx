import { useEffect, useState } from 'react';
import { listUsers, createUser, deleteUser } from './api';
import './UsersPage.css';

export default function UsersPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  async function loadUsers() {
    setLoading(true);
    setError('');
    try {
      const data = await listUsers();
      setUsers(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadUsers();
  }, []);

  async function handleCreate(e) {
    e.preventDefault();
    setFormError('');
    setSubmitting(true);
    try {
      await createUser({ email: email.trim(), name: name.trim() });
      setEmail('');
      setName('');
      await loadUsers();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(id) {
    if (!confirm('Delete this user?')) return;
    try {
      await deleteUser(id);
      await loadUsers();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="users-page">
      <header className="users-header">
        <h1>Users</h1>
        <p>{users.length} total</p>
      </header>

      <section className="card">
        <h2>Create user</h2>
        <form className="user-form" onSubmit={handleCreate}>
          <input
            type="email"
            placeholder="email@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <input
            type="text"
            placeholder="Name (optional)"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <button type="submit" disabled={submitting}>
            {submitting ? 'Creating…' : 'Create'}
          </button>
        </form>
        {formError && <p className="error">{formError}</p>}
      </section>

      <section className="card">
        <div className="table-head">
          <h2>All users</h2>
          <button className="ghost" onClick={loadUsers} disabled={loading}>
            Refresh
          </button>
        </div>

        {loading && <p className="muted">Loading…</p>}
        {error && <p className="error">{error}</p>}

        {!loading && !error && users.length === 0 && (
          <p className="muted">No users yet. Create one above.</p>
        )}

        {!loading && !error && users.length > 0 && (
          <table className="users-table">
            <thead>
              <tr>
                <th>Email</th>
                <th>Name</th>
                <th>Created</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id}>
                  <td>{u.email}</td>
                  <td>{u.name || <span className="muted">—</span>}</td>
                  <td>{new Date(u.createdAt).toLocaleString()}</td>
                  <td>
                    <button className="danger" onClick={() => handleDelete(u.id)}>
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </div>
  );
}
