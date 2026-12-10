import React, { useEffect, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { dashboardApi } from '../api';
import './dashboard.css';

function MemberAuth({ onSubmit, error, busy }) {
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
  if (registration.status === 'CANCELLED') return false;
  if (registration.status === 'PENDING') return true;
  const startDate = new Date(registration.startDate);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return registration.status === 'CONFIRMED' && startDate >= today;
};

const paymentMethodLabel = (method) =>
  ({ telebirr: 'Telebirr', cbe: 'CBE Birr', cash: 'Cash' }[method] ?? method);

const getRenewalDate = (registration) => {
  const term = /^(\d+)\s*months?$/i.exec(registration.duration ?? '');
  const startDate = new Date(registration.startDate);
  if (!term || Number.isNaN(startDate.getTime())) return null;

  const months = Number(term[1]);
  const targetMonth = startDate.getUTCMonth() + months;
  const targetYear = startDate.getUTCFullYear() + Math.floor(targetMonth / 12);
  const normalizedMonth = targetMonth % 12;
  const day = startDate.getUTCDate();
  const lastDay = new Date(targetYear, normalizedMonth + 1, 0).getDate();
  return new Date(targetYear, normalizedMonth, Math.min(day, lastDay));
};

const daysFromToday = (date) => {
  const today = new Date();
  const todayUtc = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());
  const dueUtc = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
  return Math.round((dueUtc - todayUtc) / 86400000);
};

