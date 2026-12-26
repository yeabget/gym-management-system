import React, { useEffect, useRef, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { api, dashboardApi } from '../api';
import sweatboxLogo from '../assets/logo.jfif';
import './dashboard.css';

function MemberAuth({ onSubmit, error, busy, paymentNotice }) {
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    password: ''
  });
  const registering = mode === 'register';

  const submit = (event) => {
    event.preventDefault();
    onSubmit(mode, form);
  };

  return (
    <div className="dashboard-auth">
      <a className="dashboard-brand" href="/">SWEAT<span>BOX</span></a>
      <div className="dashboard-auth-card">
        <p className="dashboard-eyebrow">MEMBER PORTAL</p>
        <h1>{registering ? 'Create your account' : 'Welcome back'}</h1>
        <p className="dashboard-muted">
          {registering
            ? 'Create an account to see your membership and registration details.'
            : 'Sign in to view your SweatBox membership information.'}
        </p>
        {paymentNotice && <p className="dashboard-alert success" role="status">{paymentNotice}</p>}
        <div className="dashboard-auth-toggle" role="tablist" aria-label="Member account">
          <button
            type="button"
            className={!registering ? 'active' : ''}
            role="tab"
            aria-selected={!registering}
            onClick={() => { setMode('login'); }}
          >
            Sign in
          </button>
          <button
            type="button"
            className={registering ? 'active' : ''}
            role="tab"
            aria-selected={registering}
            onClick={() => { setMode('register'); }}
          >
            Create account
          </button>
        </div>
        <form className="dashboard-form" onSubmit={submit}>
          {registering && (
            <>
              <label>
                Full name
                <input
                  autoComplete="name"
                  value={form.fullName}
                  onChange={(event) => setForm({ ...form, fullName: event.target.value })}
                  required
                />
              </label>
              <label>
                Phone number
                <input
                  type="tel"
                  autoComplete="tel"
                  value={form.phone}
                  onChange={(event) => setForm({ ...form, phone: event.target.value })}
                  required
                />
              </label>
            </>
          )}
          <label>
            Email
            <input
              type="email"
              autoComplete="email"
              value={form.email}
              onChange={(event) => setForm({ ...form, email: event.target.value })}
              required
            />
          </label>
          <label>
            Password
            <input
              type="password"
              autoComplete={registering ? 'new-password' : 'current-password'}
              minLength={registering ? 10 : undefined}
              value={form.password}
              onChange={(event) => setForm({ ...form, password: event.target.value })}
              required
            />
            {registering && <small>Use at least 10 characters.</small>}
          </label>
          {error && <p className="dashboard-alert error" role="alert">{error}</p>}
          <button className="dashboard-button primary full" disabled={busy}>
            {busy ? 'Please wait…' : registering ? 'Create member account' : 'Sign in'}
          </button>
        </form>
        <p className="dashboard-account-note">
          Existing registrations are linked to your member account by gym staff. Contact your branch if you don’t see one here.
        </p>
        <a className="dashboard-text-link" href="/">Back to SweatBox website</a>
      </div>
    </div>
  );
}

const formatDate = (date) =>
  date ? new Date(date).toLocaleDateString() : '—';

const isUpcoming = (registration) => {
  if (['CANCELLED', 'FROZEN', 'EXPIRED'].includes(registration.membershipStatus || registration.status)) return false;
  if (registration.status === 'PENDING' || registration.membershipStatus === 'UPCOMING') return true;
  const startDate = new Date(registration.startDate);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return registration.status === 'CONFIRMED' && startDate >= today;
};

const paymentMethodLabel = (method) =>
  ({
    telebirr: 'Telebirr',
    cbe: 'CBE Birr',
    cash: 'Cash',
    bank_transfer: 'Bank transfer',
    mobile_money: 'Mobile money',
    chapa: 'Chapa',
    other: 'Other'
  }[method] ?? method ?? '—');

const money = (amount) => `${Number(amount || 0).toLocaleString()} ETB`;
const priceAsNumber = (price) => {
  const amount = Number(String(price || '0').replace(/,/g, ''));
  return Number.isFinite(amount) ? amount : 0;
};
const registrationBalance = (registration) =>
  Math.max(0, priceAsNumber(registration.price) - Number(registration.amountPaid || 0));
