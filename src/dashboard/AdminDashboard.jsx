import React, { useCallback, useEffect, useState } from 'react';
import { dashboardApi } from '../api';
import sweatboxLogo from '../assets/logo.jfif';
import AttendanceManagement from './AttendanceManagement';
import ClassManagement from './ClassManagement';
import TrainerManagement from './TrainerManagement';
import './dashboard.css';

const navigation = [
  { id: 'overview', label: 'Overview', icon: '▦' },
  { id: 'registrations', label: 'Registrations', icon: '▤' },
  { id: 'members', label: 'Members', icon: '♙' },
  { id: 'finance', label: 'Finance', icon: 'ETB' },
  { id: 'pricing', label: 'Pricing', icon: '◈' },
  { id: 'schedules', label: 'Schedules', icon: '◷' },
  { id: 'trainers', label: 'Trainers', icon: '♟' },
  { id: 'attendance', label: 'Attendance', icon: '◉' },
  { id: 'classes', label: 'Classes', icon: '▣' },
  { id: 'inquiries', label: 'Inquiries', icon: '✉' }
];

const emptyData = {
  overview: null,
  registrations: [],
  membershipRequests: [],
  members: [],
  inquiries: [],
  plans: [],
  dayPasses: [],
  schedules: [],
  trainers: [],
  trainingSessions: [],
  trainerReports: null,
  classes: [],
  financials: { payments: [], expenses: [], discounts: [], reports: {} }
};

const formatDate = (date) =>
  date ? new Date(date).toLocaleDateString() : '—';

function AdminLogin({ onLogin, error, busy }) {
  const [form, setForm] = useState({ email: '', password: '' });

  const submit = (event) => {
    event.preventDefault();
    onLogin(form);
  };

  return (
    <div className="dashboard-auth">
      <a className="dashboard-brand" href="/">SWEAT<span>BOX</span></a>
      <div className="dashboard-auth-card">
        <p className="dashboard-eyebrow">STAFF ACCESS</p>
        <h1>Admin sign in</h1>
        <p className="dashboard-muted">Manage gym registrations, memberships, and operations.</p>
        <form className="dashboard-form" onSubmit={submit}>
          <label>
            Admin email
            <input
              type="email"
              autoComplete="username"
              value={form.email}
              onChange={(event) => setForm({ ...form, email: event.target.value })}
              required
            />
          </label>
          <label>
            Password
            <input
              type="password"
              autoComplete="current-password"
              value={form.password}
              onChange={(event) => setForm({ ...form, password: event.target.value })}
              required
            />
          </label>
          {error && <p className="dashboard-alert error" role="alert">{error}</p>}
          <button className="dashboard-button primary full" disabled={busy}>
            {busy ? 'Signing in…' : 'Sign in'}
          </button>
        </form>
        <a className="dashboard-text-link" href="/">Back to SweatBox website</a>
      </div>
    </div>
  );
}

