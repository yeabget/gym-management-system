const API_BASE_URL = (
  import.meta.env.VITE_API_URL || 'http://localhost:5000/api'
).replace(/\/+$/, '');

async function request(path, options = {}) {
  const headers = { ...options.headers };
  if (options.body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
    body: options.body === undefined ? undefined : JSON.stringify(options.body)
  });
  const contentType = response.headers.get('content-type') || '';
  const result = contentType.includes('application/json')
    ? await response.json()
    : null;

  if (!response.ok) {
    throw new Error(
      typeof result?.message === 'string'
        ? result.message
        : `API request failed with status ${response.status}`
    );
  }

  if (result === null) {
    throw new Error('The API returned an invalid response.');
  }

  return result;
}

export const api = {
  getPlans: () => request('/plans'),
  getDayPasses: () => request('/day-passes'),
  getSchedule: (branch) => request(`/schedules/${encodeURIComponent(branch)}`),
  getGallery: () => request('/gallery'),
  createRegistration: (registration) =>
    request('/registrations', { method: 'POST', body: registration }),
  createInquiry: (inquiry) =>
    request('/inquiries', { method: 'POST', body: inquiry })
};
