const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {})
    },
    ...options
  });

  const payload = await response.json().catch(() => null);
  if (!response.ok) {
    const message = payload?.error?.message || `Request failed with HTTP ${response.status}`;
    const err = new Error(message);
    err.status = response.status;
    err.details = payload?.error?.details || null;
    throw err;
  }
  return payload;
}

export const nakshaApi = {
  health: () => request('/health'),

  saveRequirements: (body) =>
    request('/requirements', {
      method: 'POST',
      body: JSON.stringify(body)
    }),

  getRequirements: (projectId) => request(`/requirements/${projectId}`),

  updateRequirements: (projectId, body) =>
    request(`/requirements/${projectId}`, {
      method: 'PUT',
      body: JSON.stringify(body)
    }),

  generatePlans: (projectId, count = 10) =>
    request(`/plans/projects/${projectId}/generate`, {
      method: 'POST',
      body: JSON.stringify({ count })
    }),

  listPlans: (projectId, page = 1, limit = 20) =>
    request(`/plans/projects/${projectId}?page=${page}&limit=${limit}`),

  getPlan: (planId) => request(`/plans/${planId}`),

  validatePlan: (planId) =>
    request(`/plans/${planId}/validate`, {
      method: 'POST'
    }),

  sendAgentMessage: ({ planId, message, floorPlanContext }) =>
    request('/agent/message', {
      method: 'POST',
      body: JSON.stringify({ planId, message, floorPlanContext })
    }),

  previewModification: (planId, action) =>
    request(`/agent/plans/${planId}/preview`, {
      method: 'POST',
      body: JSON.stringify({ action })
    }),

  applyModification: (planId, action, confirmed = true) =>
    request(`/agent/plans/${planId}/modify`, {
      method: 'POST',
      body: JSON.stringify({ action, confirmed })
    }),

  listRevisions: (planId, page = 1, limit = 20) =>
    request(`/plans/${planId}/revisions?page=${page}&limit=${limit}`),

  getRevision: (planId, revisionId) =>
    request(`/plans/${planId}/revisions/${revisionId}`),

  submitFeedback: (body) =>
    request('/feedback', {
      method: 'POST',
      body: JSON.stringify(body)
    }),

  getFeedback: (planId, page = 1, limit = 20) =>
    request(`/feedback/${planId}?page=${page}&limit=${limit}`),

  // MongoDB-ready JSON store (database/nakshas.json)
  listJsonNakshas: (marla) =>
    request(`/nakshas${marla ? `?marla=${encodeURIComponent(marla)}` : ''}`),

  getJsonNaksha: (id) => request(`/nakshas/${id}`),

  saveJsonNaksha: (body) =>
    request('/nakshas', {
      method: 'POST',
      body: JSON.stringify(body)
    })
};
