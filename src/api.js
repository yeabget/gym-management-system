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
    credentials: 'include',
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
  verifyRegistrationPayment: (reference) => request(`/registrations/verify?tx_ref=${encodeURIComponent(reference)}`),
  createInquiry: (inquiry) =>
    request('/inquiries', { method: 'POST', body: inquiry })
};

export const dashboardApi = {
  adminLogin: (credentials) =>
    request('/auth/admin/login', { method: 'POST', body: credentials }),
  memberLogin: (credentials) =>
    request('/auth/member/login', { method: 'POST', body: credentials }),
  registerMember: (details) =>
    request('/auth/member/register', { method: 'POST', body: details }),
  currentUser: () => request('/auth/me'),
  logout: () => request('/auth/logout', { method: 'POST' }),
  memberProfile: () => request('/member/me'),
  updateMemberProfile: (updates) =>
    request('/member/me', { method: 'PATCH', body: updates }),
  memberRegistrations: () => request('/member/registrations'),
  overview: () => request('/admin/overview'),
  registrations: () => request('/admin/registrations'),
  updateRegistration: (id, updates) =>
    request(`/admin/registrations/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: updates
    }),
  members: () => request('/admin/members'),
  inquiries: () => request('/admin/inquiries'),
  updateInquiry: (id, updates) =>
    request(`/admin/inquiries/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: updates
    }),
  plans: () => request('/admin/plans'),
  createPlan: (plan) => request('/admin/plans', { method: 'POST', body: plan }),
  updatePlan: (id, plan) =>
    request(`/admin/plans/${encodeURIComponent(id)}`, { method: 'PUT', body: plan }),
  deletePlan: (id) =>
    request(`/admin/plans/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  dayPasses: () => request('/admin/day-passes'),
  createDayPass: (pass) =>
    request('/admin/day-passes', { method: 'POST', body: pass }),
  updateDayPass: (id, pass) =>
    request(`/admin/day-passes/${encodeURIComponent(id)}`, { method: 'PUT', body: pass }),
  deleteDayPass: (id) =>
    request(`/admin/day-passes/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  schedules: () => request('/admin/schedules'),
  updateSchedule: (branch, schedule) =>
    request(`/admin/schedules/${encodeURIComponent(branch)}`, {
      method: 'PUT',
      body: schedule
    })
};