function MemberOverview({ profile, registrations }) {
  const [selectedRegistration, setSelectedRegistration] = useState(null);
  const confirmed = registrations.filter((item) => item.status === 'CONFIRMED').length;
  const pending = registrations.filter((item) => item.status === 'PENDING').length;
  const upcoming = registrations.filter(isUpcoming).sort(
    (first, second) => new Date(first.startDate) - new Date(second.startDate)
  );
  const recent = [...registrations]
    .sort((first, second) => new Date(second.createdAt) - new Date(first.createdAt))
    .slice(0, 5);
  const renewalMembership = [...registrations]
    .filter((item) => item.status === 'CONFIRMED' && getRenewalDate(item))
    .sort((first, second) => new Date(second.startDate) - new Date(first.startDate))[0];
  const nextPayment = renewalMembership
    ? {
        registration: renewalMembership,
        dueDate: getRenewalDate(renewalMembership),
        daysRemaining: daysFromToday(getRenewalDate(renewalMembership))
      }
    : null;
  const selected = registrations.find((item) => item._id === selectedRegistration);

  return (
    <>
      <div className="dashboard-page-heading">
        <div>
          <p className="dashboard-eyebrow">MEMBER PORTAL</p>
          <h1>Hi, {profile.fullName?.split(' ')[0]}</h1>
          <p className="dashboard-muted">Your membership status and next steps.</p>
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
          <p>Confirmed</p><strong>{confirmed}</strong>
        </article>
        <article className="dashboard-stat-card">
          <span className="dashboard-stat-icon">◷</span>
          <p>Awaiting confirmation</p><strong>{pending}</strong>
        </article>
        <article className="dashboard-stat-card">
          <span className="dashboard-stat-icon">＄</span>
          <p>Days until next payment</p>
          <strong>{nextPayment ? Math.max(0, nextPayment.daysRemaining) : '—'}</strong>
          {nextPayment && (
            <span className="dashboard-stat-meta">
              {nextPayment.daysRemaining < 0
                ? `${Math.abs(nextPayment.daysRemaining)} days overdue`
                : nextPayment.daysRemaining === 0
                  ? 'Due today'
                  : 'days left'}
            </span>
          )}
        </article>
      </div>

      <section className="dashboard-panel dashboard-renewal-panel">
        <div className="dashboard-panel-heading">
          <div><p className="dashboard-eyebrow">MEMBERSHIP RENEWAL</p><h2>Next payment</h2></div>
          {nextPayment && (
            <span className={`dashboard-badge ${nextPayment.daysRemaining < 0 ? 'cancelled' : 'confirmed'}`}>
              {nextPayment.daysRemaining < 0
                ? `OVERDUE ${Math.abs(nextPayment.daysRemaining)}D`
                : nextPayment.daysRemaining === 0
                  ? 'DUE TODAY'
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
                ? `Renewal date was ${formatDate(nextPayment.dueDate)}.`
                : `Estimated renewal date: ${formatDate(nextPayment.dueDate)}.`}
            </p>
            <a className="dashboard-button secondary" href="/#membership">Review membership options</a>
            <small>Estimate based on your confirmed start date and membership term. Confirm payment timing with your branch.</small>
          </div>
        ) : (
          <div className="dashboard-renewal-empty">
            <p>No confirmed multi-month membership with a renewal date is linked to your account.</p>
            <span>One-time day passes do not have a next payment date.</span>
          </div>
        )}
      </section>

      <div className="dashboard-member-feature-grid">
        <section className="dashboard-panel">
          <div className="dashboard-panel-heading">
            <div><p className="dashboard-eyebrow">PAYMENT STATUS</p><h2>Upcoming dues</h2></div>
            <span className="dashboard-badge pending">MANUAL</span>
          </div>
          <p className="dashboard-muted">
            {nextPayment
              ? `Estimated renewal for ${nextPayment.registration.planName}: ${formatDate(nextPayment.dueDate)}. Your branch confirms the final amount and balance.`
              : 'No upcoming due date is available for your linked memberships.'}
          </p>
          <p className="dashboard-feature-note">Auto-renewal is off. Payments and overdue balances are not tracked online.</p>
          <a className="dashboard-button secondary" href="/#membership">Renew or upgrade</a>
        </section>

        <section className="dashboard-panel">
          <div className="dashboard-panel-heading">
            <div><p className="dashboard-eyebrow">ATTENDANCE & STREAKS</p><h2>Your visits</h2></div>
          </div>
          <div className="dashboard-feature-metrics">
            <div><strong>—</strong><span>This month</span></div>
            <div><strong>—</strong><span>Current streak</span></div>
          </div>
          <p className="dashboard-feature-note">Check-in history is not connected yet. Ask your branch for your visit count.</p>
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
                    <span className={`dashboard-badge ${registration.status.toLowerCase()}`}>{registration.status}</span>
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
                  <span className={`dashboard-activity-mark ${registration.status.toLowerCase()}`}>•</span>
                  <div className="dashboard-activity-copy">
                    <strong>
                      {registration.status === 'CONFIRMED'
                        ? 'Registration confirmed'
                        : registration.status === 'CANCELLED'
                          ? 'Registration cancelled'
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
            <div><dt>Status</dt><dd><span className={`dashboard-badge ${selected.status.toLowerCase()}`}>{selected.status}</span></dd></div>
            <div><dt>Start date</dt><dd>{formatDate(selected.startDate)}</dd></div>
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

function MemberSettings({ profile, registrations, onBack, onSave, saving, error }) {
  const [form, setForm] = useState({
    fullName: profile.fullName,
    phone: profile.phone,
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
        phone: updatedProfile.phone,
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
            <label className="wide">
              Sign-in email
              <input value={profile.email} type="email" disabled />
              <small>Email changes are not currently available from the member portal.</small>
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
              <span><strong>Gym news and offers</strong><small>Occasional news and promotional updates</small></span>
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

      <section className="dashboard-panel dashboard-settings-panel">
        <div className="dashboard-panel-heading">
          <div><p className="dashboard-eyebrow">REGISTRATION RECORDS</p><h2>Billing & payment history</h2></div>
        </div>
        <p className="dashboard-settings-note">
          This shows the amount and payment method selected during registration. The portal does not process payments or track balances/credits.
        </p>
        {registrations.length ? (
          <div className="dashboard-table-wrap">
            <table className="dashboard-table">
              <thead><tr><th>Registration</th><th>Date</th><th>Amount</th><th>Method selected</th><th>Status</th></tr></thead>
              <tbody>
                {registrations.map((registration) => (
                  <tr key={registration._id}>
                    <td><strong>{registration.planName}</strong><span>{registration.branch} · {registration.duration}</span></td>
                    <td>{formatDate(registration.createdAt)}</td>
                    <td>{registration.price} ETB</td>
                    <td>{paymentMethodLabel(registration.paymentMethod)}</td>
                    <td><span className={`dashboard-badge ${registration.status.toLowerCase()}`}>{registration.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : <p className="dashboard-empty">No linked registration or payment records yet.</p>}
      </section>
    </div>
  );
}

function MemberHome({ profile, registrations, onLogout, error, onSaveProfile, saving, settingsError }) {
  const [activeView, setActiveView] = useState('overview');
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);

  return (
    <div className="dashboard-member-shell">
      <header className="dashboard-member-header">
        <a className="dashboard-brand" href="/">SWEAT<span>BOX</span></a>
        <div className="dashboard-account">
          <button className="dashboard-profile-trigger" aria-expanded={accountMenuOpen} aria-haspopup="menu" onClick={() => setAccountMenuOpen((open) => !open)}>
            <span className="dashboard-avatar">{profile.fullName?.[0]?.toUpperCase() ?? 'M'}</span>
            <span>{profile.fullName}</span>
            <ChevronDown className="dashboard-profile-chevron" size={16} aria-hidden="true" />
          </button>
          {accountMenuOpen && (
            <div className="dashboard-account-menu" role="menu">
              <button role="menuitem" onClick={() => { setActiveView('settings'); setAccountMenuOpen(false); }}>Profile &amp; settings</button>
              <button role="menuitem" onClick={onLogout}>Sign out</button>
            </div>
          )}
        </div>
      </header>
      <main className="dashboard-member-main">
        {error && <p className="dashboard-alert error" role="alert">{error}</p>}
        {activeView === 'overview' ? (
          <MemberOverview
            profile={profile}
            registrations={registrations}
          />
        ) : (
          <MemberSettings
            profile={profile}
            registrations={registrations}
            onBack={() => setActiveView('overview')}
            onSave={onSaveProfile}
            saving={saving}
            error={settingsError}
          />
        )}
      </main>
      <footer className="dashboard-member-footer">SweatBox member portal · Need help? Contact your branch.</footer>
    </div>
  );
}

export default function MemberDashboard() {
  const [profile, setProfile] = useState(null);
  const [registrations, setRegistrations] = useState([]);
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
  };

  useEffect(() => {
    let active = true;
    dashboardApi.currentUser()
      .then(({ user }) => {
        if (active && user.role === 'member') return loadMember();
        return null;
      })
      .catch((authError) => {
        if (active && authError.message !== 'Please sign in to continue.') {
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
    } catch (logoutError) {
      setError(logoutError.message || 'Unable to sign out.');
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
  if (!profile) return <MemberAuth onSubmit={submit} error={error} busy={busy} />;
  return (
    <MemberHome
      profile={profile}
      registrations={registrations}
      onLogout={logout}
      error={error}
      onSaveProfile={saveProfile}
      saving={profileSaving}
      settingsError={settingsError}
    />
  );
}
