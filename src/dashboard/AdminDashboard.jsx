import React, { useCallback, useEffect, useState } from 'react';
import { dashboardApi } from '../api';
import './dashboard.css';

const navigation = [
  { id: 'overview', label: 'Overview', icon: '▦' },
  { id: 'registrations', label: 'Registrations', icon: '▤' },
  { id: 'members', label: 'Members', icon: '♙' },
  { id: 'pricing', label: 'Pricing', icon: '◈' },
  { id: 'schedules', label: 'Schedules', icon: '◷' },
  { id: 'inquiries', label: 'Inquiries', icon: '✉' }
];

const emptyData = {
  overview: null,
  registrations: [],
  members: [],
  inquiries: [],
  plans: [],
  dayPasses: [],
  schedules: []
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
    { label: 'Total registrations', value: overview?.registrations ?? 0, icon: '▤' },
    { label: 'Pending registrations', value: overview?.pendingRegistrations ?? 0, icon: '◷' },
    { label: 'Member accounts', value: overview?.members ?? 0, icon: '♙' },
    { label: 'New inquiries', value: overview?.newInquiries ?? 0, icon: '✉' }
  ];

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

function Registrations({ registrations, members, onUpdate }) {
  const [filter, setFilter] = useState('ALL');
  const visible = filter === 'ALL'
    ? registrations
    : registrations.filter((registration) => registration.status === filter);

  return (
    <section className="dashboard-panel">
      <div className="dashboard-panel-heading">
        <div><p className="dashboard-eyebrow">CUSTOMER MANAGEMENT</p><h2>Registrations</h2></div>
        <label className="dashboard-filter">
          Status
          <select value={filter} onChange={(event) => setFilter(event.target.value)}>
            <option value="ALL">All statuses</option>
            <option value="PENDING">Pending</option>
            <option value="CONFIRMED">Confirmed</option>
            <option value="CANCELLED">Cancelled</option>
          </select>
        </label>
      </div>
      {visible.length ? (
        <div className="dashboard-table-wrap">
          <table className="dashboard-table">
            <thead>
              <tr><th>Customer</th><th>Plan</th><th>Branch & date</th><th>Status</th><th>Member account</th></tr>
            </thead>
            <tbody>
              {visible.map((registration) => (
                <tr key={registration._id}>
                  <td>
                    <strong>{registration.fullName}</strong>
                    <span>{registration.phone}{registration.email ? ` · ${registration.email}` : ''}</span>
                  </td>
                  <td><strong>{registration.planName}</strong><span>{registration.duration} · {registration.price} ETB</span></td>
                  <td><strong>{registration.branch}</strong><span>Start {formatDate(registration.startDate)}</span></td>
                  <td>
                    <select
                      className="dashboard-inline-select"
                      value={registration.status}
                      aria-label={`Status for ${registration.fullName}`}
                      onChange={(event) => onUpdate(registration._id, { status: event.target.value })}
                    >
                      <option value="PENDING">Pending</option>
                      <option value="CONFIRMED">Confirmed</option>
                      <option value="CANCELLED">Cancelled</option>
                    </select>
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
  );
}

function Members({ members, registrations }) {
  const registrationCounts = registrations.reduce((counts, registration) => {
    if (registration.member?._id) {
      counts[registration.member._id] = (counts[registration.member._id] ?? 0) + 1;
    }
    return counts;
  }, {});

  return (
    <section className="dashboard-panel">
      <div className="dashboard-panel-heading">
        <div><p className="dashboard-eyebrow">ACCOUNT DIRECTORY</p><h2>Member accounts</h2></div>
        <span className="dashboard-muted">{members.length} accounts</span>
      </div>
      {members.length ? (
        <div className="dashboard-table-wrap">
          <table className="dashboard-table">
            <thead><tr><th>Name</th><th>Email</th><th>Phone</th><th>Linked registrations</th><th>Joined</th></tr></thead>
            <tbody>
              {members.map((member) => (
                <tr key={member._id}>
                  <td><strong>{member.fullName}</strong></td>
                  <td>{member.email}</td>
                  <td>{member.phone}</td>
                  <td>{registrationCounts[member._id] ?? 0}</td>
                  <td>{formatDate(member.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : <p className="dashboard-empty">Member accounts will appear here after members sign up.</p>}
      <p className="dashboard-help">Link existing registrations to an account from the Registrations page.</p>
    </section>
  );
}

const defaultPlan = () => ({
  id: '',
  name: '',
  note: '',
  isPopular: false,
  periods: [{ duration: '3 Months', price: '' }]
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
            : [{ duration: '3 Months', price: record.price ?? '' }]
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
                          <input value={period.duration} onChange={(event) => {
                            const periods = [...editing.periods];
                            periods[index] = { ...period, duration: event.target.value };
                            setEditing({ ...editing, periods });
                          }} required />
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
                      periods: [...editing.periods, { duration: '', price: '' }]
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
                          <span>{period.duration}</span><strong>{period.price} ETB</strong>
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
        overview, registrations, members, inquiries, plans, dayPasses, schedules
      ] = await Promise.all([
        dashboardApi.overview(),
        dashboardApi.registrations(),
        dashboardApi.members(),
        dashboardApi.inquiries(),
        dashboardApi.plans(),
        dashboardApi.dayPasses(),
        dashboardApi.schedules()
      ]);
      setData({ overview, registrations, members, inquiries, plans, dayPasses, schedules });
    } catch (loadError) {
      setError(loadError.message || 'Unable to load dashboard data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (user?.role === 'admin') loadData();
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
              members={data.members}
              onUpdate={(id, updates) => runAction(
                () => dashboardApi.updateRegistration(id, updates),
                'Registration updated.'
              )}
            />
          )}
          {activeTab === 'members' && <Members members={data.members} registrations={data.registrations} />}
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
