const API_BASE = '/api/railway';

async function request(url, options = {}) {
  const res = await fetch(`${API_BASE}${url}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (!res.ok) throw new Error(`Railway API error: ${res.status}`);
  return res.json();
}

export const railwayApi = {
  // Status
  getStatus: () => request('/status'),

  // Platform operations
  addPlatform: (name) => request('/addPlatform', {
    method: 'POST', body: JSON.stringify({ name }),
  }),
  removePlatform: (id) => request(`/removePlatform/${id}`, { method: 'DELETE' }),

  // Train operations
  addTrain: (name, priority, arrivalSlot, departureSlot) => request('/addTrain', {
    method: 'POST',
    body: JSON.stringify({ name, priority, arrivalSlot: parseInt(arrivalSlot), departureSlot: parseInt(departureSlot) }),
  }),
  removeTrain: (id) => request(`/removeTrain/${id}`, { method: 'DELETE' }),

  // Simulation
  allocate: () => request('/allocate', { method: 'POST' }),
  advanceTime: () => request('/advanceTime', { method: 'POST' }),
  reset: () => request('/reset', { method: 'POST' }),
};
