// Base URL comes from frontend/.env (VITE_API_URL), falling back to localhost:3000.
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

export async function apiRequest(path, options = {}) {
  const res = await fetch(`${API_URL}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });

  const data = await res.json().catch(() => null);

  if (!res.ok) {
    const message = data?.message
      ? Array.isArray(data.message)
        ? data.message.join(', ')
        : data.message
      : `Request failed (${res.status})`;
    throw new Error(message);
  }

  return data;
}

// Factory for a resource's CRUD calls, given its endpoint (e.g. "/users").
export function resourceApi(endpoint) {
  return {
    list: () => apiRequest(endpoint),
    create: (body) =>
      apiRequest(endpoint, { method: 'POST', body: JSON.stringify(body) }),
    remove: (id) => apiRequest(`${endpoint}/${id}`, { method: 'DELETE' }),
  };
}
