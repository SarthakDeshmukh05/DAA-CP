const API_BASE = '/api';

async function request(url, options = {}) {
  const res = await fetch(`${API_BASE}${url}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (!res.ok) {
    throw new Error(`API error: ${res.status} ${res.statusText}`);
  }
  return res.json();
}

export const networkApi = {
  // Graph state
  getGraph: () => request('/graph'),

  // Node operations
  addNode: (label) => request('/addNode', {
    method: 'POST',
    body: JSON.stringify({ label }),
  }),
  removeNode: (id) => request(`/removeNode/${id}`, { method: 'DELETE' }),

  // Edge operations
  addEdge: (source, target, capacity) => request('/addEdge', {
    method: 'POST',
    body: JSON.stringify({ source, target, capacity: parseInt(capacity) }),
  }),
  removeEdge: (id) => request(`/removeEdge/${id}`, { method: 'DELETE' }),

  // Algorithms
  shortestPath: (source, target) => request('/shortestpath', {
    method: 'POST',
    body: JSON.stringify({ source, target }),
  }),
  maxFlow: (source, target) => request('/maxflow', {
    method: 'POST',
    body: JSON.stringify({ source, target }),
  }),
  simulate: (source, target) => request('/simulate', {
    method: 'POST',
    body: JSON.stringify({ source, target }),
  }),

  // Utility
  clearFlows: () => request('/clearflows', { method: 'POST' }),
};
