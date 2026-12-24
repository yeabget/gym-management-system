const API_BASE_URL = (
  import.meta.env.VITE_API_URL || 'http://localhost:5000/api'
).replace(/\/+$/, '');

async function request(path, options = {}) {
  const isFormData = options.body instanceof FormData;
  const headers = { ...options.headers };
  if (options.body !== undefined && !isFormData) {
    headers['Content-Type'] = 'application/json';
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    credentials: 'include',
    headers,
    body: options.body === undefined
      ? undefined
      : isFormData ? options.body : JSON.stringify(options.body)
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
  getTrainers: () => request('/trainers'),
  getSchedule: (branch) => request(`/schedules/${encodeURIComponent(branch)}`),
  getGallery: () => request('/gallery'),
  createRegistration: (registration) =>
    request('/registrations', { method: 'POST', body: registration }),
  verifyRegistrationPayment: (reference) => request(`/registrations/verify?tx_ref=${encodeURIComponent(reference)}`),
  validateDiscount: (selection) =>
    request('/registrations/discount/validate', { method: 'POST', body: selection }),
  createInquiry: (inquiry) =>
    request('/inquiries', { method: 'POST', body: inquiry })
};

export const dashboardApi = {
  adminLogin: (credentials) =>
    request('/auth/admin/login', { method: 'POST', body: credentials }),
  memberLogin: (credentials) =>
    request('/auth/member/login', { method: 'POST', body: credentials }),
  changeMemberPassword: (passwords) =>
    request('/auth/member/password', { method: 'PATCH', body: passwords }),
  registerMember: (details) =>
    request('/auth/member/register', { method: 'POST', body: details }),
  currentUser: () => request('/auth/me'),
  logout: () => request('/auth/logout', { method: 'POST' }),
  memberProfile: () => request('/member/me'),
  memberAttendanceToken: () => request('/member/attendance-token'),
  memberAttendanceHistory: () => request('/member/attendance-history'),
  updateMemberProfile: (updates) =>
    request('/member/me', { method: 'PATCH', body: updates }),
  memberRegistrations: () => request('/member/registrations'),
  memberBilling: () => request('/member/billing'),
  createMemberPaymentCheckout: (payment) =>
    request('/member/payments/checkout', { method: 'POST', body: payment }),
  memberFitness: () => request('/member/fitness'),
  memberTrainer: () => request('/member/trainer'),
  requestTrainingSession: (session) =>
    request('/member/training-sessions', { method: 'POST', body: session }),
  createFitnessProgress: (progress) =>
    request('/member/fitness/progress', { method: 'POST', body: progress }),
  createFitnessGoal: (goal) =>
    request('/member/fitness/goals', { method: 'POST', body: goal }),
  updateFitnessGoal: (id, updates) =>
    request(`/member/fitness/goals/${encodeURIComponent(id)}`, { method: 'PATCH', body: updates }),
  requestMembershipChange: (requestDetails) =>
    request('/member/membership-requests', { method: 'POST', body: requestDetails }),
  memberClasses: () => request('/member/classes'),
  bookClass: (booking) =>
    request('/member/class-bookings', { method: 'POST', body: booking }),
  cancelClassBooking: (id) =>
    request(`/member/class-bookings/${encodeURIComponent(id)}/cancel`, { method: 'PATCH', body: {} }),
  overview: () => request('/admin/overview'),
  financials: () => request('/admin/financials'),
  recordRefund: (refund) => request('/admin/refunds', { method: 'POST', body: refund }),
  createExpense: (expense) => request('/admin/expenses', { method: 'POST', body: expense }),
  createDiscount: (discount) => request('/admin/discounts', { method: 'POST', body: discount }),
  updateDiscount: (id, updates) =>
    request(`/admin/discounts/${encodeURIComponent(id)}`, { method: 'PATCH', body: updates }),
  downloadExpenseReceipt: async (id) => {
    const response = await fetch(
      `${API_BASE_URL}/admin/expenses/${encodeURIComponent(id)}/receipt`,
      { credentials: 'include' }
    );
    if (!response.ok) {
      const result = await response.json().catch(() => null);
      throw new Error(result?.message || `API request failed with status ${response.status}`);
    }
    return response.blob();
  },
  registrations: () => request('/admin/registrations'),
  membershipRequests: () => request('/admin/membership-requests'),
  updateMembershipRequest: (registrationId, requestId, updates) =>
    request(`/admin/membership-requests/${encodeURIComponent(registrationId)}/${encodeURIComponent(requestId)}`, {
      method: 'PATCH',
      body: updates
    }),
  updateRegistration: (id, updates) =>
    request(`/admin/registrations/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: updates
    }),
  members: () => request('/admin/members'),
  updateMember: (id, updates) =>
    request(`/admin/members/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: updates
    }),
  createFitnessAssessment: (memberId, assessment) =>
    request(`/admin/members/${encodeURIComponent(memberId)}/fitness-assessments`, {
      method: 'POST',
      body: assessment
    }),
  assignMemberTrainer: (memberId, trainerId) =>
    request(`/admin/members/${encodeURIComponent(memberId)}/trainer`, {
      method: 'PATCH',
      body: { trainerId }
    }),
  trainers: () => request('/admin/trainers'),
  createTrainer: (trainer) =>
    request('/admin/trainers', { method: 'POST', body: trainer }),
  updateTrainer: (id, trainer) =>
    request(`/admin/trainers/${encodeURIComponent(id)}`, { method: 'PATCH', body: trainer }),
  trainingSessions: () => request('/admin/training-sessions'),
  createTrainingSession: (session) =>
    request('/admin/training-sessions', { method: 'POST', body: session }),
  updateTrainingSession: (id, updates) =>
    request(`/admin/training-sessions/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: updates
    }),
  trainerReports: (period) =>
    request(`/admin/trainer-reports${period ? `?period=${encodeURIComponent(period)}` : ''}`),
  createTrainerPayout: (payout) =>
    request('/admin/trainer-payouts', { method: 'POST', body: payout }),
  classes: () => request('/admin/classes'),
  createClass: (fitnessClass) =>
    request('/admin/classes', { method: 'POST', body: fitnessClass }),
  updateClass: (id, fitnessClass) =>
    request(`/admin/classes/${encodeURIComponent(id)}`, { method: 'PATCH', body: fitnessClass }),
  classBookings: (date) =>
    request(`/admin/class-bookings?date=${encodeURIComponent(date)}`),
  updateClassBooking: (id, updates) =>
    request(`/admin/class-bookings/${encodeURIComponent(id)}`, { method: 'PATCH', body: updates }),
  trainerAttendanceToken: (id) =>
    request(`/admin/trainers/${encodeURIComponent(id)}/attendance-token`),
  attendanceHistory: (date) =>
    request(`/admin/attendance?date=${encodeURIComponent(date)}`),
  attendanceReport: (date) =>
    request(`/admin/attendance/report?date=${encodeURIComponent(date)}`),
  checkInAttendance: (checkIn) =>
    request('/admin/attendance/check-in', { method: 'POST', body: checkIn }),
  scanAttendanceQr: (scan) =>
    request('/admin/attendance/scan', { method: 'POST', body: scan }),
  checkOutAttendance: (id) =>
    request(`/admin/attendance/${encodeURIComponent(id)}/check-out`, { method: 'PATCH', body: {} }),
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
