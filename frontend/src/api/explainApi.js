const API_BASE = '/api/explain';

async function request(url, body) {
  const res = await fetch(`${API_BASE}${url}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`Explain API error: ${res.status}`);
  return res.json();
}

export const explainApi = {
  explainISP: (context) => request('/isp', context),
  explainRailway: (context) => request('/railway', context),
};