function Overview({ overview, registrations, inquiries, selectTab }) {
  const cards = [
    { label: 'Total registered members', value: overview?.totalRegisteredMembers ?? overview?.members ?? 0, icon: '♙' },
    { label: 'Active members', value: overview?.activeMembers ?? 0, icon: '✓' },
    { label: 'Inactive members', value: overview?.inactiveMembers ?? 0, icon: '◌' },
    { label: 'New members', value: overview?.newMembers ?? 0, icon: '＋' },
    { label: "Today's attendance", value: overview?.todaysAttendance ?? 0, icon: '◷' },
    { label: 'Expired memberships', value: overview?.expiredMemberships ?? 0, icon: '!' },
    { label: 'Monthly revenue', value: `${(overview?.monthlyRevenue ?? 0).toLocaleString()} ETB`, icon: 'ETB' },
    { label: 'Pending payments', value: overview?.pendingPayments ?? overview?.pendingRegistrations ?? 0, icon: '◷' }
  ];

  const membershipStats = overview?.membershipStatistics ?? overview?.membershipStats ?? [];
  const highestMembershipCount = Math.max(1, ...membershipStats.map((item) => item.count));
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const expiryAlerts = registrations
    .filter((registration) => {
      if (registration.registrationType === 'DAY_PASS') return false;
      if (registration.membershipStatus === 'EXPIRED') return true;
      if (registration.membershipStatus !== 'ACTIVE' || !registration.endDate) return false;
      const endDate = new Date(registration.endDate);
      const daysLeft = Math.round((
        Date.UTC(endDate.getFullYear(), endDate.getMonth(), endDate.getDate())
        - Date.UTC(today.getFullYear(), today.getMonth(), today.getDate())
      ) / 86400000);
      return daysLeft >= 0 && daysLeft <= 30;
    })
    .sort((first, second) => new Date(first.endDate) - new Date(second.endDate))
    .slice(0, 5);

  return (
    <>
      <div className="dashboard-page-heading">
        <div>
          <p className="dashboard-eyebrow">YOUR GYM AT A GLANCE</p>
          <h1>Overview</h1>
        </div>
        <p className="dashboard-muted">Live totals from your SweatBox database</p>
      </div>
      <div className="dashboard-stat-grid">
        {cards.map((card) => (
          <article className="dashboard-stat-card" key={card.label}>
            <span className="dashboard-stat-icon">{card.icon}</span>
            <p>{card.label}</p>
            <strong>{card.value}</strong>
          </article>
        ))}
      </div>
      {membershipStats.length > 0 && (
        <section className="dashboard-panel dashboard-membership-stats">
          <div className="dashboard-panel-heading">
            <div><p className="dashboard-eyebrow">MEMBERSHIP ANALYTICS</p><h2>Membership statistics</h2></div>
          </div>
          <div className="dashboard-membership-chart" role="img" aria-label="Confirmed memberships by plan">
            {membershipStats.map((item) => (
              <div className="dashboard-membership-bar" key={item.name}>
                <div className="dashboard-membership-bar-label">
                  <span>{item.name}</span>
                  <strong>{item.count}</strong>
                </div>
                <div className="dashboard-membership-track">
                  <span style={{ width: `${(item.count / highestMembershipCount) * 100}%` }} />
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
      <section className="dashboard-panel dashboard-expiry-alerts">
        <div className="dashboard-panel-heading">
          <div><p className="dashboard-eyebrow">MEMBERSHIP ALERTS</p><h2>Expired &amp; expiring soon</h2></div>
          <button className="dashboard-text-button" onClick={() => selectTab('registrations')}>Manage memberships</button>
        </div>
        {expiryAlerts.length ? (
          <div className="dashboard-list">
            {expiryAlerts.map((registration) => (
              <div className="dashboard-list-row" key={registration._id}>
                <div>
                  <strong>{registration.fullName} · {registration.planName}</strong>
                  <span>Ends {formatDate(registration.endDate)} · {registration.duration}</span>
                </div>
                <span className={`dashboard-badge ${(registration.membershipStatus || '').toLowerCase()}`}>
                  {registration.membershipStatus}
                </span>
              </div>
            ))}
          </div>
        ) : <p className="dashboard-empty">No memberships have expired or will expire in the next 30 days.</p>}
      </section>
      <div className="dashboard-overview-grid">
        <section className="dashboard-panel">
          <div className="dashboard-panel-heading">
            <div><p className="dashboard-eyebrow">LATEST ACTIVITY</p><h2>Recent registrations</h2></div>
            <button className="dashboard-text-button" onClick={() => selectTab('registrations')}>View all</button>
          </div>
          {registrations.slice(0, 5).length ? (
            <div className="dashboard-list">
              {registrations.slice(0, 5).map((registration) => (
                <div className="dashboard-list-row" key={registration._id}>
                  <div>
                    <strong>{registration.fullName}</strong>
                    <span>{registration.planName} · {formatDate(registration.createdAt)}</span>
                  </div>
                  <span className={`dashboard-badge ${registration.status.toLowerCase()}`}>
                    {registration.status}
                  </span>
                </div>
              ))}
            </div>
          ) : <p className="dashboard-empty">No registrations yet.</p>}
        </section>
        <section className="dashboard-panel">
          <div className="dashboard-panel-heading">
            <div><p className="dashboard-eyebrow">CUSTOMER MESSAGES</p><h2>Recent inquiries</h2></div>
            <button className="dashboard-text-button" onClick={() => selectTab('inquiries')}>View all</button>
          </div>
          {inquiries.slice(0, 5).length ? (
            <div className="dashboard-list">
              {inquiries.slice(0, 5).map((inquiry) => (
                <div className="dashboard-list-row" key={inquiry._id}>
                  <div>
                    <strong>{inquiry.name}</strong>
                    <span>{inquiry.message}</span>
                  </div>
                  <span className={`dashboard-badge ${(inquiry.status || 'NEW').toLowerCase()}`}>
                    {inquiry.status || 'NEW'}
                  </span>
                </div>
              ))}
            </div>
          ) : <p className="dashboard-empty">No inquiries yet.</p>}
        </section>
      </div>
      <section className="dashboard-panel dashboard-quick-stats">
        <div className="dashboard-panel-heading">
          <div><p className="dashboard-eyebrow">GYM CONFIGURATION</p><h2>Published information</h2></div>
        </div>
        <div className="dashboard-config-counts">
          <button onClick={() => selectTab('pricing')}><strong>{overview?.plans ?? 0}</strong><span>Membership plans</span></button>
          <button onClick={() => selectTab('pricing')}><strong>{overview?.dayPasses ?? 0}</strong><span>Day passes</span></button>
          <button onClick={() => selectTab('schedules')}><strong>{overview?.confirmedRegistrations ?? 0}</strong><span>Confirmed registrations</span></button>
          <button onClick={() => selectTab('inquiries')}><strong>{overview?.inquiries ?? 0}</strong><span>Total inquiries</span></button>
        </div>
      </section>
    </>
  );
}

function MembershipRequestInbox({ requests, onReview }) {
  const pending = requests.filter((request) => request.status === 'PENDING');

  return (
    <section className="dashboard-panel">
      <div className="dashboard-panel-heading">
        <div><p className="dashboard-eyebrow">MEMBER SUBMISSIONS</p><h2>Membership change requests</h2></div>
        <span className={`dashboard-badge ${pending.length ? 'pending' : 'confirmed'}`}>{pending.length} pending</span>
      </div>
      {pending.length ? (
        <div className="dashboard-request-list">
          {pending.map((request) => (
            <article className="dashboard-request-card" key={request._id}>
              <div className="dashboard-request-copy">
                <div className="dashboard-request-title">
                  <h3>{request.requestType === 'FREEZE' ? 'Pause membership' : 'Cancel membership'}</h3>
                  <span className="dashboard-badge pending">PENDING</span>
                </div>
                <p>
                  {request.member?.fullName || request.registration?.fullName || 'Member'}
                  {request.member?.memberId ? ` · ${request.member.memberId}` : ''}
                  {' · '}{request.registration?.planName || 'Membership'}
                </p>
                <span>Requested {formatDate(request.requestedAt)} · {request.registration?.branch || '—'}</span>
                <blockquote>{request.reason}</blockquote>
              </div>
              <div className="dashboard-request-actions">
                <button
                  className="dashboard-button primary"
                  onClick={() => onReview(request, 'APPROVED')}
                >Approve</button>
                <button
                  className="dashboard-button secondary"
                  onClick={() => onReview(request, 'DECLINED')}
                >Decline</button>
              </div>
            </article>
          ))}
        </div>
      ) : <p className="dashboard-empty">No membership change requests need review.</p>}
    </section>
  );
}

function Registrations({ registrations, members, membershipRequests, onUpdate, onReviewRequest }) {
  const [filter, setFilter] = useState('ALL');
  const visible = filter === 'ALL'
    ? registrations
    : registrations.filter((registration) =>
      (registration.membershipStatus || registration.status) === filter
    );

  return (
    <div className="dashboard-content-stack">
      <MembershipRequestInbox
        requests={membershipRequests}
        onReview={onReviewRequest}
      />
      <section className="dashboard-panel">
        <div className="dashboard-panel-heading">
          <div><p className="dashboard-eyebrow">CUSTOMER MANAGEMENT</p><h2>Registrations</h2></div>
          <label className="dashboard-filter">
            Status
            <select value={filter} onChange={(event) => setFilter(event.target.value)}>
              <option value="ALL">All statuses</option>
              <option value="PENDING">Pending</option>
              <option value="UPCOMING">Upcoming</option>
              <option value="ACTIVE">Active</option>
              <option value="FROZEN">Frozen</option>
              <option value="EXPIRED">Expired</option>
              <option value="CANCELLED">Cancelled</option>
            </select>
          </label>
        </div>
        {visible.length ? (
          <div className="dashboard-table-wrap">
            <table className="dashboard-table">
              <thead>
                <tr><th>Customer</th><th>Plan</th><th>Branch & membership dates</th><th>Status</th><th>Payment</th><th>Member account</th></tr>
              </thead>
              <tbody>
                {visible.map((registration) => (
                  <tr key={registration._id}>
                    <td>
                      <strong>{registration.fullName}</strong>
                      <span>{registration.phone}{registration.email ? ` · ${registration.email}` : ''}</span>
                    </td>
                    <td><strong>{registration.planName}</strong><span>{registration.duration} · {registration.price} ETB</span></td>
                    <td><strong>{registration.branch}</strong><span>Start {formatDate(registration.startDate)}</span><span>End {formatDate(registration.endDate)}</span></td>
                    <td>
                      <span className={`dashboard-badge ${(registration.membershipStatus || registration.status).toLowerCase()}`}>
                        {registration.membershipStatus || registration.status}
                      </span>
                      <select
                        className="dashboard-inline-select"
                        value={registration.status}
                        aria-label={`Status for ${registration.fullName}`}
                        onChange={(event) => onUpdate(registration._id, { status: event.target.value })}
                      >
                        <option value="PENDING">Pending</option>
                        <option value="CONFIRMED">Confirmed</option>
                        <option value="FROZEN">Frozen</option>
                        <option value="CANCELLED">Cancelled</option>
                      </select>
                    </td>
                    <td>
                      <span className={`dashboard-badge ${(registration.paymentStatus || 'PENDING').toLowerCase()}`}>
                        {registration.paymentStatus || 'PENDING'}
                      </span>
                    </td>
                    <td>
                      <select
                        className="dashboard-inline-select member-link-select"
                        value={registration.member?._id ?? ''}
                        aria-label={`Member account for ${registration.fullName}`}
                        onChange={(event) => onUpdate(registration._id, { memberId: event.target.value || null })}
                      >
                        <option value="">Not linked</option>
                        {members.map((member) => (
                          <option key={member._id} value={member._id}>
                            {member.fullName} · {member.email}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : <p className="dashboard-empty">No registrations match this filter.</p>}
      </section>
    </div>
  );
}

function Members({ members, registrations, payments, onUpdate, onAssessment }) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [expandedMemberId, setExpandedMemberId] = useState(null);
  const [assessmentMemberId, setAssessmentMemberId] = useState('');
  const [assessmentForm, setAssessmentForm] = useState({
    assessedAt: todayDate(),
    summary: '',
    recommendations: ''
  });

  const membershipHistory = registrations.reduce((history, registration) => {
    const memberId = registration.member?._id;
    if (!memberId) return history;
    if (!history[memberId]) history[memberId] = [];
    history[memberId].push(registration);
    return history;
  }, {});

  const visibleMembers = members.filter((member) => {
    const status = member.accountStatus || 'ACTIVE';
    const term = search.trim().toLowerCase();
    const matchesStatus = statusFilter === 'ALL' || status === statusFilter;
    const matchesSearch = !term || [
      member.memberId,
      member.fullName,
      member.email,
      member.phone,
      member.emergencyContact?.name,
      member.emergencyContact?.phone
    ].some((value) => String(value || '').toLowerCase().includes(term));
    return matchesStatus && matchesSearch;
  });

  return (
    <section className="dashboard-panel">
      <div className="dashboard-panel-heading">
        <div><p className="dashboard-eyebrow">ACCOUNT DIRECTORY</p><h2>Member accounts</h2></div>
        <label className="dashboard-filter">
          Search
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="ID, name, phone..."
          />
        </label>
        <label className="dashboard-filter">
          Status
          <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
            <option value="ALL">All statuses</option>
            <option value="ACTIVE">Active</option>
            <option value="INACTIVE">Inactive</option>
            <option value="SUSPENDED">Suspended</option>
          </select>
        </label>
      </div>
      {visibleMembers.length ? (
        <div className="dashboard-table-wrap">
          <table className="dashboard-table">
            <thead><tr><th>Member</th><th>Contact</th><th>Emergency contact</th><th>Membership history</th><th>Status</th><th>Joined</th></tr></thead>
            <tbody>
              {visibleMembers.map((member) => {
                const memberPayments = payments.filter((payment) =>
                  payment.member?._id === member._id ||
                  String(payment.registration?.member || '') === String(member._id)
                );
                const memberRegistrations = membershipHistory[member._id] || [];
                const expanded = expandedMemberId === member._id;
                return (
                  <React.Fragment key={member._id}>
                    <tr>
                      <td>
                        <strong>{member.memberId || `SB-${String(member._id).slice(-8).toUpperCase()}`}</strong>
                        <span>{member.fullName}</span>
                        <button className="dashboard-text-button" onClick={() => setExpandedMemberId(expanded ? null : member._id)}>
                          {expanded ? 'Close profile' : 'Open profile'}
                        </button>
                      </td>
                      <td><strong>{member.email}</strong><span>{member.phone}</span></td>
                      <td>
                        {member.emergencyContact?.name ? (
                          <><strong>{member.emergencyContact.name}</strong><span>{member.emergencyContact.phone} · {member.emergencyContact.relationship}</span></>
                        ) : <span>Not provided</span>}
                      </td>
                      <td>
                        {memberRegistrations.slice(0, 3).map((registration) => (
                          <span key={registration._id}>
                            {registration.planName} · {registration.duration} · {registration.membershipStatus || registration.status}
                          </span>
                        ))}
                        {!memberRegistrations.length && <span>No membership history</span>}
                      </td>
                      <td>
                        <select
                          className="dashboard-inline-select"
                          value={member.accountStatus || 'ACTIVE'}
                          aria-label={`Status for ${member.fullName}`}
                          onChange={(event) => onUpdate(member._id, { accountStatus: event.target.value })}
                        >
                          <option value="ACTIVE">Active</option>
                          <option value="INACTIVE">Inactive</option>
                          <option value="SUSPENDED">Suspended</option>
                        </select>
                      </td>
                      <td>{formatDate(member.createdAt)}</td>
                    </tr>
                    {expanded && (
                      <tr className="dashboard-member-detail-row">
                        <td colSpan="6">
                          <div className="dashboard-member-detail">
                            <div><p className="dashboard-eyebrow">MEMBERSHIP HISTORY</p>
                              {memberRegistrations.length ? memberRegistrations.map((registration) => (
                                <p key={registration._id}>
                                  {registration.planName} · {registration.duration} · {registration.membershipStatus || registration.status} · {formatDate(registration.startDate)}–{formatDate(registration.endDate)}
                                </p>
                              )) : <p>No membership history recorded.</p>}
                            </div>
                            <div><p className="dashboard-eyebrow">PAYMENT HISTORY</p>
                              {memberPayments.length ? memberPayments.map((payment) => (
                                <p key={payment._id}>
                                  {formatDate(payment.paymentDate)} · {payment.registration?.planName || payment.description} · {payment.type} · {money(payment.amount)}
                                </p>
                              )) : <p>No payment history recorded.</p>}
                            </div>
                            <div className="dashboard-member-assessment">
                              <p className="dashboard-eyebrow">TRAINER ASSESSMENT</p>
                              {member.assignedTrainer?.fullName ? (
                                <>
                                  <p>Assigned trainer: {member.assignedTrainer.fullName}</p>
                                  {assessmentMemberId === member._id ? (
                                    <form
                                      className="dashboard-form"
                                      onSubmit={async (event) => {
                                        event.preventDefault();
                                        const saved = await onAssessment(member._id, assessmentForm);
                                        if (saved) {
                                          setAssessmentMemberId('');
                                          setAssessmentForm({ assessedAt: todayDate(), summary: '', recommendations: '' });
                                        }
                                      }}
                                    >
                                      <label>Assessment date
                                        <input
                                          type="date"
                                          value={assessmentForm.assessedAt}
                                          onChange={(event) => setAssessmentForm({ ...assessmentForm, assessedAt: event.target.value })}
                                          required
                                        />
                                      </label>
                                      <label>Assessment summary
                                        <textarea
                                          value={assessmentForm.summary}
                                          onChange={(event) => setAssessmentForm({ ...assessmentForm, summary: event.target.value })}
                                          maxLength={1000}
                                          rows="3"
                                          required
                                        />
                                      </label>
                                      <label>Recommendations
                                        <textarea
                                          value={assessmentForm.recommendations}
                                          onChange={(event) => setAssessmentForm({ ...assessmentForm, recommendations: event.target.value })}
                                          maxLength={2000}
                                          rows="3"
                                        />
                                      </label>
                                      <div className="member-membership-actions">
                                        <button className="dashboard-button primary">Save assessment</button>
                                        <button type="button" className="dashboard-button secondary" onClick={() => setAssessmentMemberId('')}>Cancel</button>
                                      </div>
                                    </form>
                                  ) : (
                                    <button
                                      className="dashboard-button secondary"
                                      onClick={() => {
                                        setAssessmentForm({ assessedAt: todayDate(), summary: '', recommendations: '' });
                                        setAssessmentMemberId(member._id);
                                      }}
                                    >Record trainer assessment</button>
                                  )}
                                </>
                              ) : <p>Assign an active trainer before recording assessments.</p>}
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : <p className="dashboard-empty">No member accounts match the search and status filter.</p>}
      <p className="dashboard-help">Link existing registrations to an account from the Registrations page.</p>
    </section>
  );
}

const money = (amount) => `${Number(amount || 0).toLocaleString()} ETB`;
const localDateValue = () => {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
};
const registrationBalance = (registration) => {
  const total = Number(String(registration.price || '0').replace(/,/g, ''));
  if (registration.paymentStatus === 'PAID') return 0;
  return Math.max(0, total - Number(registration.amountPaid || 0));
};
const escapeHtml = (value) => String(value ?? '').replace(/[&<>"']/g, (character) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[character]));

function printPaymentReceipt(payment) {
  const receiptWindow = window.open('', '_blank', 'width=800,height=700');
  if (!receiptWindow) return;
  const registration = payment.registration || {};
  const member = payment.member || {};
  const paidAt = formatDate(payment.paymentDate);
  const logoUrl = new URL(sweatboxLogo, window.location.href).href;
  const content = `<!doctype html><html><head><title>Receipt ${escapeHtml(payment.receiptNumber)}</title>
    <style>body{font:16px Arial,sans-serif;color:#222;margin:40px auto;max-width:640px}
    header{text-align:center;border-bottom:2px solid #e86f4b;padding-bottom:20px}
    header img{height:72px;max-width:150px;object-fit:contain}h1{letter-spacing:5px;margin:0}small{color:#666}.row{display:flex;justify-content:space-between;
    border-bottom:1px solid #ddd;padding:12px 0}.amount{font-size:24px;font-weight:bold}
    footer{margin-top:28px;text-align:center;color:#666}@media print{button{display:none}}</style></head>
    <body><header><img src="${escapeHtml(logoUrl)}" alt="SweatBox logo"><h1>SWEATBOX</h1><p>PAYMENT RECEIPT</p><small>${escapeHtml(payment.receiptNumber)}</small></header>
    <div class="row"><span>Member</span><strong>${escapeHtml(member.fullName || registration.fullName || 'Member')}</strong></div>
    <div class="row"><span>Membership</span><strong>${escapeHtml(registration.planName || payment.description || 'Membership')}</strong></div>
    <div class="row"><span>Payment date</span><strong>${escapeHtml(paidAt)}</strong></div>
    <div class="row"><span>Method</span><strong>${escapeHtml(payment.method)}</strong></div>
    <div class="row"><span>Transaction reference</span><strong>${escapeHtml(payment.transactionReference || '—')}</strong></div>
    <div class="row"><span>Amount paid</span><strong class="amount">${escapeHtml(money(payment.amount))}</strong></div>
    <div class="row"><span>Remaining balance</span><strong>${escapeHtml(money(payment.balanceAfter ?? registrationBalance(registration)))}</strong></div>
    <footer>Thank you for choosing SweatBox.</footer>
    <script>window.onload=()=>window.print()</script></body></html>`;
  receiptWindow.document.write(content);
  receiptWindow.document.close();
}

function Finance({ financials, plans, onRefund, onExpense, onDiscount, onDiscountToggle, onDownloadReceipt }) {
  const [refundForm, setRefundForm] = useState({
    originalPaymentId: '', amount: '', paymentDate: localDateValue(), method: 'cash',
    transactionReference: '', reason: ''
  });
  const [expenseForm, setExpenseForm] = useState({
    category: 'utilities', amount: '', expenseDate: localDateValue(), description: '',
    paymentMethod: 'cash', receipt: null
  });
  const [discountForm, setDiscountForm] = useState({
    code: '', type: 'PERCENT', value: '', startsAt: '', endsAt: '', planNames: []
  });
  const [search, setSearch] = useState('');
  const payments = financials?.payments ?? [];
  const expenses = financials?.expenses ?? [];
  const discounts = financials?.discounts ?? [];
  const reports = financials?.reports ?? {};

  const refundTotals = payments.reduce((totals, payment) => {
    if (payment.type === 'REFUND' && payment.originalPayment) {
      const originalId = String(payment.originalPayment);
      totals[originalId] = (totals[originalId] || 0) + Number(payment.amount || 0);
    }
    return totals;
  }, {});
  const refundCandidates = payments.filter((payment) =>
    payment.type === 'PAYMENT' && !payment.legacy &&
    Number(payment.amount || 0) - (refundTotals[String(payment._id)] || 0) > 0
  );
  const selectedPayment = refundCandidates.find((payment) =>
    payment._id === refundForm.originalPaymentId
  );
  const visiblePayments = payments.filter((payment) => {
    const term = search.trim().toLowerCase();
    return !term || [
      payment.member?.fullName,
      payment.registration?.fullName,
      payment.registration?.planName,
      payment.transactionReference,
      payment.receiptNumber
    ].some((value) => String(value || '').toLowerCase().includes(term));
  });

  const submitRefund = async (event) => {
    event.preventDefault();
    if (await onRefund({ ...refundForm, amount: Number(refundForm.amount) })) {
      setRefundForm((current) => ({ ...current, amount: '', transactionReference: '', reason: '' }));
    }
  };
  const submitExpense = async (event) => {
    event.preventDefault();
    const data = new FormData();
    Object.entries(expenseForm).forEach(([key, value]) => {
      if (key === 'receipt') {
        if (value) data.append('receipt', value);
      } else data.append(key, value);
    });
    if (await onExpense(data)) {
      setExpenseForm({
        category: 'utilities', amount: '', expenseDate: localDateValue(), description: '',
        paymentMethod: 'cash', receipt: null
      });
      event.target.reset();
    }
  };
  const submitDiscount = async (event) => {
    event.preventDefault();
    if (await onDiscount({ ...discountForm, value: Number(discountForm.value) })) {
      setDiscountForm({ code: '', type: 'PERCENT', value: '', startsAt: '', endsAt: '', planNames: [] });
    }
  };

  return (
    <>
      <div className="dashboard-page-heading">
        <div><p className="dashboard-eyebrow">PAYMENTS &amp; OPERATIONS</p><h1>Financial management</h1></div>
        <p className="dashboard-muted">Receipts, balances, expenses and income reports</p>
      </div>
      <div className="dashboard-finance-reports">
        {[
          ['Today', reports.daily],
          ['This week', reports.weekly],
          ['This month', reports.monthly]
        ].map(([label, report]) => (
          <article className="dashboard-stat-card" key={label}>
            <p>{label} · Income</p><strong>{money(report?.income)}</strong>
            <span>Expenses {money(report?.expenses)} · Net {money(report?.net)}</span>
          </article>
        ))}
      </div>

      <div className="dashboard-finance-grid">
        <section className="dashboard-panel">
          <div className="dashboard-panel-heading"><div><p className="dashboard-eyebrow">ADJUSTMENTS</p><h2>Record refund</h2></div></div>
          <form className="dashboard-form" onSubmit={submitRefund}>
            <label>Original payment<select value={refundForm.originalPaymentId} onChange={(event) => setRefundForm({ ...refundForm, originalPaymentId: event.target.value })} required>
              <option value="">Select payment</option>
              {refundCandidates.map((payment) => (
                <option key={payment._id} value={payment._id}>
                  {payment.member?.fullName || payment.registration?.fullName} · {payment.registration?.planName} · Refundable {money(Number(payment.amount) - (refundTotals[String(payment._id)] || 0))}
                </option>
              ))}
            </select></label>
            <div className="dashboard-finance-form-row">
              <label>Amount (ETB)<input type="number" min="0.01" step="0.01" max={selectedPayment ? Number(selectedPayment.amount) - (refundTotals[String(selectedPayment._id)] || 0) : undefined} value={refundForm.amount} onChange={(event) => setRefundForm({ ...refundForm, amount: event.target.value })} required /></label>
              <label>Date<input type="date" value={refundForm.paymentDate} onChange={(event) => setRefundForm({ ...refundForm, paymentDate: event.target.value })} required /></label>
            </div>
            <div className="dashboard-finance-form-row">
              <label>Method<select value={refundForm.method} onChange={(event) => setRefundForm({ ...refundForm, method: event.target.value })}>
                <option value="cash">Cash</option><option value="bank_transfer">Bank transfer</option><option value="telebirr">Telebirr</option><option value="cbe">CBE</option><option value="mobile_money">Other mobile money</option><option value="chapa">Chapa</option><option value="other">Other</option>
              </select></label>
              <label>Transaction reference<input value={refundForm.transactionReference} onChange={(event) => setRefundForm({ ...refundForm, transactionReference: event.target.value })} /></label>
            </div>
            <label>Refund reason<input value={refundForm.reason} onChange={(event) => setRefundForm({ ...refundForm, reason: event.target.value })} required /></label>
            <button className="dashboard-button secondary">Record refund</button>
          </form>
        </section>

        <section className="dashboard-panel">
          <div className="dashboard-panel-heading"><div><p className="dashboard-eyebrow">OPERATING COSTS</p><h2>Add expense</h2></div></div>
          <form className="dashboard-form" onSubmit={submitExpense}>
            <div className="dashboard-finance-form-row">
              <label>Category<select value={expenseForm.category} onChange={(event) => setExpenseForm({ ...expenseForm, category: event.target.value })}>
                <option value="rent">Rent</option><option value="utilities">Utilities</option><option value="salary">Staff salaries</option><option value="maintenance">Equipment maintenance</option><option value="supplies">Supplies</option><option value="marketing">Marketing</option><option value="other">Other</option>
              </select></label>
              <label>Amount (ETB)<input type="number" min="0.01" step="0.01" value={expenseForm.amount} onChange={(event) => setExpenseForm({ ...expenseForm, amount: event.target.value })} required /></label>
            </div>
            <div className="dashboard-finance-form-row">
              <label>Date<input type="date" value={expenseForm.expenseDate} onChange={(event) => setExpenseForm({ ...expenseForm, expenseDate: event.target.value })} required /></label>
              <label>Method<select value={expenseForm.paymentMethod} onChange={(event) => setExpenseForm({ ...expenseForm, paymentMethod: event.target.value })}>
                <option value="cash">Cash</option><option value="bank_transfer">Bank transfer</option><option value="telebirr">Telebirr</option><option value="cbe">CBE</option><option value="mobile_money">Other mobile money</option><option value="other">Other</option>
              </select></label>
            </div>
            <label>Description<input maxLength={500} value={expenseForm.description} onChange={(event) => setExpenseForm({ ...expenseForm, description: event.target.value })} required /></label>
            <label>Supporting receipt (PDF or image, max 2 MB)<input type="file" accept=".pdf,image/jpeg,image/png,image/webp" onChange={(event) => setExpenseForm({ ...expenseForm, receipt: event.target.files?.[0] || null })} /></label>
            <button className="dashboard-button primary">Save expense</button>
          </form>
        </section>

        <section className="dashboard-panel">
          <div className="dashboard-panel-heading"><div><p className="dashboard-eyebrow">PROMOTIONS</p><h2>Discount codes</h2></div></div>
          <form className="dashboard-form" onSubmit={submitDiscount}>
            <div className="dashboard-finance-form-row">
              <label>Code<input value={discountForm.code} onChange={(event) => setDiscountForm({ ...discountForm, code: event.target.value.toUpperCase() })} maxLength={30} pattern="[A-Za-z0-9_-]{3,30}" required /></label>
              <label>Type<select value={discountForm.type} onChange={(event) => setDiscountForm({ ...discountForm, type: event.target.value })}><option value="PERCENT">Percent</option><option value="FIXED">Fixed ETB</option></select></label>
            </div>
            <label>{discountForm.type === 'PERCENT' ? 'Percent off' : 'Amount off (ETB)'}<input type="number" min="0.01" max={discountForm.type === 'PERCENT' ? 100 : undefined} step="0.01" value={discountForm.value} onChange={(event) => setDiscountForm({ ...discountForm, value: event.target.value })} required /></label>
            <div className="dashboard-finance-form-row">
              <label>Starts on (optional)<input type="date" value={discountForm.startsAt} onChange={(event) => setDiscountForm({ ...discountForm, startsAt: event.target.value })} /></label>
              <label>Ends on (optional)<input type="date" value={discountForm.endsAt} onChange={(event) => setDiscountForm({ ...discountForm, endsAt: event.target.value })} /></label>
            </div>
            <label>Eligible membership plans (optional)
              <select multiple value={discountForm.planNames} onChange={(event) => setDiscountForm({
                ...discountForm,
                planNames: Array.from(event.target.selectedOptions, (option) => option.value)
              })}>
                {plans.map((plan) => <option key={plan.id} value={plan.name}>{plan.name}</option>)}
              </select>
              <small>Leave empty to allow the code on every membership plan.</small>
            </label>
            <button className="dashboard-button primary">Create discount</button>
          </form>
          <div className="dashboard-list">
            {discounts.map((discount) => (
              <div className="dashboard-list-row" key={discount._id}>
                <div><strong>{discount.code} · {discount.type === 'PERCENT' ? `${discount.value}%` : money(discount.value)}</strong><span>{discount.active ? 'Active' : 'Inactive'}</span></div>
                <button className="dashboard-text-button" onClick={() => onDiscountToggle(discount._id, !discount.active)}>{discount.active ? 'Deactivate' : 'Activate'}</button>
              </div>
            ))}
            {!discounts.length && <p className="dashboard-empty">No discount codes yet.</p>}
          </div>
        </section>
      </div>

      <section className="dashboard-panel dashboard-finance-history">
        <div className="dashboard-panel-heading">
          <div><p className="dashboard-eyebrow">TRANSACTION LEDGER</p><h2>Payment history</h2></div>
          <label className="dashboard-filter">Search<input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Member, plan, reference..." /></label>
        </div>
        {visiblePayments.length ? (
          <div className="dashboard-table-wrap"><table className="dashboard-table">
            <thead><tr><th>Receipt</th><th>Member / membership</th><th>Date</th><th>Method / reference</th><th>Type</th><th>Amount</th><th>Balance</th><th>Receipt</th></tr></thead>
            <tbody>{visiblePayments.map((payment) => (
              <tr key={payment._id}>
                <td>{payment.receiptNumber}</td>
                <td><strong>{payment.member?.fullName || payment.registration?.fullName || 'Member'}</strong><span>{payment.registration?.planName || payment.description}</span></td>
                <td>{formatDate(payment.paymentDate)}</td>
                <td><strong>{payment.method?.replace('_', ' ')}</strong><span>{payment.transactionReference || 'No reference'}</span>{payment.type === 'REFUND' && <span>{payment.refundReason || payment.description} · approved by {payment.approvedBy || 'Admin'}</span>}</td>
                <td><span className={`dashboard-badge ${payment.type === 'REFUND' ? 'cancelled' : 'paid'}`}>{payment.type}</span></td>
                <td>{payment.type === 'REFUND' ? '−' : ''}{money(payment.amount)}</td>
                <td>{payment.balanceAfter === undefined ? '—' : money(payment.balanceAfter)}</td>
                <td>{payment.type === 'PAYMENT' && <button className="dashboard-text-button" onClick={() => printPaymentReceipt(payment)}>Print / PDF</button>}</td>
              </tr>
            ))}</tbody>
          </table></div>
        ) : <p className="dashboard-empty">No payments recorded.</p>}
      </section>

      <section className="dashboard-panel dashboard-finance-history">
        <div className="dashboard-panel-heading"><div><p className="dashboard-eyebrow">EXPENDITURES</p><h2>Expense history</h2></div></div>
        {expenses.length ? (
          <div className="dashboard-table-wrap"><table className="dashboard-table">
            <thead><tr><th>Date</th><th>Category</th><th>Description</th><th>Method</th><th>Amount</th><th>Receipt</th></tr></thead>
            <tbody>{expenses.map((expense) => (
              <tr key={expense._id}>
                <td>{formatDate(expense.expenseDate)}</td>
                <td>{expense.category}</td>
                <td>{expense.description}</td>
                <td>{expense.paymentMethod?.replace('_', ' ')}</td>
                <td>{money(expense.amount)}</td>
                <td>{expense.receipt?.fileName && <button className="dashboard-text-button" onClick={() => onDownloadReceipt(expense._id)}>Download</button>}</td>
              </tr>
            ))}</tbody>
          </table></div>
        ) : <p className="dashboard-empty">No expenses recorded.</p>}
      </section>
    </>
  );
}

const membershipDurations = [
  ['1 Day', 'Daily · 1 day'],
  ['1 Week', 'Weekly · 1 week'],
  ['1 Month', 'Monthly · 1 month'],
  ['3 Months', 'Quarterly · 3 months'],
  ['6 Months', '6 months'],
  ['12 Months', 'Yearly · 12 months']
];

const durationLabel = (duration) =>
  membershipDurations.find(([value]) => value === duration)?.[1] || duration;

const defaultPlan = () => ({
  id: '',
  name: '',
  note: '',
  isPopular: false,
  periods: [{ duration: '1 Month', price: '' }]
});
const defaultPass = () => ({ id: '', name: '', price: '', note: '' });
const createSlug = (value) => value.trim().toLowerCase()
  .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

function Pricing({ plans, dayPasses, onSave, onDelete }) {
  const [kind, setKind] = useState('plans');
  const [editing, setEditing] = useState(null);
  const rows = kind === 'plans' ? plans : dayPasses;

  const editRecord = (record) => {
    setEditing(kind === 'plans'
      ? {
          ...record,
          periods: record.periods?.length
            ? record.periods.map((period) => ({ ...period }))
            : [{ duration: '1 Month', price: record.price ?? '' }]
        }
      : { ...record });
  };

  const submit = async (event) => {
    event.preventDefault();
    const body = {
      ...editing,
      id: editing.id || createSlug(editing.name),
      name: editing.name.trim(),
      note: editing.note.trim()
    };
    if (kind === 'plans') {
      body.periods = editing.periods
        .filter((period) => period.duration.trim() && period.price.trim())
        .map((period) => ({ duration: period.duration.trim(), price: period.price.trim() }));
      delete body.price;
    }
    const saved = await onSave(kind, body, Boolean(editing._id));
    if (saved) setEditing(null);
  };

  return (
    <div className="dashboard-content-stack">
      <div className="dashboard-panel-heading pricing-tabs-heading">
        <div><p className="dashboard-eyebrow">OFFERINGS</p><h2>Pricing & day passes</h2></div>
        <div className="dashboard-segment">
          <button className={kind === 'plans' ? 'active' : ''} onClick={() => { setKind('plans'); setEditing(null); }}>Membership plans</button>
          <button className={kind === 'passes' ? 'active' : ''} onClick={() => { setKind('passes'); setEditing(null); }}>Day passes</button>
        </div>
      </div>
      <section className="dashboard-panel">
        <div className="dashboard-panel-heading">
          <div><p className="dashboard-eyebrow">LIVE ON THE WEBSITE</p><h2>{kind === 'plans' ? 'Membership plans' : 'Day passes'}</h2></div>
          {!editing && (
            <button className="dashboard-button primary" onClick={() => setEditing(kind === 'plans' ? defaultPlan() : defaultPass())}>
              Add {kind === 'plans' ? 'plan' : 'day pass'}
            </button>
          )}
        </div>

        {editing && (
          <form className="dashboard-editor" onSubmit={submit}>
            <div className="dashboard-editor-title">
              <h3>{editing._id ? 'Edit offering' : 'Create offering'}</h3>
              <button type="button" className="dashboard-text-button" onClick={() => setEditing(null)}>Cancel</button>
            </div>
            <div className="dashboard-form-grid">
              <label>
                Name
                <input value={editing.name} onChange={(event) => setEditing({ ...editing, name: event.target.value })} required />
              </label>
              {!editing._id && (
                <label>
                  Record ID
                  <input value={editing.id} onChange={(event) => setEditing({ ...editing, id: createSlug(event.target.value) })} placeholder={createSlug(editing.name) || 'generated-from-name'} />
                </label>
              )}
              <label className="wide">
                Description / note
                <input value={editing.note} onChange={(event) => setEditing({ ...editing, note: event.target.value })} />
              </label>
              {kind === 'plans' ? (
                <>
                  <label className="dashboard-checkbox wide">
                    <input type="checkbox" checked={Boolean(editing.isPopular)} onChange={(event) => setEditing({ ...editing, isPopular: event.target.checked })} />
                    Mark as popular
                  </label>
                  <div className="dashboard-period-editor wide">
                    <strong>Pricing periods</strong>
                    {editing.periods.map((period, index) => (
                      <div className="dashboard-period-row" key={index}>
                        <label>
                          Duration
                          <select value={period.duration} onChange={(event) => {
                            const periods = [...editing.periods];
                            periods[index] = { ...period, duration: event.target.value };
                            setEditing({ ...editing, periods });
                          }} required>
                            {[...new Set([...membershipDurations.map(([value]) => value), period.duration])]
                              .map((duration) => (
                                <option key={duration} value={duration}>{durationLabel(duration)}</option>
                              ))}
                          </select>
                        </label>
                        <label>
                          Price
                          <input value={period.price} onChange={(event) => {
                            const periods = [...editing.periods];
                            periods[index] = { ...period, price: event.target.value };
                            setEditing({ ...editing, periods });
                          }} required />
                        </label>
                        <button type="button" className="dashboard-icon-button" aria-label="Remove period" onClick={() => setEditing({
                          ...editing,
                          periods: editing.periods.filter((_, periodIndex) => periodIndex !== index)
                        })}>×</button>
                      </div>
                    ))}
                    <button type="button" className="dashboard-text-button" onClick={() => setEditing({
                      ...editing,
                      periods: [...editing.periods, { duration: '1 Month', price: '' }]
                    })}>+ Add pricing period</button>
                  </div>
                </>
              ) : (
                <label>
                  Price (ETB)
                  <input value={editing.price} onChange={(event) => setEditing({ ...editing, price: event.target.value })} required />
                </label>
              )}
            </div>
            <button className="dashboard-button primary" type="submit">Save changes</button>
          </form>
        )}

        {rows.length ? (
          <div className="dashboard-offering-grid">
            {rows.map((record) => (
              <article className="dashboard-offering-card" key={record.id}>
                <div>
                  <p className="dashboard-eyebrow">{kind === 'plans' ? 'MEMBERSHIP' : 'SINGLE VISIT'}</p>
                  <h3>{record.name}</h3>
                  {record.note && <p className="dashboard-muted">{record.note}</p>}
                  {kind === 'plans'
                    ? record.periods?.map((period) => (
                        <div className="dashboard-price-row" key={period.duration}>
                          <span>{durationLabel(period.duration)}</span><strong>{period.price} ETB</strong>
                        </div>
                      ))
                    : <div className="dashboard-price-row"><span>Price</span><strong>{record.price} ETB</strong></div>}
                </div>
                <div className="dashboard-card-actions">
                  <button className="dashboard-button secondary" onClick={() => editRecord(record)}>Edit</button>
                  <button className="dashboard-button danger" onClick={() => onDelete(kind, record.id)}>Delete</button>
                </div>
              </article>
            ))}
          </div>
        ) : <p className="dashboard-empty">No offerings have been created yet.</p>}
      </section>
    </div>
  );
}

const blankSchedule = () => ({ hours: '', offPeak: '', slots: [] });

function ScheduleEditor({ branch, schedule, onSave }) {
  const [draft, setDraft] = useState(() => schedule
    ? {
        hours: schedule.hours ?? '',
        offPeak: schedule.offPeak ?? '',
        slots: (schedule.slots ?? []).map((slot) => ({ ...slot, daysText: (slot.days ?? []).join(', ') }))
      }
    : blankSchedule());
  const updateSlot = (index, key, value) => {
    const slots = [...draft.slots];
    slots[index] = { ...slots[index], [key]: value };
    setDraft({ ...draft, slots });
  };

  const save = (event) => {
    event.preventDefault();
    onSave(branch, {
      hours: draft.hours,
      offPeak: draft.offPeak,
      slots: draft.slots.map(({ daysText, ...slot }) => ({
        ...slot,
        days: daysText.split(',').map((day) => day.trim()).filter(Boolean)
      }))
    });
  };

  const addSlot = () => setDraft({
    ...draft,
    slots: [...draft.slots, {
      id: `slot-${Date.now()}`,
      title: '',
      category: '',
      time: '',
      coach: '',
      days: [],
      daysText: ''
    }]
  });

  return (
    <form className="dashboard-editor" onSubmit={save}>
        <div className="dashboard-form-grid">
          <label>
            Operating hours
            <input value={draft.hours} onChange={(event) => setDraft({ ...draft, hours: event.target.value })} required />
          </label>
          <label>
            Off-peak hours
            <input value={draft.offPeak} onChange={(event) => setDraft({ ...draft, offPeak: event.target.value })} required />
          </label>
        </div>
        <div className="dashboard-editor-title">
          <div><h3>Class schedule</h3><p className="dashboard-muted">List days separated with commas, e.g. Mon, Wed, Fri.</p></div>
          <button type="button" className="dashboard-button secondary" onClick={addSlot}>Add class</button>
        </div>
        <div className="dashboard-slot-list">
          {draft.slots.map((slot, index) => (
            <div className="dashboard-slot-editor" key={slot.id}>
              <div className="dashboard-slot-title">
                <strong>Class {index + 1}</strong>
                <button type="button" className="dashboard-text-button" onClick={() => setDraft({
                  ...draft,
                  slots: draft.slots.filter((_, slotIndex) => slotIndex !== index)
                })}>Remove</button>
              </div>
              <div className="dashboard-form-grid">
                {[
                  ['title', 'Class title'],
                  ['category', 'Category'],
                  ['time', 'Time'],
                  ['coach', 'Coach'],
                  ['daysText', 'Days']
                ].map(([key, label]) => (
                  <label key={key}>
                    {label}
                    <input value={slot[key] ?? ''} onChange={(event) => updateSlot(index, key, event.target.value)} required />
                  </label>
                ))}
              </div>
            </div>
          ))}
          {!draft.slots.length && <p className="dashboard-empty">No classes listed for this branch.</p>}
        </div>
        <button className="dashboard-button primary" type="submit">Save branch schedule</button>
    </form>
  );
}

function Schedules({ schedules, onSave }) {
  const [branch, setBranch] = useState('bole');
  const selected = schedules.find((schedule) => schedule.branchKey === branch);

  return (
    <section className="dashboard-panel">
      <div className="dashboard-panel-heading">
        <div><p className="dashboard-eyebrow">CLASS & FACILITY HOURS</p><h2>Branch schedules</h2></div>
        <label className="dashboard-filter">
          Branch
          <select value={branch} onChange={(event) => setBranch(event.target.value)}>
            <option value="bole">Bole</option>
            <option value="bisrate">Bisrate Gebriel / Sarbet</option>
            <option value="summit">Summit</option>
          </select>
        </label>
      </div>
      <ScheduleEditor key={branch} branch={branch} schedule={selected} onSave={onSave} />
    </section>
  );
}

function Inquiries({ inquiries, onUpdate }) {
  return (
    <section className="dashboard-panel">
      <div className="dashboard-panel-heading">
        <div><p className="dashboard-eyebrow">CUSTOMER SUPPORT</p><h2>Inquiries</h2></div>
        <span className="dashboard-muted">{inquiries.length} messages</span>
      </div>
      {inquiries.length ? (
        <div className="dashboard-inquiry-list">
          {inquiries.map((inquiry) => (
            <article className="dashboard-inquiry" key={inquiry._id}>
              <div className="dashboard-inquiry-header">
                <div><h3>{inquiry.name}</h3><a href={`mailto:${inquiry.email}`}>{inquiry.email}</a>{inquiry.phone && <span> · {inquiry.phone}</span>}</div>
                <select
                  className="dashboard-inline-select"
                  value={inquiry.status || 'NEW'}
                  aria-label={`Status for inquiry from ${inquiry.name}`}
                  onChange={(event) => onUpdate(inquiry._id, { status: event.target.value })}
                >
                  <option value="NEW">New</option>
                  <option value="CONTACTED">Contacted</option>
                  <option value="RESOLVED">Resolved</option>
                </select>
              </div>
              <p>{inquiry.message}</p>
              <div className="dashboard-inquiry-meta"><span>{inquiry.branch}</span><span>{formatDate(inquiry.createdAt)}</span></div>
            </article>
          ))}
        </div>
      ) : <p className="dashboard-empty">No inquiries have been submitted.</p>}
    </section>
  );
}

export default function AdminDashboard() {
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(true);
  const [loginBusy, setLoginBusy] = useState(false);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');
  const [data, setData] = useState(emptyData);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    document.body.classList.add('dashboard-mode');
    return () => document.body.classList.remove('dashboard-mode');
  }, []);

  useEffect(() => {
    let active = true;
    dashboardApi.currentUser()
      .then(({ user: currentUser }) => {
        if (active && currentUser.role === 'admin') setUser(currentUser);
      })
      .catch((authError) => {
        if (active && authError.message !== 'Please sign in to continue.') {
          setError(authError.message || 'Unable to verify admin access.');
        }
      })
      .finally(() => { if (active) setChecking(false); });
    return () => { active = false; };
  }, []);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [
        overview, registrations, membershipRequests, members, inquiries, plans, dayPasses, schedules,
        trainers, trainingSessions, trainerReports, classes, financials
      ] = await Promise.all([
        dashboardApi.overview(),
        dashboardApi.registrations(),
        dashboardApi.membershipRequests(),
        dashboardApi.members(),
        dashboardApi.inquiries(),
        dashboardApi.plans(),
        dashboardApi.dayPasses(),
        dashboardApi.schedules(),
        dashboardApi.trainers(),
        dashboardApi.trainingSessions(),
        dashboardApi.trainerReports(),
        dashboardApi.classes(),
        dashboardApi.financials()
      ]);
      setData({
        overview, registrations, membershipRequests, members, inquiries, plans, dayPasses, schedules,
        trainers, trainingSessions, trainerReports, classes, financials
      });
    } catch (loadError) {
      setError(loadError.message || 'Unable to load dashboard data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (user?.role === 'admin') loadData();
  }, [user, loadData]);

  useEffect(() => {
    if (user?.role !== 'admin') return undefined;
    const refreshTimer = window.setInterval(loadData, 30000);
    return () => window.clearInterval(refreshTimer);
  }, [user, loadData]);

  const login = async (credentials) => {
    setLoginBusy(true);
    setError('');
    try {
      const result = await dashboardApi.adminLogin(credentials);
      setUser(result.user);
    } catch (loginError) {
      setError(loginError.message || 'Unable to sign in.');
    } finally {
      setLoginBusy(false);
    }
  };

  const runAction = async (action, successMessage) => {
    setError('');
    setNotice('');
    try {
      await action();
      await loadData();
      setNotice(successMessage);
      return true;
    } catch (actionError) {
      setError(actionError.message || 'The change could not be saved.');
      return false;
    }
  };

  const logout = async () => {
    try {
      await dashboardApi.logout();
      setUser(null);
      setData(emptyData);
    } catch (logoutError) {
      setError(logoutError.message || 'Unable to sign out.');
    }
  };

  const downloadExpenseReceipt = async (id) => {
    setError('');
    try {
      const blob = await dashboardApi.downloadExpenseReceipt(id);
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'expense-receipt';
      link.click();
      window.URL.revokeObjectURL(url);
    } catch (downloadError) {
      setError(downloadError.message || 'Unable to download receipt.');
    }
  };

  if (checking) return <div className="dashboard-loading">Loading admin access…</div>;
  if (!user) return <AdminLogin onLogin={login} error={error} busy={loginBusy} />;

  const activeLabel = navigation.find((item) => item.id === activeTab)?.label ?? 'Overview';

  return (
    <div className="dashboard-shell">
      <aside className="dashboard-sidebar">
        <a className="dashboard-brand" href="/">SWEAT<span>BOX</span></a>
        <p className="dashboard-side-label">WORKSPACE</p>
        <nav className="dashboard-nav" aria-label="Admin dashboard">
          {navigation.map((item) => (
            <button
              key={item.id}
              className={activeTab === item.id ? 'active' : ''}
              onClick={() => setActiveTab(item.id)}
            >
              <span aria-hidden="true">{item.icon}</span>{item.label}
              {item.id === 'inquiries' && data.overview?.newInquiries > 0 && (
                <small>{data.overview.newInquiries}</small>
              )}
            </button>
          ))}
        </nav>
        <div className="dashboard-sidebar-bottom">
          <a href="/">← Public website</a>
          <span>Admin dashboard</span>
        </div>
      </aside>

      <main className="dashboard-main">
        <header className="dashboard-topbar">
          <div className="dashboard-breadcrumb">SweatBox <span>/</span> {activeLabel}</div>
          <div className="dashboard-account">
            <span className="dashboard-avatar">A</span>
            <span>{user.email}</span>
            <button className="dashboard-text-button" onClick={logout}>Sign out</button>
          </div>
        </header>
        <div className="dashboard-page">
          {error && <p className="dashboard-alert error" role="alert">{error}</p>}
          {notice && <p className="dashboard-alert success" role="status">{notice}</p>}
          {loading && <p className="dashboard-loading-inline">Refreshing dashboard data…</p>}
          {activeTab === 'overview' && (
            <Overview
              overview={data.overview}
              registrations={data.registrations}
              inquiries={data.inquiries}
              selectTab={setActiveTab}
            />
          )}
          {activeTab === 'registrations' && (
            <Registrations
              registrations={data.registrations}
              membershipRequests={data.membershipRequests}
              members={data.members}
              onReviewRequest={(request, decision) => {
                const action = request.requestType === 'FREEZE' ? 'pause' : 'cancel';
                if (decision === 'APPROVED' && !window.confirm(`Approve this membership ${action} request?`)) return;
                return runAction(
                  () => dashboardApi.updateMembershipRequest(
                    request.registration._id,
                    request._id,
                    { decision }
                  ),
                  `Membership request ${decision.toLowerCase()}.`
                );
              }}
              onUpdate={(id, updates) => runAction(
                () => dashboardApi.updateRegistration(id, updates),
                'Registration updated.'
              )}
            />
          )}
          {activeTab === 'members' && (
            <Members
              members={data.members}
              registrations={data.registrations}
              payments={data.financials?.payments ?? []}
              onUpdate={(id, updates) => runAction(
                () => dashboardApi.updateMember(id, updates),
                'Member account updated.'
              )}
              onAssessment={(memberId, assessment) => runAction(
                () => dashboardApi.createFitnessAssessment(memberId, assessment),
                'Trainer assessment recorded.'
              )}
            />
          )}
          {activeTab === 'finance' && (
            <Finance
              financials={data.financials}
              plans={data.plans}
              onRefund={(refund) => runAction(
                () => dashboardApi.recordRefund(refund),
                'Refund recorded.'
              )}
              onExpense={(expense) => runAction(
                () => dashboardApi.createExpense(expense),
                'Expense recorded.'
              )}
              onDiscount={(discount) => runAction(
                () => dashboardApi.createDiscount(discount),
                'Discount code created.'
              )}
              onDiscountToggle={(id, active) => runAction(
                () => dashboardApi.updateDiscount(id, { active }),
                `Discount code ${active ? 'activated' : 'deactivated'}.`
              )}
              onDownloadReceipt={downloadExpenseReceipt}
            />
          )}
          {activeTab === 'pricing' && (
            <Pricing
              plans={data.plans}
              dayPasses={data.dayPasses}
              onSave={(kind, record, editing) => runAction(
                () => kind === 'plans'
                  ? (editing ? dashboardApi.updatePlan(record.id, record) : dashboardApi.createPlan(record))
                  : (editing ? dashboardApi.updateDayPass(record.id, record) : dashboardApi.createDayPass(record)),
                'Pricing information saved.'
              )}
              onDelete={(kind, id) => {
                if (!window.confirm('Delete this offering? This cannot be undone.')) return;
                runAction(
                  () => kind === 'plans' ? dashboardApi.deletePlan(id) : dashboardApi.deleteDayPass(id),
                  'Offering deleted.'
                );
              }}
            />
          )}
          {activeTab === 'schedules' && (
            <Schedules
              schedules={data.schedules}
              onSave={(branch, schedule) => runAction(
                () => dashboardApi.updateSchedule(branch, schedule),
                'Branch schedule saved.'
              )}
            />
          )}
          {activeTab === 'trainers' && (
            <TrainerManagement
              trainers={data.trainers}
              members={data.members}
              sessions={data.trainingSessions}
              initialReports={data.trainerReports}
              onAction={runAction}
            />
          )}
          {activeTab === 'attendance' && (
            <AttendanceManagement
              members={data.members}
              trainers={data.trainers}
              onAction={runAction}
            />
          )}
          {activeTab === 'classes' && (
            <ClassManagement
              classes={data.classes}
              trainers={data.trainers}
              onAction={runAction}
            />
          )}
          {activeTab === 'inquiries' && (
            <Inquiries
              inquiries={data.inquiries}
              onUpdate={(id, updates) => runAction(
                () => dashboardApi.updateInquiry(id, updates),
                'Inquiry status updated.'
              )}
            />
          )}
        </div>
      </main>
    </div>
  );
}