const escapeHtml = (value) => String(value ?? '').replace(/[&<>"']/g, (character) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[character]));

function printMemberPaymentReceipt(payment) {
  const receiptWindow = window.open('', '_blank', 'width=800,height=700');
  if (!receiptWindow) return false;
  const registration = payment.registration || {};
  const member = payment.member || {};
  const logoUrl = new URL(sweatboxLogo, window.location.href).href;
  const content = `<!doctype html><html><head><title>Receipt ${escapeHtml(payment.receiptNumber)}</title>
    <style>body{font:16px Arial,sans-serif;color:#222;margin:40px auto;max-width:640px}
    header{text-align:center;border-bottom:2px solid #e86f4b;padding-bottom:20px}
    header img{max-height:64px;max-width:180px;object-fit:contain}.row{display:flex;justify-content:space-between;
    gap:20px;border-bottom:1px solid #ddd;padding:12px 0}.amount{font-size:24px;font-weight:bold}
    footer{margin-top:28px;text-align:center;color:#666}@media print{button{display:none}}</style></head>
    <body><header><img src="${escapeHtml(logoUrl)}" alt="SweatBox logo"><h1>SWEATBOX</h1>
    <p>PAYMENT RECEIPT</p><small>${escapeHtml(payment.receiptNumber || '—')}</small></header>
    <div class="row"><span>Member</span><strong>${escapeHtml(member.fullName || registration.fullName || 'Member')}</strong></div>
    <div class="row"><span>Membership</span><strong>${escapeHtml(registration.planName || payment.description || 'Membership')}</strong></div>
    <div class="row"><span>Payment date</span><strong>${escapeHtml(formatDate(payment.paymentDate))}</strong></div>
    <div class="row"><span>Method</span><strong>${escapeHtml(payment.method || '—')}</strong></div>
    <div class="row"><span>Transaction reference</span><strong>${escapeHtml(payment.transactionReference || '—')}</strong></div>
    <div class="row"><span>Amount paid</span><strong class="amount">${escapeHtml(money(payment.amount))}</strong></div>
    <div class="row"><span>Remaining balance</span><strong>${escapeHtml(money(payment.balanceAfter ?? registrationBalance(registration)))}</strong></div>
    <footer>Thank you for choosing SweatBox.</footer>
    <script>window.onload=()=>window.print()</script></body></html>`;
  receiptWindow.document.write(content);
  receiptWindow.document.close();
  return true;
}

const getRenewalDate = (registration) => {
  if (!registration.endDate) return null;
  const endDate = new Date(registration.endDate);
  return Number.isNaN(endDate.getTime()) ? null : endDate;
};

const daysFromToday = (date) => {
  const today = new Date();
  const todayUtc = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());
  const dueUtc = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
  return Math.round((dueUtc - todayUtc) / 86400000);
};

function MemberOverview({
  activeView,
  profile, registrations, plans, plansError, attendanceToken, attendanceError,
  payments, pendingCheckouts, billingError, attendanceHistory, attendanceHistoryError,
  fitnessData, fitnessError, trainerData, trainerError,
  onRequestMembershipChange, onStartPayment, onAddProgress, onAddGoal, onUpdateGoal,
  onRequestTraining
}) {
  const [selectedRegistration, setSelectedRegistration] = useState(null);
  const confirmed = registrations.filter((item) =>
    item.registrationType !== 'DAY_PASS' &&
    (item.membershipStatus || item.status) === 'ACTIVE'
  ).length;
  const pending = registrations.filter((item) => item.status === 'PENDING').length;
  const upcoming = registrations.filter(isUpcoming).sort(
    (first, second) => new Date(first.startDate) - new Date(second.startDate)
  );
  const recent = [...registrations]
    .sort((first, second) => new Date(second.createdAt) - new Date(first.createdAt))
    .slice(0, 5);
  const renewalMembership = [...registrations]
    .filter((item) =>
      item.registrationType !== 'DAY_PASS' &&
      ['ACTIVE', 'EXPIRED'].includes(item.membershipStatus) &&
      getRenewalDate(item)
    )
    .sort((first, second) => getRenewalDate(first) - getRenewalDate(second))[0];
  const nextPayment = renewalMembership
    ? {
        registration: renewalMembership,
        dueDate: getRenewalDate(renewalMembership),
        daysRemaining: daysFromToday(getRenewalDate(renewalMembership))
      }
    : null;
  const selected = registrations.find((item) => item._id === selectedRegistration);

  if (activeView === 'membership') {
    return (
      <div className="dashboard-content-stack">
        <div className="dashboard-page-heading">
          <div><p className="dashboard-eyebrow">SUBSCRIPTIONS</p><h2>My Membership</h2><p className="dashboard-muted">Review your plans, dates, renewals, and membership requests.</p></div>
        </div>
        <MembershipManagement registrations={registrations} plans={plans} plansError={plansError} onRequest={onRequestMembershipChange} />
      </div>
    );
  }
  if (activeView === 'payments') {
    return (
      <div className="dashboard-content-stack">
        <div className="dashboard-page-heading">
          <div><p className="dashboard-eyebrow">ACCOUNT</p><h2>Payments &amp; Billing</h2><p className="dashboard-muted">Review balances, payments, refunds, and receipts.</p></div>
        </div>
        <MemberBilling registrations={registrations} payments={payments} pendingCheckouts={pendingCheckouts} error={billingError} onStartPayment={onStartPayment} />
      </div>
    );
  }
  if (activeView === 'attendance') {
    return (
      <div className="dashboard-content-stack">
        <div className="dashboard-page-heading">
          <div><p className="dashboard-eyebrow">GYM VISITS</p><h2>Attendance History</h2><p className="dashboard-muted">Track your check-ins, visit totals, and attendance trends.</p></div>
        </div>
        <MemberAttendanceHistory attendanceHistory={attendanceHistory} error={attendanceHistoryError} />
      </div>
    );
  }
  if (activeView === 'fitness') {
    return (
      <div className="dashboard-content-stack">
        <MemberFitnessTracking
          fitnessData={fitnessData}
          error={fitnessError}
          onAddProgress={onAddProgress}
          onAddGoal={onAddGoal}
          onUpdateGoal={onUpdateGoal}
        />
      </div>
    );
  }
  if (activeView === 'trainer') {
    return (
      <div className="dashboard-content-stack">
        <MemberTrainerInformation trainerData={trainerData} error={trainerError} onRequest={onRequestTraining} />
      </div>
    );
  }

  return (
    <>
      <div className="dashboard-page-heading">
        <div>
          <p className="dashboard-eyebrow">MEMBER PORTAL</p>
          <h1>Hi, {profile.fullName?.split(' ')[0]}</h1>
          <p className="dashboard-muted">Your membership status, end dates, and renewal options.</p>
        </div>
        <a className="dashboard-button primary" href="/#membership">Browse membership plans</a>
      </div>

      <div className="dashboard-stat-grid member-stat-grid">
        <article className="dashboard-stat-card">
          <span className="dashboard-stat-icon">▤</span>
          <p>Linked registrations</p><strong>{registrations.length}</strong>
        </article>
        <article className="dashboard-stat-card">
          <span className="dashboard-stat-icon">✓</span>
          <p>Active memberships</p><strong>{confirmed}</strong>
        </article>
        <article className="dashboard-stat-card">
          <span className="dashboard-stat-icon">◷</span>
          <p>Awaiting confirmation</p><strong>{pending}</strong>
        </article>
        <article className="dashboard-stat-card">
          <span className="dashboard-stat-icon">＄</span>
          <p>Days until membership ends</p>
          <strong>{nextPayment ? Math.max(0, nextPayment.daysRemaining) : '—'}</strong>
          {nextPayment && (
            <span className="dashboard-stat-meta">
              {nextPayment.daysRemaining < 0
                ? `${Math.abs(nextPayment.daysRemaining)} days overdue`
                : nextPayment.daysRemaining === 0
                  ? 'Ends today'
                  : 'days left'}
            </span>
          )}
        </article>
      </div>

      <section className="dashboard-panel dashboard-renewal-panel">
        <div className="dashboard-panel-heading">
          <div><p className="dashboard-eyebrow">MEMBERSHIP RENEWAL</p><h2>Membership expiry</h2></div>
          {nextPayment && (
            <span className={`dashboard-badge ${nextPayment.daysRemaining < 0 ? 'cancelled' : 'confirmed'}`}>
              {nextPayment.daysRemaining < 0
                ? `EXPIRED ${Math.abs(nextPayment.daysRemaining)}D`
                : nextPayment.daysRemaining === 0
                  ? 'ENDS TODAY'
                  : `${nextPayment.daysRemaining} DAYS LEFT`}
            </span>
          )}
        </div>
        {nextPayment ? (
          <div className="dashboard-renewal-content">
            <div>
              <strong>{nextPayment.registration.planName}</strong>
              <span>{nextPayment.registration.duration} · {nextPayment.registration.price} ETB</span>
            </div>
            <p>
              {nextPayment.daysRemaining < 0
                ? `Membership expired on ${formatDate(nextPayment.dueDate)}.`
                : `Membership ends on ${formatDate(nextPayment.dueDate)}.`}
            </p>
            <a className="dashboard-button secondary" href="/#membership">Renew membership</a>
            <small>Renewal creates a new membership registration and checkout.</small>
          </div>
        ) : (
          <div className="dashboard-renewal-empty">
            <p>No active or expired membership is linked to your account.</p>
            <span>One-time day passes do not have membership expiry alerts.</span>
          </div>
        )}
      </section>

      <div className="dashboard-member-feature-grid">
        <section className="dashboard-panel">
          <div className="dashboard-panel-heading">
            <div><p className="dashboard-eyebrow">MEMBERSHIP RENEWAL</p><h2>Renewal timing</h2></div>
          </div>
          <p className="dashboard-muted">
            {nextPayment
              ? `${nextPayment.registration.planName} membership ends on ${formatDate(nextPayment.dueDate)}.`
              : 'No membership end date is available for your account.'}
          </p>
          <p className="dashboard-feature-note">Renew by selecting a membership plan and completing a new checkout.</p>
          <a className="dashboard-button secondary" href="/#membership">Renew membership</a>
        </section>

        <section className="dashboard-panel">
          <div className="dashboard-panel-heading">
            <div><p className="dashboard-eyebrow">GYM ACCESS</p><h2>Attendance QR</h2></div>
          </div>
          <div className="dashboard-member-attendance-qr">
            {attendanceToken ? (
              <>
                <QRCodeSVG value={attendanceToken} size={156} />
                <div>
                  <strong>{profile.memberId}</strong>
                  <span>Show this code at reception to check in or check out.</span>
                </div>
              </>
            ) : (
              <p className="dashboard-feature-note">{attendanceError || 'Loading your attendance QR…'}</p>
            )}
          </div>
          <p className="dashboard-feature-note">Check-ins require an active membership or a day pass valid today.</p>
        </section>
      </div>

      <section className="dashboard-panel dashboard-member-queue">
        <div className="dashboard-panel-heading">
          <div><p className="dashboard-eyebrow">WHAT NEEDS YOUR ATTENTION</p><h2>Upcoming & pending</h2></div>
          <span className="dashboard-muted">{upcoming.length} items</span>
        </div>
        {upcoming.length ? (
          <div className="dashboard-queue-list">
            {upcoming.map((registration) => (
              <article className="dashboard-queue-item" key={registration._id}>
                <span className="dashboard-queue-date">{formatDate(registration.startDate)}</span>
                <div className="dashboard-queue-copy">
                  <div className="dashboard-queue-title">
                    <h3>{registration.planName}</h3>
                    <span className={`dashboard-badge ${(registration.membershipStatus || registration.status).toLowerCase()}`}>
                      {registration.membershipStatus || registration.status}
                    </span>
                  </div>
                  <p>{registration.branch} · {registration.duration}</p>
                  <small>
                    {registration.status === 'PENDING'
                      ? 'Waiting for the gym to confirm your registration.'
                      : 'Your confirmed start date is coming up.'}
                  </small>
                </div>
                <div className="dashboard-queue-actions">
                  <button className="dashboard-text-button" onClick={() => setSelectedRegistration(registration._id)}>
                    View details
                  </button>
                  {registration.status === 'PENDING' && <a href="/#contact">Contact branch</a>}
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="dashboard-queue-empty">
            <p>No upcoming starts or pending registrations.</p>
            <a className="dashboard-button secondary" href="/#membership">Choose a membership</a>
          </div>
        )}
      </section>

      <div className="dashboard-member-lower-grid">
        <section className="dashboard-panel">
          <div className="dashboard-panel-heading">
            <div><p className="dashboard-eyebrow">RECENT HISTORY</p><h2>Recent activity</h2></div>
            <span className="dashboard-muted">Latest {recent.length}</span>
          </div>
          {recent.length ? (
            <div className="dashboard-activity-list">
              {recent.map((registration) => (
                <article className="dashboard-activity-item" key={registration._id}>
                  <span className={`dashboard-activity-mark ${(registration.membershipStatus || registration.status).toLowerCase()}`}>•</span>
                  <div className="dashboard-activity-copy">
                    <strong>
                      {(registration.membershipStatus || registration.status) === 'ACTIVE'
                        ? 'Registration confirmed'
                        : (registration.membershipStatus || registration.status) === 'CANCELLED'
                          ? 'Registration cancelled'
                          : (registration.membershipStatus || registration.status) === 'EXPIRED'
                            ? 'Membership expired'
                            : (registration.membershipStatus || registration.status) === 'FROZEN'
                              ? 'Membership frozen'
                          : 'Registration submitted'}
                    </strong>
                    <span>
                      {registration.planName} · {formatDate(
                        registration.status === 'PENDING'
                          ? registration.createdAt
                          : registration.updatedAt ?? registration.createdAt
                      )}
                    </span>
                  </div>
                  <button
                    className="dashboard-text-button"
                    onClick={() => setSelectedRegistration(registration._id)}
                  >
                    Details
                  </button>
                </article>
              ))}
            </div>
          ) : (
            <div className="dashboard-member-empty">
              <span aria-hidden="true">◈</span>
              <h3>No membership history yet</h3>
              <p>Once a registration is linked to your account, its status and details will appear here.</p>
              <a className="dashboard-button secondary" href="/#membership">Browse plans</a>
            </div>
          )}
        </section>

      </div>

      {selected && (
        <section className="dashboard-panel dashboard-registration-detail" aria-live="polite">
          <div className="dashboard-panel-heading">
            <div><p className="dashboard-eyebrow">REGISTRATION DETAILS</p><h2>{selected.planName}</h2></div>
            <button className="dashboard-text-button" onClick={() => setSelectedRegistration(null)}>Close details</button>
          </div>
          <dl>
            <div><dt>Status</dt><dd><span className={`dashboard-badge ${(selected.membershipStatus || selected.status).toLowerCase()}`}>{selected.membershipStatus || selected.status}</span></dd></div>
            <div><dt>Start date</dt><dd>{formatDate(selected.startDate)}</dd></div>
            <div><dt>End date</dt><dd>{formatDate(selected.endDate)}</dd></div>
            <div><dt>Branch</dt><dd>{selected.branch}</dd></div>
            <div><dt>Duration</dt><dd>{selected.duration}</dd></div>
            <div><dt>Registration amount</dt><dd>{selected.price} ETB</dd></div>
            <div><dt>Selected payment method</dt><dd>{paymentMethodLabel(selected.paymentMethod)}</dd></div>
          </dl>
        </section>
      )}
    </>
  );
}

function MembershipManagement({ registrations, plans, plansError, onRequest }) {
  const [requestForm, setRequestForm] = useState(null);
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);
  const [requestError, setRequestError] = useState('');
  const memberships = registrations.filter((registration) =>
    registration.registrationType !== 'DAY_PASS'
  );
  const submitRequest = async (event) => {
    event.preventDefault();
    if (!requestForm) return;
    setBusy(true);
    setRequestError('');
    try {
      await onRequest({
        registrationId: requestForm.registrationId,
        requestType: requestForm.requestType,
        reason
      });
      setRequestForm(null);
      setReason('');
    } catch (error) {
      setRequestError(error.message || 'Unable to submit your membership request.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <section className="dashboard-panel dashboard-member-memberships">
        <div className="dashboard-panel-heading">
          <div><p className="dashboard-eyebrow">SUBSCRIPTIONS</p><h2>Memberships &amp; history</h2></div>
          <a className="dashboard-button secondary" href="/#membership">Renew or browse plans</a>
        </div>
        {memberships.length ? (
          <div className="member-membership-list">
            {memberships.map((registration) => {
              const status = registration.membershipStatus || registration.status;
              const requestHistory = registration.membershipRequests || [];
              const pendingRequest = requestHistory.find((request) => request.status === 'PENDING');
              const latestRequest = [...requestHistory].sort(
                (first, second) => new Date(second.requestedAt) - new Date(first.requestedAt)
              )[0];
              const endDate = getRenewalDate(registration);
              const daysRemaining = endDate ? daysFromToday(endDate) : null;
              const canCancel = ['ACTIVE', 'FROZEN'].includes(status);
              const canFreeze = status === 'ACTIVE';
              const isRequesting = requestForm?.registrationId === registration._id;
              return (
                <article className="member-membership-card" key={registration._id}>
                  <div className="member-membership-heading">
                    <div>
                      <h3>{registration.planName}</h3>
                      <span>{registration.duration} · {registration.branch}</span>
                    </div>
                    <span className={`dashboard-badge ${status.toLowerCase()}`}>{status === 'FROZEN' ? 'PAUSED' : status}</span>
                  </div>
                  <dl className="member-membership-details">
                    <div><dt>Start date</dt><dd>{formatDate(registration.startDate)}</dd></div>
                    <div><dt>Expires</dt><dd>{formatDate(registration.endDate)}</dd></div>
                    <div><dt>Days remaining</dt><dd>{daysRemaining === null ? '—' : Math.max(0, daysRemaining)}</dd></div>
                    <div><dt>Plan price</dt><dd>{registration.price} ETB</dd></div>
                  </dl>
                  {latestRequest && (
                    <div className="member-membership-request-status">
                      <span className={`dashboard-badge ${latestRequest.status.toLowerCase()}`}>
                        {latestRequest.requestType === 'FREEZE' ? 'PAUSE' : 'CANCELLATION'} · {latestRequest.status}
                      </span>
                      {latestRequest.adminNote && <small>{latestRequest.adminNote}</small>}
                    </div>
                  )}
                  {pendingRequest ? (
                    <p className="dashboard-help">Your {pendingRequest.requestType === 'FREEZE' ? 'pause' : 'cancellation'} request is awaiting gym review.</p>
                  ) : (
                    <div className="member-membership-actions">
                      {canFreeze && (
                        <button
                          className="dashboard-button secondary"
                          onClick={() => { setRequestError(''); setRequestForm({ registrationId: registration._id, requestType: 'FREEZE' }); }}
                        >Request pause</button>
                      )}
                      {canCancel && (
                        <button
                          className="dashboard-button danger"
                          onClick={() => { setRequestError(''); setRequestForm({ registrationId: registration._id, requestType: 'CANCELLATION' }); }}
                        >Request cancellation</button>
                      )}
                    </div>
                  )}
                  {isRequesting && (
                    <form className="dashboard-form membership-request-form" onSubmit={submitRequest}>
                      <label>
                        Reason for {requestForm.requestType === 'FREEZE' ? 'pausing' : 'cancelling'}
                        <textarea value={reason} onChange={(event) => setReason(event.target.value)} minLength={3} maxLength={500} rows="3" required />
                      </label>
                      {requestError && <p className="dashboard-alert error" role="alert">{requestError}</p>}
                      <div className="member-membership-actions">
                        <button className="dashboard-button primary" disabled={busy}>{busy ? 'Sending…' : 'Submit request'}</button>
                        <button type="button" className="dashboard-button secondary" disabled={busy} onClick={() => { setRequestForm(null); setReason(''); }}>Keep membership</button>
                      </div>
                    </form>
                  )}
                  <a className="dashboard-text-button member-membership-renew" href="/#membership">Renew this plan</a>
                </article>
              );
            })}
          </div>
        ) : (
          <p className="dashboard-empty">No membership history is linked to your account yet. Choose a plan to get started.</p>
        )}
      </section>

      <section className="dashboard-panel dashboard-member-plans">
        <div className="dashboard-panel-heading">
          <div><p className="dashboard-eyebrow">AVAILABLE PLANS</p><h2>Membership packages</h2></div>
          <a className="dashboard-text-link" href="/#membership">Continue to registration</a>
        </div>
        {plansError && <p className="dashboard-feature-note">{plansError}</p>}
        {plans.length ? (
          <div className="member-plan-list">
            {plans.map((plan) => (
              <article className="member-plan-card" key={plan._id || plan.id}>
                <h3>{plan.name}</h3>
                {plan.note && <p>{plan.note}</p>}
                <div>{plan.periods?.length
                  ? plan.periods.map((period) => (
                    <span key={`${plan.id}-${period.duration}`}>{period.duration} · {period.price} ETB</span>
                  ))
                  : <span>{plan.price} ETB</span>}
                </div>
              </article>
            ))}
          </div>
        ) : !plansError ? <p className="dashboard-empty">No membership plans are currently available.</p> : null}
      </section>
    </>
  );
}

function MemberBilling({ registrations, payments, pendingCheckouts, error, onStartPayment }) {
  const [paymentAmounts, setPaymentAmounts] = useState({});
  const [busyId, setBusyId] = useState('');
  const [actionError, setActionError] = useState('');
  const [receiptError, setReceiptError] = useState('');
  const memberships = registrations.filter((registration) =>
    registration.registrationType !== 'DAY_PASS'
  );
  const totalFees = memberships.reduce((total, registration) =>
    total + priceAsNumber(registration.price), 0);
  const totalPaid = memberships.reduce((total, registration) =>
    total + Number(registration.amountPaid || 0), 0);
  const totalBalance = memberships.reduce((total, registration) =>
    total + registrationBalance(registration), 0);
  const checkoutByRegistration = new Map(pendingCheckouts.map((checkout) => [
    String(checkout.registration),
    checkout
  ]));

  const submitPayment = async (event, registration) => {
    event.preventDefault();
    setBusyId(registration._id);
    setActionError('');
    try {
      await onStartPayment({
        registrationId: registration._id,
        amount: Number(paymentAmounts[registration._id] ?? registrationBalance(registration))
      });
    } catch (paymentError) {
      setActionError(paymentError.message || 'Unable to start the online payment.');
    } finally {
      setBusyId('');
    }
  };

  return (
    <section className="dashboard-panel dashboard-member-billing">
      <div className="dashboard-panel-heading">
        <div><p className="dashboard-eyebrow">PAYMENTS</p><h2>Payment &amp; billing</h2></div>
      </div>
      {error && <p className="dashboard-alert error" role="alert">{error}</p>}
      {actionError && <p className="dashboard-alert error" role="alert">{actionError}</p>}
      {receiptError && <p className="dashboard-alert error" role="alert">{receiptError}</p>}
      <div className="dashboard-stat-grid member-billing-stat-grid">
        <article className="dashboard-stat-card"><p>Membership fees</p><strong>{money(totalFees)}</strong></article>
        <article className="dashboard-stat-card"><p>Paid</p><strong>{money(totalPaid)}</strong></article>
        <article className="dashboard-stat-card"><p>Outstanding</p><strong>{money(totalBalance)}</strong></article>
      </div>

      <div className="dashboard-member-invoices">
        {memberships.length ? memberships.map((registration) => {
          const balance = registrationBalance(registration);
          const checkout = checkoutByRegistration.get(String(registration._id));
          const canPay = balance > 0 && registration.status !== 'CANCELLED';
          return (
            <article className="dashboard-member-invoice" key={registration._id}>
              <div className="dashboard-member-invoice-heading">
                <div>
                  <strong>{registration.planName}</strong>
                  <span>{registration.duration} · {formatDate(registration.createdAt)}</span>
                </div>
                <span className={`dashboard-badge ${(registration.paymentStatus || 'PENDING').toLowerCase()}`}>
                  {registration.paymentStatus || 'PENDING'}
                </span>
              </div>
              <dl>
                <div><dt>Membership fee</dt><dd>{money(priceAsNumber(registration.price))}</dd></div>
                <div><dt>Paid</dt><dd>{money(registration.amountPaid)}</dd></div>
                <div><dt>Balance</dt><dd>{money(balance)}</dd></div>
              </dl>
              {canPay && checkout ? (
                <div className="dashboard-member-checkout">
                  <span>A checkout for {money(checkout.amount)} is open. Finish it to update your balance.</span>
                  {checkout.checkoutUrl ? (
                    <a className="dashboard-button primary" href={checkout.checkoutUrl}>Continue checkout</a>
                  ) : checkout.original ? (
                    <span>Checkout link unavailable. Contact your branch before making another payment.</span>
                  ) : <button className="dashboard-button primary" disabled>Checkout preparing…</button>}
                </div>
              ) : canPay ? (
                <form className="dashboard-member-checkout" onSubmit={(event) => submitPayment(event, registration)}>
                  <label>
                    Amount to pay (ETB)
                    <input
                      type="number"
                      min="1"
                      max={balance}
                      step="0.01"
                      value={paymentAmounts[registration._id] ?? balance.toFixed(2)}
                      onChange={(event) => setPaymentAmounts({
                        ...paymentAmounts,
                        [registration._id]: event.target.value
                      })}
                      required
                    />
                  </label>
                  <button className="dashboard-button primary" disabled={busyId === registration._id}>
                    {busyId === registration._id ? 'Preparing…' : 'Pay with Telebirr through Chapa'}
                  </button>
                </form>
              ) : null}
            </article>
          );
        }) : <p className="dashboard-empty">No membership billing records are linked to your account.</p>}
      </div>

      <div className="dashboard-panel-heading dashboard-member-payment-heading">
        <div><p className="dashboard-eyebrow">TRANSACTIONS</p><h3>Payment history</h3></div>
        <span className="dashboard-muted">{payments.length} records</span>
      </div>
      {payments.length ? (
        <div className="dashboard-table-wrap">
          <table className="dashboard-table">
            <thead><tr><th>Payment date</th><th>Membership</th><th>Method / reference</th><th>Type</th><th>Amount</th><th>Receipt</th></tr></thead>
            <tbody>
              {payments.map((payment) => (
                <tr key={payment._id}>
                  <td>{formatDate(payment.paymentDate)}</td>
                  <td>
                    <strong>{payment.registration?.planName || payment.description || 'Membership'}</strong>
                    {payment.type === 'REFUND' && (
                      <span>{payment.refundReason || payment.description} · approved by {payment.approvedBy || 'Gym admin'}</span>
                    )}
                  </td>
                  <td><strong>{paymentMethodLabel(payment.method)}</strong><span>{payment.transactionReference || '—'}</span></td>
                  <td><span className={`dashboard-badge ${payment.type === 'REFUND' ? 'cancelled' : 'paid'}`}>{payment.type}</span></td>
                  <td>{payment.type === 'REFUND' ? '−' : ''}{money(payment.amount)}</td>
                  <td>
                    {payment.type === 'PAYMENT' && (
                      <button
                        className="dashboard-text-button"
                        onClick={() => {
                          setReceiptError('');
                          if (!printMemberPaymentReceipt(payment)) {
                            setReceiptError('Allow pop-ups to open and save your payment receipt as a PDF.');
                          }
                        }}
                      >Print / save receipt PDF</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : <p className="dashboard-empty">No payment transactions have been recorded yet.</p>}
      <p className="dashboard-help">Online payments are processed securely by Chapa. Use your browser’s print dialog to save receipts as PDF.</p>
    </section>
  );
}

const attendanceBranchNames = {
  bole: 'Bole',
  bisrate: 'Bisrate Gebriel / Sarbet',
  summit: 'Summit'
};
const formatAttendanceDateTime = (value) => value
  ? new Intl.DateTimeFormat(undefined, {
      dateStyle: 'medium',
      timeStyle: 'short',
      timeZone: 'Africa/Addis_Ababa'
    }).format(new Date(value))
  : '—';

function MemberAttendanceHistory({ attendanceHistory, error }) {
  const stats = attendanceHistory?.stats || {};
  const records = attendanceHistory?.records || [];

  return (
    <section className="dashboard-panel dashboard-member-attendance-history">
      <div className="dashboard-panel-heading">
        <div><p className="dashboard-eyebrow">VISIT TRACKER</p><h2>Attendance history</h2></div>
        <span className="dashboard-muted">Times shown in Addis Ababa time</span>
      </div>
      {error && <p className="dashboard-alert error" role="alert">{error}</p>}
      <div className="dashboard-stat-grid member-attendance-stat-grid">
        <article className="dashboard-stat-card"><p>Total gym visits</p><strong>{stats.totalVisits ?? '—'}</strong></article>
        <article className="dashboard-stat-card"><p>This week</p><strong>{stats.weeklyVisits ?? '—'}</strong></article>
        <article className="dashboard-stat-card"><p>This month</p><strong>{stats.monthlyVisits ?? '—'}</strong></article>
      </div>
      {records.length ? (
        <div className="dashboard-table-wrap">
          <table className="dashboard-table">
            <thead><tr><th>Check-in</th><th>Branch</th><th>Check-out</th><th>Check-in method</th><th>Status</th></tr></thead>
            <tbody>
              {records.map((record) => (
                <tr key={record._id}>
                  <td>{formatAttendanceDateTime(record.checkInAt)}</td>
                  <td>{attendanceBranchNames[record.branchKey] || record.branchKey}</td>
                  <td>{record.checkOutAt ? formatAttendanceDateTime(record.checkOutAt) : 'Still checked in'}</td>
                  <td>{record.checkInMethod || '—'}</td>
                  <td><span className={`dashboard-badge ${record.open ? 'active' : 'confirmed'}`}>{record.open ? 'CHECKED IN' : 'COMPLETE'}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : !error && <p className="dashboard-empty">No gym visits have been recorded for your account yet.</p>}
      <p className="dashboard-help">Showing your 200 most recent visits.</p>
    </section>
  );
}

const fitnessDateValue = () => {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
};
const formatFitnessDate = (value) => value
  ? new Intl.DateTimeFormat(undefined, {
      dateStyle: 'medium',
      timeZone: 'Africa/Addis_Ababa'
    }).format(new Date(value))
  : '—';

function FitnessProgressChart({ records, field, title, unit, color }) {
  const points = records
    .filter((record) => record[field] !== undefined && record[field] !== null && Number.isFinite(Number(record[field])))
    .sort((first, second) => new Date(first.recordedAt) - new Date(second.recordedAt))
    .slice(-40);
  if (!points.length) {
    return <div className="fitness-chart-empty"><h3>{title}</h3><p>Record this measurement to see your progress chart.</p></div>;
  }

  const values = points.map((record) => Number(record[field]));
  const low = Math.min(...values);
  const high = Math.max(...values);
  const padding = high === low ? Math.max(1, Math.abs(high) * 0.1) : (high - low) * 0.12;
  const min = low - padding;
  const max = high + padding;
  const coordinates = points.map((record, index) => ({
    record,
    value: Number(record[field]),
    x: points.length === 1 ? 360 : 40 + (index / (points.length - 1)) * 640,
    y: 190 - ((Number(record[field]) - min) / (max - min)) * 145
  }));
  const polyline = coordinates.map((point) => `${point.x},${point.y}`).join(' ');

  return (
    <div className="fitness-chart">
      <h3>{title}</h3>
      <svg viewBox="0 0 720 230" role="img" aria-label={`${title} over time`}>
        <line x1="40" y1="190" x2="680" y2="190" />
        <line x1="40" y1="45" x2="40" y2="190" />
        <polyline points={polyline} style={{ stroke: color }} />
        {coordinates.map((point) => (
          <circle key={point.record._id} cx={point.x} cy={point.y} r="4" style={{ fill: color }}>
            <title>{`${formatFitnessDate(point.record.recordedAt)}: ${point.value} ${unit}`}</title>
          </circle>
        ))}
        <text x="40" y="216">{formatFitnessDate(points[0].recordedAt)}</text>
        {points.length > 1 && <text x="680" y="216" textAnchor="end">{formatFitnessDate(points[points.length - 1].recordedAt)}</text>}
        <text x="10" y="48">{max.toFixed(1)}</text>
        <text x="10" y="190">{min.toFixed(1)}</text>
      </svg>
      <span>{unit}</span>
    </div>
  );
}

function MemberFitnessTracking({ fitnessData, error, onAddProgress, onAddGoal, onUpdateGoal }) {
  const [progressForm, setProgressForm] = useState({
    recordedAt: fitnessDateValue(),
    weightKg: '',
    heightCm: '',
    chestCm: '',
    waistCm: '',
    hipsCm: '',
    armCm: '',
    thighCm: '',
    notes: ''
  });
  const [goalForm, setGoalForm] = useState({
    title: '',
    description: '',
    targetValue: '',
    targetUnit: '',
    targetDate: ''
  });
  const [formError, setFormError] = useState('');
  const [busy, setBusy] = useState(false);
  const [busyGoalId, setBusyGoalId] = useState('');
  const progress = fitnessData?.progress || [];
  const goals = fitnessData?.goals || [];
  const assessments = fitnessData?.assessments || [];
  const latestWeight = progress.find((entry) => entry.weightKg !== undefined);
  const latestBmi = progress.find((entry) => entry.bmi !== undefined);
  const activeGoals = goals.filter((goal) => goal.status === 'ACTIVE').length;

  const submitProgress = async (event) => {
    event.preventDefault();
    setFormError('');
    const measurements = Object.fromEntries(
      ['chestCm', 'waistCm', 'hipsCm', 'armCm', 'thighCm']
        .filter((field) => progressForm[field] !== '')
        .map((field) => [field, Number(progressForm[field])])
    );
    if (!progressForm.weightKg && !progressForm.heightCm && !Object.keys(measurements).length) {
      setFormError('Add a weight, height, or at least one body measurement.');
      return;
    }

    setBusy(true);
    try {
      await onAddProgress({
        recordedAt: progressForm.recordedAt,
        ...(progressForm.weightKg && { weightKg: Number(progressForm.weightKg) }),
        ...(progressForm.heightCm && { heightCm: Number(progressForm.heightCm) }),
        bodyMeasurements: measurements,
        notes: progressForm.notes
      });
      setProgressForm({
        recordedAt: fitnessDateValue(),
        weightKg: '',
        heightCm: '',
        chestCm: '',
        waistCm: '',
        hipsCm: '',
        armCm: '',
        thighCm: '',
        notes: ''
      });
    } catch (saveError) {
      setFormError(saveError.message || 'Unable to save fitness measurements.');
    } finally {
      setBusy(false);
    }
  };

  const submitGoal = async (event) => {
    event.preventDefault();
    setFormError('');
    setBusy(true);
    try {
      await onAddGoal(goalForm);
      setGoalForm({ title: '', description: '', targetValue: '', targetUnit: '', targetDate: '' });
    } catch (saveError) {
      setFormError(saveError.message || 'Unable to save your fitness goal.');
    } finally {
      setBusy(false);
    }
  };

  const updateGoal = async (goal) => {
    setBusyGoalId(goal._id);
    setFormError('');
    try {
      await onUpdateGoal(goal._id, goal.status === 'ACTIVE' ? 'COMPLETED' : 'ACTIVE');
    } catch (updateError) {
      setFormError(updateError.message || 'Unable to update your fitness goal.');
    } finally {
      setBusyGoalId('');
    }
  };

  return (
    <section className="dashboard-panel dashboard-member-fitness">
      <div className="dashboard-panel-heading">
        <div><p className="dashboard-eyebrow">YOUR WELLNESS</p><h2>Fitness progress</h2></div>
      </div>
      {error && <p className="dashboard-alert error" role="alert">{error}</p>}
      {formError && <p className="dashboard-alert error" role="alert">{formError}</p>}
      <div className="dashboard-stat-grid fitness-summary-grid">
        <article className="dashboard-stat-card">
          <p>Latest weight</p><strong>{latestWeight ? `${latestWeight.weightKg} kg` : '—'}</strong>
        </article>
        <article className="dashboard-stat-card">
          <p>Latest BMI</p><strong>{latestBmi ? latestBmi.bmi : '—'}</strong>
          <span className="dashboard-stat-meta">Optional estimate</span>
        </article>
        <article className="dashboard-stat-card">
          <p>Active goals</p><strong>{activeGoals}</strong>
        </article>
      </div>
      <div className="fitness-chart-grid">
        <FitnessProgressChart records={progress} field="weightKg" title="Weight" unit="kg" color="#e86f4b" />
        <FitnessProgressChart records={progress} field="bmi" title="BMI" unit="kg/m²" color="#7cb9f2" />
      </div>

      <div className="fitness-workspace-grid">
        <form className="dashboard-form fitness-form" onSubmit={submitProgress}>
          <div><p className="dashboard-eyebrow">MEASUREMENTS</p><h3>Record progress</h3></div>
          <label>Record date<input type="date" value={progressForm.recordedAt} max={fitnessDateValue()} onChange={(event) => setProgressForm({ ...progressForm, recordedAt: event.target.value })} required /></label>
          <div className="dashboard-form-grid">
            <label>Weight (kg)<input type="number" min="20" max="500" step="0.1" value={progressForm.weightKg} onChange={(event) => setProgressForm({ ...progressForm, weightKg: event.target.value })} /></label>
            <label>Height (cm)<input type="number" min="80" max="260" step="0.1" value={progressForm.heightCm} onChange={(event) => setProgressForm({ ...progressForm, heightCm: event.target.value })} /></label>
            <label>Chest (cm)<input type="number" min="1" max="300" step="0.1" value={progressForm.chestCm} onChange={(event) => setProgressForm({ ...progressForm, chestCm: event.target.value })} /></label>
            <label>Waist (cm)<input type="number" min="1" max="300" step="0.1" value={progressForm.waistCm} onChange={(event) => setProgressForm({ ...progressForm, waistCm: event.target.value })} /></label>
            <label>Hips (cm)<input type="number" min="1" max="300" step="0.1" value={progressForm.hipsCm} onChange={(event) => setProgressForm({ ...progressForm, hipsCm: event.target.value })} /></label>
            <label>Arm (cm)<input type="number" min="1" max="150" step="0.1" value={progressForm.armCm} onChange={(event) => setProgressForm({ ...progressForm, armCm: event.target.value })} /></label>
            <label>Thigh (cm)<input type="number" min="1" max="200" step="0.1" value={progressForm.thighCm} onChange={(event) => setProgressForm({ ...progressForm, thighCm: event.target.value })} /></label>
            <label className="wide">Notes<textarea rows="2" maxLength={1000} value={progressForm.notes} onChange={(event) => setProgressForm({ ...progressForm, notes: event.target.value })} /></label>
          </div>
          <p className="dashboard-help">BMI is calculated when a recorded or previously saved height and weight are available. It is an optional estimate, not a medical assessment.</p>
          <button className="dashboard-button primary" disabled={busy}>{busy ? 'Saving…' : 'Save measurements'}</button>
        </form>

        <form className="dashboard-form fitness-form" onSubmit={submitGoal}>
          <div><p className="dashboard-eyebrow">PERSONAL TARGETS</p><h3>Set a fitness goal</h3></div>
          <label>Goal title<input maxLength={100} value={goalForm.title} onChange={(event) => setGoalForm({ ...goalForm, title: event.target.value })} required /></label>
          <label>Description<textarea rows="2" maxLength={500} value={goalForm.description} onChange={(event) => setGoalForm({ ...goalForm, description: event.target.value })} /></label>
          <div className="dashboard-form-grid">
            <label>Target value<input type="number" min="0.01" step="0.01" value={goalForm.targetValue} onChange={(event) => setGoalForm({ ...goalForm, targetValue: event.target.value })} /></label>
            <label>Unit<input maxLength={30} placeholder="kg, reps, visits…" value={goalForm.targetUnit} onChange={(event) => setGoalForm({ ...goalForm, targetUnit: event.target.value })} /></label>
            <label className="wide">Target date<input type="date" value={goalForm.targetDate} onChange={(event) => setGoalForm({ ...goalForm, targetDate: event.target.value })} /></label>
          </div>
          <button className="dashboard-button primary" disabled={busy}>{busy ? 'Saving…' : 'Add goal'}</button>
        </form>
      </div>

      <div className="fitness-results-grid">
        <section>
          <div className="dashboard-panel-heading"><div><p className="dashboard-eyebrow">HISTORY</p><h3>Measurement records</h3></div></div>
          {progress.length ? (
            <div className="dashboard-table-wrap">
              <table className="dashboard-table">
                <thead><tr><th>Date</th><th>Weight</th><th>Height</th><th>BMI</th><th>Body measurements (cm)</th><th>Notes</th></tr></thead>
                <tbody>{progress.slice(0, 20).map((entry) => (
                  <tr key={entry._id}>
                    <td>{formatFitnessDate(entry.recordedAt)}</td>
                    <td>{entry.weightKg ? `${entry.weightKg} kg` : '—'}</td>
                    <td>{entry.heightCm ? `${entry.heightCm} cm` : '—'}</td>
                    <td>{entry.bmi ?? '—'}</td>
                    <td>{entry.bodyMeasurements
                      ? Object.entries(entry.bodyMeasurements)
                        .filter(([key]) => key.endsWith('Cm'))
                        .map(([key, value]) => `${key.replace('Cm', '')}: ${value}`)
                        .join(' · ') || '—'
                      : '—'}</td>
                    <td>{entry.notes || '—'}</td>
                  </tr>
                ))}</tbody>
              </table>
            </div>
          ) : <p className="dashboard-empty">Your fitness measurements will appear here as you record them.</p>}
        </section>
        <section>
          <div className="dashboard-panel-heading"><div><p className="dashboard-eyebrow">COACHING</p><h3>Fitness goals</h3></div></div>
          {goals.length ? (
            <div className="fitness-goal-list">
              {goals.map((goal) => (
                <article className="fitness-goal-card" key={goal._id}>
                  <div><strong>{goal.title}</strong><span className={`dashboard-badge ${goal.status === 'COMPLETED' ? 'confirmed' : 'active'}`}>{goal.status}</span></div>
                  {goal.description && <p>{goal.description}</p>}
                  {(goal.targetValue !== undefined || goal.targetDate) && (
                    <small>
                      {goal.targetValue !== undefined ? `Target: ${goal.targetValue} ${goal.targetUnit}` : ''}
                      {goal.targetValue !== undefined && goal.targetDate ? ' · ' : ''}
                      {goal.targetDate ? `By ${formatFitnessDate(goal.targetDate)}` : ''}
                    </small>
                  )}
                  <button
                    className="dashboard-text-button"
                    disabled={busyGoalId === goal._id}
                    onClick={() => updateGoal(goal)}
                  >{busyGoalId === goal._id ? 'Saving…' : goal.status === 'ACTIVE' ? 'Mark complete' : 'Reopen goal'}</button>
                </article>
              ))}
            </div>
          ) : <p className="dashboard-empty">Set a fitness goal to track your next milestone.</p>}
        </section>
      </div>

      <section className="fitness-assessment-section">
        <div className="dashboard-panel-heading"><div><p className="dashboard-eyebrow">COACH NOTES</p><h3>Trainer assessments</h3></div></div>
        {assessments.length ? (
          <div className="fitness-assessment-list">
            {assessments.map((assessment) => (
              <article className="fitness-assessment-card" key={assessment._id}>
                <div><strong>{assessment.trainer?.fullName || 'Trainer'}</strong><span>{formatFitnessDate(assessment.assessedAt)}</span></div>
                <p>{assessment.summary}</p>
                {assessment.recommendations && <blockquote>{assessment.recommendations}</blockquote>}
              </article>
            ))}
          </div>
        ) : <p className="dashboard-empty">Trainer assessments will appear here when your assigned coach records them.</p>}
      </section>
    </section>
  );
}

function MemberSettings({ profile, onBack, onSave, saving, error }) {
  const [form, setForm] = useState({
    fullName: profile.fullName,
    email: profile.email,
    phone: profile.phone,
    emergencyContact: profile.emergencyContact ?? { name: '', phone: '', relationship: '' },
    preferences: profile.preferences ?? { membershipEmails: true, gymNewsEmails: false }
  });
  const [saved, setSaved] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setSaved(false);
    const updatedProfile = await onSave(form);
    if (updatedProfile) {
      setForm({
        fullName: updatedProfile.fullName,
        email: updatedProfile.email,
        phone: updatedProfile.phone,
        emergencyContact: updatedProfile.emergencyContact,
        preferences: updatedProfile.preferences
      });
      setSaved(true);
    }
  };

  return (
    <div className="dashboard-settings-view">
      <div className="dashboard-page-heading">
        <div>
          <p className="dashboard-eyebrow">ACCOUNT</p>
          <h1>Profile & settings</h1>
          <p className="dashboard-muted">Manage your account outside the main dashboard.</p>
        </div>
        <button className="dashboard-button secondary" onClick={onBack}>← Back to dashboard</button>
      </div>

      <section className="dashboard-panel dashboard-settings-panel">
        <div className="dashboard-panel-heading">
          <div><p className="dashboard-eyebrow">PERSONAL DETAILS</p><h2>Profile</h2></div>
        </div>
        <div className="dashboard-profile-summary">
          <div><span>Member ID</span><strong>{profile.memberId}</strong></div>
          <div><span>Registration date</span><strong>{formatDate(profile.createdAt)}</strong></div>
        </div>
        <form className="dashboard-settings-form" onSubmit={submit}>
          <div className="dashboard-form-grid">
            <label>
              Full name
              <input
                value={form.fullName}
                maxLength={100}
                onChange={(event) => setForm({ ...form, fullName: event.target.value })}
                required
              />
            </label>
            <label>
              Phone number
              <input
                type="tel"
                value={form.phone}
                maxLength={40}
                onChange={(event) => setForm({ ...form, phone: event.target.value })}
                required
              />
            </label>
            <label>
              Emergency contact name
              <input
                value={form.emergencyContact.name}
                maxLength={100}
                onChange={(event) => setForm({
                  ...form,
                  emergencyContact: { ...form.emergencyContact, name: event.target.value }
                })}
              />
            </label>
            <label>
              Emergency contact phone
              <input
                type="tel"
                value={form.emergencyContact.phone}
                maxLength={40}
                onChange={(event) => setForm({
                  ...form,
                  emergencyContact: { ...form.emergencyContact, phone: event.target.value }
                })}
              />
            </label>
            <label className="wide">
              Relationship
              <input
                value={form.emergencyContact.relationship}
                maxLength={40}
                placeholder="Spouse, parent, sibling..."
                onChange={(event) => setForm({
                  ...form,
                  emergencyContact: { ...form.emergencyContact, relationship: event.target.value }
                })}
              />
            </label>
            <label className="wide">
              Sign-in email
              <input
                value={form.email}
                type="email"
                maxLength={254}
                onChange={(event) => setForm({ ...form, email: event.target.value })}
                required
              />
              <small>Use this email address to sign in to your account.</small>
            </label>
          </div>

          <div className="dashboard-settings-preferences">
            <div><p className="dashboard-eyebrow">PREFERENCES</p><h3>Email preferences</h3></div>
            <label className="dashboard-preference-row">
              <span><strong>Membership updates</strong><small>Registration and membership status updates</small></span>
              <input
                type="checkbox"
                checked={Boolean(form.preferences.membershipEmails)}
                onChange={(event) => setForm({
                  ...form,
                  preferences: { ...form.preferences, membershipEmails: event.target.checked }
                })}
              />
            </label>
            <label className="dashboard-preference-row">
              <span><strong>Gym news and updates</strong><small>Occasional news and gym updates</small></span>
              <input
                type="checkbox"
                checked={Boolean(form.preferences.gymNewsEmails)}
                onChange={(event) => setForm({
                  ...form,
                  preferences: { ...form.preferences, gymNewsEmails: event.target.checked }
                })}
              />
            </label>
            <p className="dashboard-help">Preferences are saved to your account. Automated email delivery is not connected yet.</p>
          </div>
          {error && <p className="dashboard-alert error" role="alert">{error}</p>}
          {saved && <p className="dashboard-alert success" role="status">Your profile and preferences were saved.</p>}
          <button className="dashboard-button primary" disabled={saving}>
            {saving ? 'Saving…' : 'Save profile & preferences'}
          </button>
        </form>
      </section>

      <PasswordChangeForm onChangePassword={dashboardApi.changeMemberPassword} />

    </div>
  );
}

function PasswordChangeForm({ onChangePassword }) {
  const [form, setForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    setSaved(false);
    if (form.newPassword !== form.confirmPassword) {
      setError('The new passwords do not match.');
      return;
    }
    setBusy(true);
    try {
      await onChangePassword({
        currentPassword: form.currentPassword,
        newPassword: form.newPassword
      });
      setForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      setSaved(true);
    } catch (passwordError) {
      setError(passwordError.message || 'Unable to change your password.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="dashboard-panel dashboard-settings-panel">
      <div className="dashboard-panel-heading">
        <div><p className="dashboard-eyebrow">ACCOUNT SECURITY</p><h2>Change password</h2></div>
      </div>
      <form className="dashboard-settings-form" onSubmit={submit}>
        <div className="dashboard-form-grid">
          <label>Current password
            <input type="password" autoComplete="current-password" value={form.currentPassword} onChange={(event) => setForm({ ...form, currentPassword: event.target.value })} required />
          </label>
          <label>New password
            <input type="password" autoComplete="new-password" minLength={10} maxLength={128} value={form.newPassword} onChange={(event) => setForm({ ...form, newPassword: event.target.value })} required />
          </label>
          <label className="wide">Confirm new password
            <input type="password" autoComplete="new-password" minLength={10} maxLength={128} value={form.confirmPassword} onChange={(event) => setForm({ ...form, confirmPassword: event.target.value })} required />
            <small>Use 10–128 characters.</small>
          </label>
        </div>
        {error && <p className="dashboard-alert error" role="alert">{error}</p>}
        {saved && <p className="dashboard-alert success" role="status">Your password has been changed.</p>}
        <button className="dashboard-button primary" disabled={busy}>{busy ? 'Updating…' : 'Update password'}</button>
      </form>
    </section>
  );
}

function MemberClasses({ sessions, error, busyId, onBook, onCancel }) {
  const branchNames = { bole: 'Bole', bisrate: 'Bisrate Gebriel / Sarbet', summit: 'Summit' };
  return (
    <div className="dashboard-content-stack">
      <div className="dashboard-page-heading">
        <div>
          <p className="dashboard-eyebrow">BOOK YOUR NEXT WORKOUT</p>
          <h1>Class schedule</h1>
          <p className="dashboard-muted">Browse and manage class bookings for the next two weeks.</p>
        </div>
        <a className="dashboard-button secondary" href="/#schedules">View branch schedules</a>
      </div>
      {error && <p className="dashboard-alert error" role="alert">{error}</p>}
      {sessions.length ? (
        <div className="member-class-grid">
          {sessions.map((session) => {
            const busy = busyId === `${session.classId}:${session.classDate}`;
            const isBooked = session.bookingStatus === 'BOOKED';
            return (
              <article className="dashboard-panel member-class-card" key={`${session.classId}:${session.classDate}`}>
                <div className="member-class-card-heading">
                  <div><p className="dashboard-eyebrow">{session.category}</p><h2>{session.title}</h2></div>
                  {isBooked && <span className="dashboard-badge confirmed">BOOKED</span>}
                </div>
                <p className="dashboard-muted">{session.description || 'Join this scheduled group fitness class.'}</p>
                <dl className="member-class-details">
                  <div><dt>Date &amp; time</dt><dd>{new Intl.DateTimeFormat('en-ET', { timeZone: 'Africa/Addis_Ababa', dateStyle: 'medium', timeStyle: 'short' }).format(new Date(session.startsAt))}</dd></div>
                  <div><dt>Instructor</dt><dd>{session.instructor?.fullName || 'Trainer'}</dd></div>
                  <div><dt>Branch</dt><dd>{branchNames[session.branchKey] || session.branchKey}</dd></div>
                  <div><dt>Duration</dt><dd>{session.durationMinutes} minutes</dd></div>
                  <div><dt>Availability</dt><dd>{session.spotsRemaining} of {session.capacity} spots</dd></div>
                </dl>
                {isBooked ? (
                  <button
                    className="dashboard-button danger"
                    disabled={busy}
                    onClick={() => onCancel(session)}
                  >{busy ? 'Cancelling…' : 'Cancel booking'}</button>
                ) : (
                  <button
                    className="dashboard-button primary"
                    disabled={!session.available || busy}
                    onClick={() => onBook(session)}
                  >{busy ? 'Booking…' : session.bookingStatus === 'CANCELLED' ? 'Book again' : 'Book class'}</button>
                )}
                {!session.available && !isBooked && session.unavailableReason && (
                  <p className="dashboard-feature-note">{session.unavailableReason}</p>
                )}
              </article>
            );
          })}
        </div>
      ) : (
        <section className="dashboard-panel"><p className="dashboard-empty">No upcoming classes are available in the next two weeks.</p></section>
      )}
    </div>
  );
}

const trainerBranchLabels = {
  bole: 'Bole',
  bisrate: 'Bisrate Gebriel / Sarbet',
  summit: 'Summit'
};
const formatTrainerDateTime = (value) => value
  ? new Intl.DateTimeFormat(undefined, {
      dateStyle: 'medium',
      timeStyle: 'short',
      timeZone: 'Africa/Addis_Ababa'
    }).format(new Date(value))
  : '—';
const trainerDateTimeInputValue = (value = new Date()) => {
  const parts = new Intl.DateTimeFormat('en', {
    timeZone: 'Africa/Addis_Ababa',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23'
  }).formatToParts(value).reduce((result, part) => ({ ...result, [part.type]: part.value }), {});
  return `${parts.year}-${parts.month}-${parts.day}T${parts.hour}:${parts.minute}`;
};
const trainerDateTimeToISO = (value) => {
  const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(value);
  if (!match) throw new Error('Choose a valid date and time.');
  const [, year, month, day, hour, minute] = match;
  const wallClockAsUtc = Date.UTC(Number(year), Number(month) - 1, Number(day), Number(hour), Number(minute));
  const renderedInAddis = new Intl.DateTimeFormat('en', {
    timeZone: 'Africa/Addis_Ababa',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23'
  }).formatToParts(new Date(wallClockAsUtc));
  const localParts = Object.fromEntries(renderedInAddis.map((part) => [part.type, part.value]));
  const offset = Date.UTC(
    Number(localParts.year),
    Number(localParts.month) - 1,
    Number(localParts.day),
    Number(localParts.hour),
    Number(localParts.minute),
    Number(localParts.second)
  ) - wallClockAsUtc;
  return new Date(wallClockAsUtc - offset).toISOString();
};

function MemberTrainerInformation({ trainerData, error, onRequest }) {
  const [minimumStartAt] = useState(() => trainerDateTimeInputValue());
  const [form, setForm] = useState({
    title: '',
    startAt: '',
    durationMinutes: '60',
    branchKey: '',
    notes: ''
  });
  const [formError, setFormError] = useState('');
  const [busy, setBusy] = useState(false);
  const trainer = trainerData?.trainer;
  const sessions = trainerData?.sessions || [];
  const availability = trainer?.availability || [];
  const canRequest = trainer?.status === 'ACTIVE' && availability.length > 0;

  const submit = async (event) => {
    event.preventDefault();
    setFormError('');
    setBusy(true);
    try {
      await onRequest({
        ...form,
        startAt: trainerDateTimeToISO(form.startAt),
        durationMinutes: Number(form.durationMinutes)
      });
      setForm((current) => ({ ...current, title: '', startAt: '', notes: '' }));
    } catch (requestError) {
      setFormError(requestError.message || 'Unable to submit your training request.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="dashboard-panel dashboard-member-trainer">
      <div className="dashboard-panel-heading">
        <div><p className="dashboard-eyebrow">PERSONAL COACHING</p><h2>Your trainer</h2></div>
      </div>
      {error && <p className="dashboard-alert error" role="alert">{error}</p>}
      {!trainerData ? (
        error
          ? <p className="dashboard-empty">Trainer details are unavailable. Please refresh the page to try again.</p>
          : <p className="dashboard-loading-inline">Loading trainer information…</p>
      ) : trainer ? (
        <>
          <article className="member-trainer-profile">
            {trainer.imageUrl && <img src={trainer.imageUrl} alt={`${trainer.fullName} profile`} />}
            <div className="member-trainer-profile-copy">
              <div className="member-trainer-name">
                <div><h3>{trainer.fullName}</h3><span>{trainer.role} · {trainerBranchLabels[trainer.branchKey] || trainer.branchKey}</span></div>
                <span className={`dashboard-badge ${(trainer.status || 'INACTIVE').toLowerCase()}`}>{trainer.status}</span>
              </div>
              {trainer.bio && <p>{trainer.bio}</p>}
              <div className="member-trainer-contact">
                {trainer.phone && <a href={`tel:${trainer.phone}`}>{trainer.phone}</a>}
                {trainer.email && <a href={`mailto:${trainer.email}`}>{trainer.email}</a>}
              </div>
              <div className="member-trainer-credentials">
                <div><strong>Qualifications</strong><span>{trainer.qualifications?.length ? trainer.qualifications.join(' · ') : 'Not listed'}</span></div>
                <div><strong>Specializations</strong><span>{trainer.specializations?.length ? trainer.specializations.join(' · ') : 'Not listed'}</span></div>
              </div>
            </div>
          </article>

          <section className="member-trainer-availability">
            <div className="dashboard-panel-heading"><div><p className="dashboard-eyebrow">WEEKLY SCHEDULE</p><h3>Availability</h3></div><span className="dashboard-muted">Addis Ababa time</span></div>
            {availability.length ? (
              <div className="dashboard-table-wrap">
                <table className="dashboard-table">
                  <thead><tr><th>Day</th><th>Branch</th><th>Available hours</th></tr></thead>
                  <tbody>{availability.map((slot, index) => (
                    <tr key={`${slot.day}-${slot.branchKey}-${slot.startTime}-${index}`}>
                      <td>{slot.day}</td>
                      <td>{trainerBranchLabels[slot.branchKey] || slot.branchKey}</td>
                      <td>{slot.startTime}–{slot.endTime}</td>
                    </tr>
                  ))}</tbody>
                </table>
              </div>
            ) : <p className="dashboard-empty">Your trainer has not added availability yet.</p>}
          </section>

          <section className="member-trainer-schedule">
            <div className="dashboard-panel-heading"><div><p className="dashboard-eyebrow">ONE-TO-ONE SESSIONS</p><h3>Your training schedule</h3></div></div>
            {sessions.length ? (
              <div className="member-training-session-list">
                {sessions.map((session) => {
                  const requested = session.status === 'REQUESTED';
                  const statusClass = requested ? 'pending'
                    : session.status === 'DECLINED' || session.status === 'CANCELLED' ? 'cancelled'
                      : session.status === 'COMPLETED' ? 'confirmed' : 'active';
                  const statusLabel = requested ? 'AWAITING APPROVAL'
                    : session.status === 'DECLINED' ? 'DECLINED'
                      : session.status;
                  return (
                    <article className="member-training-session" key={session._id}>
                      <div className="member-training-session-heading">
                        <div><strong>{session.title}</strong><span>{session.trainer?.fullName || trainer.fullName}</span></div>
                        <span className={`dashboard-badge ${statusClass}`}>{statusLabel}</span>
                      </div>
                      <p>{formatTrainerDateTime(session.startAt)} · {session.durationMinutes} minutes · {trainerBranchLabels[session.branchKey] || session.branchKey}</p>
                      {session.status !== 'REQUESTED' && session.status !== 'DECLINED' && (
                        <small>Session fee: {Number(session.price || 0).toLocaleString()} ETB</small>
                      )}
                      {session.notes && <blockquote>{session.notes}</blockquote>}
                    </article>
                  );
                })}
              </div>
            ) : <p className="dashboard-empty">Your personal training requests and scheduled sessions will appear here.</p>}
          </section>

          <form className="dashboard-form member-training-request-form" onSubmit={submit}>
            <div><p className="dashboard-eyebrow">REQUEST A SESSION</p><h3>Personal training</h3></div>
            {!canRequest && <p className="dashboard-help">{trainer.status !== 'ACTIVE'
              ? 'Your assigned trainer is inactive. Contact the gym to update your trainer assignment.'
              : 'Your trainer has not set weekly availability yet.'}</p>}
            <div className="dashboard-form-grid">
              <label>Session focus<input value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} maxLength={120} placeholder="Strength training, form coaching…" required /></label>
              <label>Preferred date &amp; time (Addis Ababa)<input type="datetime-local" min={minimumStartAt} value={form.startAt} onChange={(event) => setForm({ ...form, startAt: event.target.value })} required /></label>
              <label>Duration<select value={form.durationMinutes} onChange={(event) => setForm({ ...form, durationMinutes: event.target.value })}>
                {[30, 45, 60, 90, 120].map((minutes) => <option key={minutes} value={minutes}>{minutes} minutes</option>)}
              </select></label>
              <label>Branch<select value={form.branchKey} onChange={(event) => setForm({ ...form, branchKey: event.target.value })} required>
                <option value="">Choose a branch</option>
                {availability.map((slot) => slot.branchKey).filter((branch, index, branches) => branches.indexOf(branch) === index)
                  .map((branch) => <option value={branch} key={branch}>{trainerBranchLabels[branch] || branch}</option>)}
              </select></label>
              <label className="wide">Message for your trainer<textarea value={form.notes} onChange={(event) => setForm({ ...form, notes: event.target.value })} rows="3" maxLength={2000} placeholder="Share your goals or anything your trainer should know." /></label>
            </div>
            <p className="dashboard-help">Choose a time within the availability shown above. The gym will confirm the session and fee before it is scheduled.</p>
            {formError && <p className="dashboard-alert error" role="alert">{formError}</p>}
            <button className="dashboard-button primary" disabled={!canRequest || busy}>{busy ? 'Sending request…' : 'Request session'}</button>
          </form>
        </>
      ) : (
        <div className="member-trainer-unassigned">
          <p>No trainer is assigned to your account yet.</p>
          <span>Contact your gym branch and ask staff to assign a trainer. Trainer profiles and session requests will appear here.</span>
        </div>
      )}
    </section>
  );
}

const memberNavigation = [
  { id: 'overview', label: 'Dashboard', icon: '▦' },
  { id: 'profile', label: 'My Profile', icon: '♙' },
  { id: 'membership', label: 'My Membership', icon: '▤' },
  { id: 'payments', label: 'Payments & Billing', icon: 'ETB' },
  { id: 'attendance', label: 'Attendance History', icon: '◷' },
  { id: 'workouts', label: 'My Workout Plans', icon: '▣' },
  { id: 'fitness', label: 'Fitness Progress', icon: '↗' },
  { id: 'trainer', label: 'My Trainer', icon: '♟' }
];

function MemberWorkoutPlans({ classes, classesError, classBusyId, onBookClass, onCancelClass, onOpenTrainer }) {
  return (
    <div className="dashboard-content-stack">
      <div className="dashboard-page-heading">
        <div><p className="dashboard-eyebrow">TRAINING</p><h2>My Workout Plans</h2><p className="dashboard-muted">Your personalized workout plans will appear here when your trainer shares them with you.</p></div>
      </div>
      <section className="dashboard-panel member-workout-plans-empty">
        <span aria-hidden="true">▣</span>
        <div><h3>No workout plan assigned yet</h3><p>Ask your assigned trainer to create a plan based on your goals. You can also book a group class below.</p></div>
        <button className="dashboard-button secondary" onClick={onOpenTrainer}>View my trainer</button>
      </section>
      <MemberClasses
        sessions={classes}
        error={classesError}
        busyId={classBusyId}
        onBook={onBookClass}
        onCancel={onCancelClass}
      />
    </div>
  );
}

function MemberHome({
  profile, registrations, plans, plansError, payments, pendingCheckouts, billingError,
  attendanceToken, attendanceError, attendanceHistory, attendanceHistoryError,
  fitnessData, fitnessError, trainerData, trainerError, paymentNotice, classes, classesError,
  classBusyId, onBookClass, onCancelClass, onRequestMembershipChange,
  onStartPayment, onAddProgress, onAddGoal, onUpdateGoal, onRequestTraining,
  onLogout, error, onSaveProfile, saving, settingsError
}) {
  const [activeView, setActiveView] = useState('overview');
  const hasPaidChapaMembership = registrations.some((registration) =>
    registration.paymentMethod === 'chapa' && registration.paymentStatus === 'PAID'
  );
  const visibleNavigation = memberNavigation.filter((item) =>
    item.id !== 'membership' || hasPaidChapaMembership
  );
  const visibleActiveView = activeView === 'membership' && !hasPaidChapaMembership
    ? 'overview'
    : activeView;
  const activeNavigation = visibleNavigation.find((item) => item.id === visibleActiveView);

  return (
    <div className="dashboard-member-shell dashboard-member-layout">
      <aside className="dashboard-member-sidebar">
        <a className="dashboard-brand" href="/">SWEAT<span>BOX</span></a>
        <div className="dashboard-member-sidebar-profile">
          <span className="dashboard-avatar">{profile.fullName?.[0]?.toUpperCase() ?? 'M'}</span>
          <div><strong>{profile.fullName}</strong><small>{profile.memberId}</small></div>
        </div>
        <nav className="dashboard-member-nav" aria-label="Member dashboard">
          {visibleNavigation.map((item) => (
            <button
              key={item.id}
              className={visibleActiveView === item.id ? 'active' : ''}
              aria-current={visibleActiveView === item.id ? 'page' : undefined}
              onClick={() => setActiveView(item.id)}
            >
              <span aria-hidden="true">{item.icon}</span>{item.label}
            </button>
          ))}
        </nav>
      </aside>
      <div className="dashboard-member-workspace">
        <header className="dashboard-member-topbar">
          <div><p className="dashboard-eyebrow">MEMBER PORTAL</p><h1>{activeNavigation?.label || 'Member portal'}</h1></div>
          <button className="dashboard-text-button" onClick={onLogout}>Sign out</button>
        </header>
        <main className="dashboard-member-main">
          {error && <p className="dashboard-alert error" role="alert">{error}</p>}
          {paymentNotice && <p className="dashboard-alert success" role="status">{paymentNotice}</p>}
          {visibleActiveView === 'profile' ? (
            <MemberSettings
              profile={profile}
              onBack={() => setActiveView('overview')}
              onSave={onSaveProfile}
              saving={saving}
              error={settingsError}
            />
          ) : visibleActiveView === 'workouts' ? (
            <MemberWorkoutPlans
              classes={classes}
              classesError={classesError}
              classBusyId={classBusyId}
              onBookClass={onBookClass}
              onCancelClass={onCancelClass}
              onOpenTrainer={() => setActiveView('trainer')}
            />
          ) : (
            <MemberOverview
              activeView={visibleActiveView}
            profile={profile}
            registrations={registrations}
            plans={plans}
            plansError={plansError}
            payments={payments}
            pendingCheckouts={pendingCheckouts}
            billingError={billingError}
            attendanceToken={attendanceToken}
            attendanceError={attendanceError}
            attendanceHistory={attendanceHistory}
            attendanceHistoryError={attendanceHistoryError}
            fitnessData={fitnessData}
            fitnessError={fitnessError}
            trainerData={trainerData}
            trainerError={trainerError}
            onRequestMembershipChange={onRequestMembershipChange}
            onStartPayment={onStartPayment}
            onAddProgress={onAddProgress}
            onAddGoal={onAddGoal}
            onUpdateGoal={onUpdateGoal}
            onRequestTraining={onRequestTraining}
          />
          )}
        </main>
        <footer className="dashboard-member-footer">SweatBox member portal · Need help? Contact your branch.</footer>
      </div>
    </div>
  );
}

export default function MemberDashboard() {
  const [profile, setProfile] = useState(null);
  const [registrations, setRegistrations] = useState([]);
  const [payments, setPayments] = useState([]);
  const [pendingCheckouts, setPendingCheckouts] = useState([]);
  const [billingError, setBillingError] = useState('');
  const [plans, setPlans] = useState([]);
  const [plansError, setPlansError] = useState('');
  const [attendanceToken, setAttendanceToken] = useState('');
  const [attendanceError, setAttendanceError] = useState('');
  const [attendanceHistory, setAttendanceHistory] = useState({ stats: {}, records: [] });
  const [attendanceHistoryError, setAttendanceHistoryError] = useState('');
  const [fitnessData, setFitnessData] = useState({ progress: [], goals: [], assessments: [] });
  const [fitnessError, setFitnessError] = useState('');
  const [trainerData, setTrainerData] = useState(null);
  const [trainerError, setTrainerError] = useState('');
  const [paymentNotice, setPaymentNotice] = useState('');
  const paymentReturnReference = useRef((() => {
    const params = new URLSearchParams(window.location.search);
    return params.get('payment') === 'return' ? params.get('tx_ref') || '' : '';
  })());
  const paymentReturnHandled = useRef(false);
  const [classes, setClasses] = useState([]);
  const [classesError, setClassesError] = useState('');
  const [classBusyId, setClassBusyId] = useState('');
  const [checking, setChecking] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [profileSaving, setProfileSaving] = useState(false);
  const [settingsError, setSettingsError] = useState('');

  useEffect(() => {
    document.body.classList.add('dashboard-mode');
    return () => document.body.classList.remove('dashboard-mode');
  }, []);

  const loadMember = async () => {
    const [member, memberRegistrations] = await Promise.all([
      dashboardApi.memberProfile(),
      dashboardApi.memberRegistrations()
    ]);
    setProfile(member);
    setRegistrations(memberRegistrations);
    await Promise.all([
      loadClasses(),
      loadPlans(),
      loadBilling(),
      loadAttendanceHistory(),
      loadFitness(),
      loadTrainerInfo()
    ]);
    try {
      const attendance = await dashboardApi.memberAttendanceToken();
      setAttendanceToken(attendance.token);
      setAttendanceError('');
    } catch (tokenError) {
      setAttendanceToken('');
      setAttendanceError(tokenError.message || 'Unable to load your attendance QR.');
    }
  };

  const loadClasses = async () => {
    try {
      const result = await dashboardApi.memberClasses();
      setClasses(result.sessions || []);
      setClassesError('');
    } catch (classError) {
      setClasses([]);
      setClassesError(classError.message || 'Unable to load class schedule.');
    }
  };

  const loadPlans = async () => {
    try {
      setPlans(await api.getPlans());
      setPlansError('');
    } catch (planError) {
      setPlans([]);
      setPlansError(planError.message || 'Unable to load available plans.');
    }
  };

  const loadBilling = async () => {
    try {
      const result = await dashboardApi.memberBilling();
      setPayments(result.payments || []);
      setPendingCheckouts(result.pendingCheckouts || []);
      setBillingError('');
    } catch (billingLoadError) {
      setPayments([]);
      setPendingCheckouts([]);
      setBillingError(billingLoadError.message || 'Unable to load your payment history.');
    }
  };

  const loadAttendanceHistory = async () => {
    try {
      setAttendanceHistory(await dashboardApi.memberAttendanceHistory());
      setAttendanceHistoryError('');
    } catch (historyError) {
      setAttendanceHistory({ stats: {}, records: [] });
      setAttendanceHistoryError(historyError.message || 'Unable to load attendance history.');
    }
  };

  const loadFitness = async () => {
    try {
      setFitnessData(await dashboardApi.memberFitness());
      setFitnessError('');
    } catch (fitnessLoadError) {
      setFitnessData({ progress: [], goals: [], assessments: [] });
      setFitnessError(fitnessLoadError.message || 'Unable to load your fitness progress.');
    }
  };

  const loadTrainerInfo = async () => {
    try {
      setTrainerData(await dashboardApi.memberTrainer());
      setTrainerError('');
    } catch (trainerLoadError) {
      setTrainerData(null);
      setTrainerError(trainerLoadError.message || 'Unable to load your trainer information.');
    }
  };

  const completePaymentReturn = async (refreshMember = true) => {
    const reference = paymentReturnReference.current;
    if (!reference || paymentReturnHandled.current) return;
    paymentReturnHandled.current = true;
    setPaymentNotice('');
    try {
      const result = await api.verifyRegistrationPayment(reference);
      if (result.paymentType === 'BALANCE' && result.status === 'PAID') {
        setPaymentNotice(result.balanceAfter > 0
          ? `Payment received. Your remaining balance is ${money(result.balanceAfter)}.`
          : 'Payment received. Your membership balance is paid in full.');
      } else if (result.status === 'PAID') {
        setPaymentNotice('Payment received. Your registration status has been updated.');
      } else {
        setPaymentNotice(`Payment status: ${result.status}. Contact your branch if you have already paid.`);
      }
      if (refreshMember) await loadMember();
    } catch (paymentError) {
      setPaymentNotice(paymentError.message || 'We could not verify your payment yet. Contact your branch with your payment reference.');
    } finally {
      window.history.replaceState({}, '', window.location.pathname + window.location.hash);
    }
  };

  useEffect(() => {
    let active = true;
    dashboardApi.currentUser()
      .then(async ({ user }) => {
        if (active && user.role === 'member') {
          await loadMember();
          await completePaymentReturn();
        }
        return null;
      })
      .catch((authError) => {
        if (active && authError.message === 'Please sign in to continue.') {
          completePaymentReturn(false);
        } else if (active) {
          setError(authError.message || 'Unable to load your member account.');
        }
      })
      .finally(() => { if (active) setChecking(false); });
    return () => { active = false; };
  }, []);

  const submit = async (mode, form) => {
    setBusy(true);
    setError('');
    try {
      if (mode === 'register') {
        await dashboardApi.registerMember(form);
      } else {
        await dashboardApi.memberLogin({ email: form.email, password: form.password });
      }
      await loadMember();
      await completePaymentReturn();
    } catch (submitError) {
      setError(submitError.message || 'Unable to access your member account.');
    } finally {
      setBusy(false);
    }
  };

  const logout = async () => {
    setError('');
    try {
      await dashboardApi.logout();
      setProfile(null);
      setRegistrations([]);
      setPlans([]);
      setPlansError('');
      setAttendanceToken('');
      setPayments([]);
      setPendingCheckouts([]);
      setBillingError('');
      setAttendanceHistory({ stats: {}, records: [] });
      setAttendanceHistoryError('');
      setFitnessData({ progress: [], goals: [], assessments: [] });
      setFitnessError('');
      setTrainerData(null);
      setTrainerError('');
      setClasses([]);
      setClassesError('');
    } catch (logoutError) {
      setError(logoutError.message || 'Unable to sign out.');
    }
  };

  const requestMembershipChange = async (requestDetails) => {
    const { registration } = await dashboardApi.requestMembershipChange(requestDetails);
    setRegistrations((current) => current.map((item) =>
      item._id === registration._id
        ? { ...item, membershipRequests: registration.membershipRequests }
        : item
    ));
  };

  const startMemberPayment = async (paymentDetails) => {
    const checkout = await dashboardApi.createMemberPaymentCheckout(paymentDetails);
    if (!checkout.checkoutUrl) throw new Error('The payment provider did not return a checkout link.');
    window.location.assign(checkout.checkoutUrl);
  };

  const addFitnessProgress = async (progress) => {
    await dashboardApi.createFitnessProgress(progress);
    await loadFitness();
  };

  const addFitnessGoal = async (goal) => {
    await dashboardApi.createFitnessGoal(goal);
    await loadFitness();
  };

  const updateFitnessGoal = async (id, status) => {
    await dashboardApi.updateFitnessGoal(id, { status });
    await loadFitness();
  };

  const requestTrainingSession = async (sessionDetails) => {
    await dashboardApi.requestTrainingSession(sessionDetails);
    await loadTrainerInfo();
  };

  const changeClassBooking = async (session, action) => {
    const busyKey = `${session.classId}:${session.classDate}`;
    setClassBusyId(busyKey);
    setClassesError('');
    try {
      if (action === 'book') {
        await dashboardApi.bookClass({ classId: session.classId, classDate: session.classDate });
      } else {
        await dashboardApi.cancelClassBooking(session.bookingId);
      }
      await loadClasses();
    } catch (bookingError) {
      setClassesError(bookingError.message || 'Unable to update your class booking.');
    } finally {
      setClassBusyId('');
    }
  };

  const saveProfile = async (updates) => {
    setProfileSaving(true);
    setSettingsError('');
    try {
      const updatedProfile = await dashboardApi.updateMemberProfile(updates);
      setProfile(updatedProfile);
      return updatedProfile;
    } catch (saveError) {
      setSettingsError(saveError.message || 'Unable to save profile settings.');
      return null;
    } finally {
      setProfileSaving(false);
    }
  };

  if (checking) return <div className="dashboard-loading">Loading member portal…</div>;
  if (!profile) return <MemberAuth onSubmit={submit} error={error} busy={busy} paymentNotice={paymentNotice} />;
  return (
    <MemberHome
      profile={profile}
      registrations={registrations}
      payments={payments}
      pendingCheckouts={pendingCheckouts}
      billingError={billingError}
      plans={plans}
      plansError={plansError}
      attendanceToken={attendanceToken}
      attendanceError={attendanceError}
      attendanceHistory={attendanceHistory}
      attendanceHistoryError={attendanceHistoryError}
      fitnessData={fitnessData}
      fitnessError={fitnessError}
      trainerData={trainerData}
      trainerError={trainerError}
      paymentNotice={paymentNotice}
      classes={classes}
      classesError={classesError}
      classBusyId={classBusyId}
      onBookClass={(session) => changeClassBooking(session, 'book')}
      onCancelClass={(session) => changeClassBooking(session, 'cancel')}
      onRequestMembershipChange={requestMembershipChange}
      onStartPayment={startMemberPayment}
      onAddProgress={addFitnessProgress}
      onAddGoal={addFitnessGoal}
      onUpdateGoal={updateFitnessGoal}
      onRequestTraining={requestTrainingSession}
      onLogout={logout}
      error={error}
      onSaveProfile={saveProfile}
      saving={profileSaving}
      settingsError={settingsError}
    />
  );
}
