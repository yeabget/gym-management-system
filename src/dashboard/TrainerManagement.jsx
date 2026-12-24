import React, { useEffect, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { dashboardApi } from '../api';

const branchLabels = {
  bole: 'Bole',
  bisrate: 'Bisrate Gebriel / Sarbet',
  summit: 'Summit'
};
const weekdays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const paymentMethods = [
  ['cash', 'Cash'],
  ['bank_transfer', 'Bank transfer'],
  ['telebirr', 'Telebirr'],
  ['cbe', 'CBE Birr'],
  ['mobile_money', 'Other mobile money'],
  ['other', 'Other']
];

const currentMonth = () => {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
};
const todayDate = () => {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
};
const splitLines = (value) => value.split('\n').map((item) => item.trim()).filter(Boolean);
const trainerName = (trainer) => trainer?.fullName || 'Unknown trainer';
const formatMoney = (amount) => `${Number(amount || 0).toLocaleString()} ETB`;
const formatDateTime = (date) => date ? new Date(date).toLocaleString() : '—';
const memberTrainerId = (member) => member.assignedTrainer?._id || member.assignedTrainer || '';
const trainerFormFromRecord = (trainer) => ({
  ...trainer,
  qualificationsText: (trainer.qualifications || []).join('\n'),
  specializationsText: (trainer.specializations || []).join('\n'),
  availability: (trainer.availability || []).map((slot) => ({ ...slot }))
});

const blankTrainer = () => ({
  fullName: '',
  email: '',
  phone: '',
  branchKey: 'bole',
  role: '',
  bio: '',
  imageUrl: '',
  qualificationsText: '',
  specializationsText: '',
  availability: [],
  monthlySalary: '0',
  commissionRate: '0',
  status: 'ACTIVE'
});

const blankSession = () => ({
  trainerId: '',
  memberId: '',
  title: '',
  notes: '',
  startAt: '',
  durationMinutes: '60',
  branchKey: 'bole',
  price: '0'
});

function TrainerProfileForm({ trainer, onCancel, onSave }) {
  const [form, setForm] = useState(() => trainer ? trainerFormFromRecord(trainer) : blankTrainer());
  const update = (key, value) => setForm((current) => ({ ...current, [key]: value }));

  const submit = (event) => {
    event.preventDefault();
    const { qualificationsText, specializationsText, ...profile } = form;
    onSave({
      ...profile,
      qualifications: splitLines(qualificationsText),
      specializations: splitLines(specializationsText),
      monthlySalary: Number(form.monthlySalary),
      commissionRate: Number(form.commissionRate)
    });
  };

  const updateAvailability = (index, key, value) => {
    const availability = [...form.availability];
    availability[index] = { ...availability[index], [key]: value };
    update('availability', availability);
  };

  return (
    <form className="dashboard-editor trainer-editor" onSubmit={submit}>
      <div className="dashboard-editor-title">
        <div>
          <h3>{trainer ? 'Edit trainer profile' : 'Register trainer'}</h3>
          <p className="dashboard-muted">Commission is earned on completed personal-training session fees.</p>
        </div>
        <button type="button" className="dashboard-text-button" onClick={onCancel}>Cancel</button>
      </div>
      <div className="dashboard-form-grid">
        <label>Full name<input value={form.fullName} onChange={(event) => update('fullName', event.target.value)} maxLength={100} required /></label>
        <label>Role / title<input value={form.role} onChange={(event) => update('role', event.target.value)} maxLength={100} required /></label>
        <label>Email<input type="email" value={form.email} onChange={(event) => update('email', event.target.value)} maxLength={254} /></label>
        <label>Phone<input type="tel" value={form.phone} onChange={(event) => update('phone', event.target.value)} maxLength={40} required /></label>
        <label>
          Home branch
          <select value={form.branchKey} onChange={(event) => update('branchKey', event.target.value)}>
            {Object.entries(branchLabels).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
          </select>
        </label>
        <label>Profile image URL<input type="url" value={form.imageUrl} onChange={(event) => update('imageUrl', event.target.value)} placeholder="https://…" /></label>
        <label className="wide">Biography<textarea value={form.bio} onChange={(event) => update('bio', event.target.value)} rows="3" maxLength={2000} /></label>
        <label>Qualifications<textarea value={form.qualificationsText} onChange={(event) => update('qualificationsText', event.target.value)} rows="3" placeholder="One qualification per line" /></label>
        <label>Specializations<textarea value={form.specializationsText} onChange={(event) => update('specializationsText', event.target.value)} rows="3" placeholder="One specialization per line" /></label>
        <label>Monthly base salary (ETB)<input type="number" min="0" step="0.01" value={form.monthlySalary} onChange={(event) => update('monthlySalary', event.target.value)} required /></label>
        <label>Commission on completed sessions (%)<input type="number" min="0" max="100" step="0.01" value={form.commissionRate} onChange={(event) => update('commissionRate', event.target.value)} required /></label>
        <label>
          Account status
          <select value={form.status} onChange={(event) => update('status', event.target.value)}>
            <option value="ACTIVE">Active</option>
            <option value="INACTIVE">Inactive</option>
          </select>
        </label>
      </div>

      <div className="dashboard-trainer-availability">
        <div className="dashboard-editor-title">
          <div><h4>Weekly availability</h4><p className="dashboard-muted">Times use Addis Ababa local time. Add a window at each branch the trainer can work.</p></div>
          <button
            type="button"
            className="dashboard-button secondary"
            onClick={() => update('availability', [
              ...form.availability,
              { day: 'Monday', startTime: '09:00', endTime: '17:00', branchKey: form.branchKey }
            ])}
          >
            Add availability
          </button>
        </div>
        {form.availability.map((slot, index) => (
          <div className="dashboard-trainer-availability-row" key={`${slot.day}-${index}`}>
            <label>Day<select value={slot.day} onChange={(event) => updateAvailability(index, 'day', event.target.value)}>
              {weekdays.map((day) => <option key={day} value={day}>{day}</option>)}
            </select></label>
            <label>Branch<select value={slot.branchKey} onChange={(event) => updateAvailability(index, 'branchKey', event.target.value)}>
              {Object.entries(branchLabels).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
            </select></label>
            <label>From<input type="time" value={slot.startTime} onChange={(event) => updateAvailability(index, 'startTime', event.target.value)} required /></label>
            <label>Until<input type="time" value={slot.endTime} onChange={(event) => updateAvailability(index, 'endTime', event.target.value)} required /></label>
            <button type="button" className="dashboard-text-button" onClick={() => update(
              'availability',
              form.availability.filter((_, slotIndex) => slotIndex !== index)
            )}>Remove</button>
          </div>
        ))}
        {!form.availability.length && <p className="dashboard-empty">No availability is set. Sessions cannot be scheduled until a time window is added.</p>}
      </div>
      <button className="dashboard-button primary" type="submit">{trainer ? 'Save trainer' : 'Register trainer'}</button>
    </form>
  );
}

function TrainerRoster({ trainers, members, onAction }) {
  const [editingTrainer, setEditingTrainer] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [qrTrainer, setQrTrainer] = useState(null);
  const [qrError, setQrError] = useState('');

  const saveTrainer = async (profile) => {
    const updating = Boolean(editingTrainer?._id);
    const saved = await onAction(
      () => updating
        ? dashboardApi.updateTrainer(editingTrainer._id, profile)
        : dashboardApi.createTrainer(profile),
      updating ? 'Trainer profile updated.' : 'Trainer registered.'
    );
    if (saved) {
      setShowForm(false);
      setEditingTrainer(null);
    }
  };

  const toggleAttendanceQr = async (trainer) => {
    setQrError('');
    if (qrTrainer?.id === trainer._id) {
      setQrTrainer(null);
      return;
    }
    try {
      const result = await dashboardApi.trainerAttendanceToken(trainer._id);
      setQrTrainer({ id: trainer._id, ...result });
    } catch (error) {
      setQrError(error.message || 'Unable to load trainer attendance QR.');
    }
  };

  return (
    <div className="dashboard-content-stack">
      <section className="dashboard-panel">
        <div className="dashboard-panel-heading">
          <div><p className="dashboard-eyebrow">STAFF DIRECTORY</p><h2>Trainer profiles</h2></div>
          {!showForm && <button className="dashboard-button primary" onClick={() => { setEditingTrainer(null); setShowForm(true); }}>Register trainer</button>}
        </div>
        {showForm && (
          <TrainerProfileForm
            key={editingTrainer?._id || 'new-trainer'}
            trainer={editingTrainer}
            onCancel={() => { setShowForm(false); setEditingTrainer(null); }}
            onSave={saveTrainer}
          />
        )}
        {trainers.length ? (
          <div className="dashboard-trainer-cards">
            {trainers.map((trainer) => (
              <article className="dashboard-trainer-card" key={trainer._id}>
                {trainer.imageUrl && <img src={trainer.imageUrl} alt="" />}
                <div className="dashboard-trainer-card-main">
                  <div className="dashboard-panel-heading">
                    <div><h3>{trainer.fullName}</h3><span>{trainer.role} · {branchLabels[trainer.branchKey] || trainer.branchKey}</span></div>
                    <span className={`dashboard-badge ${(trainer.status || 'ACTIVE').toLowerCase()}`}>{trainer.status}</span>
                  </div>
                  <p>{trainer.email || 'No email'} · {trainer.phone}</p>
                  <p>{(trainer.specializations || []).join(' · ') || 'No specializations listed'}</p>
                  <small>{(trainer.qualifications || []).join(' · ') || 'No qualifications listed'}</small>
                  <div className="dashboard-trainer-card-meta">
                    <span>Base {formatMoney(trainer.monthlySalary)}</span>
                    <span>{Number(trainer.commissionRate || 0)}% commission</span>
                    <span>{members.filter((member) => memberTrainerId(member) === trainer._id).length} assigned members</span>
                  </div>
                  {qrTrainer?.id === trainer._id && (
                    <div className="dashboard-trainer-qr">
                      <QRCodeSVG value={qrTrainer.token} size={132} />
                      <span>Trainer attendance QR · show at check-in</span>
                    </div>
                  )}
                </div>
                <div className="dashboard-trainer-actions">
                  <button className="dashboard-button secondary" onClick={() => toggleAttendanceQr(trainer)}>
                    {qrTrainer?.id === trainer._id ? 'Hide QR' : 'Attendance QR'}
                  </button>
                  <button className="dashboard-button secondary" onClick={() => { setEditingTrainer(trainer); setShowForm(true); }}>Edit profile</button>
                </div>
              </article>
            ))}
          </div>
        ) : <p className="dashboard-empty">No trainer profiles have been registered yet.</p>}
        {qrError && <p className="dashboard-alert error" role="alert">{qrError}</p>}
      </section>
    </div>
  );
}

function MemberAssignments({ members, trainers, onAction }) {
  const activeTrainers = trainers.filter((trainer) => trainer.status === 'ACTIVE');
  return (
    <section className="dashboard-panel">
      <div className="dashboard-panel-heading">
        <div><p className="dashboard-eyebrow">COACHING RELATIONSHIPS</p><h2>Assign members to trainers</h2></div>
        <span className="dashboard-muted">{members.length} member accounts</span>
      </div>
      {members.length ? (
        <div className="dashboard-table-wrap">
          <table className="dashboard-table">
            <thead><tr><th>Member</th><th>Member ID</th><th>Account</th><th>Assigned trainer</th></tr></thead>
            <tbody>
              {members.map((member) => {
                const assignedId = memberTrainerId(member);
                const assigned = trainers.find((trainer) => trainer._id === assignedId);
                return (
                  <tr key={member._id}>
                    <td><strong>{member.fullName}</strong><span>{member.email}</span></td>
                    <td>{member.memberId}</td>
                    <td>{member.accountStatus || 'ACTIVE'}</td>
                    <td>
                      <select
                        className="dashboard-inline-select"
                        value={assignedId}
                        aria-label={`Trainer assigned to ${member.fullName}`}
                        onChange={(event) => onAction(
                          () => dashboardApi.assignMemberTrainer(member._id, event.target.value || null),
                          event.target.value ? 'Member assigned to trainer.' : 'Trainer assignment removed.'
                        )}
                      >
                        <option value="">No trainer assigned</option>
                        {assigned && assigned.status !== 'ACTIVE' && (
                          <option value={assigned._id}>{assigned.fullName} (inactive)</option>
                        )}
                        {activeTrainers.map((trainer) => (
                          <option value={trainer._id} key={trainer._id}>{trainer.fullName}</option>
                        ))}
                      </select>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : <p className="dashboard-empty">No member accounts are available to assign.</p>}
    </section>
  );
}

function TrainingSessions({ trainers, members, sessions, onAction }) {
  const activeTrainers = trainers.filter((trainer) => trainer.status === 'ACTIVE');
  const [form, setForm] = useState(blankSession);
  const [requestPrices, setRequestPrices] = useState({});
  const selectedTrainer = activeTrainers.find((trainer) => trainer._id === form.trainerId);
  const assignedMembers = members.filter((member) =>
    member.accountStatus === 'ACTIVE' && memberTrainerId(member) === form.trainerId
  );

  useEffect(() => {
    const firstActive = trainers.find((trainer) => trainer.status === 'ACTIVE');
    if (!form.trainerId && firstActive) {
      setForm((current) => ({ ...current, trainerId: firstActive._id, branchKey: firstActive.branchKey }));
    }
  }, [trainers, form.trainerId]);

  const update = (key, value) => setForm((current) => ({ ...current, [key]: value }));
  const submit = async (event) => {
    event.preventDefault();
    const saved = await onAction(
      () => dashboardApi.createTrainingSession({
        ...form,
        startAt: new Date(form.startAt).toISOString(),
        durationMinutes: Number(form.durationMinutes),
        price: Number(form.price)
      }),
      'Personal training session scheduled.'
    );
    if (saved) setForm((current) => ({ ...blankSession(), trainerId: current.trainerId, branchKey: current.branchKey }));
  };
  const updateSession = (session, updates, successMessage) => onAction(
    () => dashboardApi.updateTrainingSession(session._id, updates),
    successMessage
  );

  return (
    <div className="dashboard-content-stack">
      <section className="dashboard-panel">
        <div className="dashboard-panel-heading">
          <div><p className="dashboard-eyebrow">ONE-TO-ONE COACHING</p><h2>Schedule personal training</h2></div>
        </div>
        <form className="dashboard-editor" onSubmit={submit}>
          <div className="dashboard-form-grid">
            <label>Trainer<select value={form.trainerId} onChange={(event) => {
              const trainer = activeTrainers.find((item) => item._id === event.target.value);
              setForm((current) => ({
                ...current,
                trainerId: event.target.value,
                memberId: '',
                branchKey: trainer?.branchKey || current.branchKey
              }));
            }} required>
              <option value="">Select trainer</option>
              {activeTrainers.map((trainer) => <option key={trainer._id} value={trainer._id}>{trainer.fullName}</option>)}
            </select></label>
            <label>Assigned member<select value={form.memberId} onChange={(event) => update('memberId', event.target.value)} required>
              <option value="">Select member</option>
              {assignedMembers.map((member) => <option key={member._id} value={member._id}>{member.fullName} · {member.memberId}</option>)}
            </select></label>
            <label>Session title<input value={form.title} onChange={(event) => update('title', event.target.value)} maxLength={120} required /></label>
            <label>Start date and time<input type="datetime-local" value={form.startAt} onChange={(event) => update('startAt', event.target.value)} required /></label>
            <label>Duration<select value={form.durationMinutes} onChange={(event) => update('durationMinutes', event.target.value)}>
              {[30, 45, 60, 90, 120].map((minutes) => <option key={minutes} value={minutes}>{minutes} minutes</option>)}
            </select></label>
            <label>Branch<select value={form.branchKey} onChange={(event) => update('branchKey', event.target.value)}>
              {Object.entries(branchLabels).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
            </select></label>
            <label>Session price (ETB)<input type="number" min="0" step="0.01" value={form.price} onChange={(event) => update('price', event.target.value)} required /></label>
            <label className="wide">Notes<textarea value={form.notes} onChange={(event) => update('notes', event.target.value)} rows="2" maxLength={2000} /></label>
          </div>
          {!selectedTrainer?.availability?.length && <p className="dashboard-help">Add availability to the trainer profile before scheduling a session.</p>}
          {!assignedMembers.length && <p className="dashboard-help">Assign an active member to this trainer before scheduling.</p>}
          <button className="dashboard-button primary" type="submit" disabled={!selectedTrainer?.availability?.length || !assignedMembers.length}>
            Schedule session
          </button>
        </form>
      </section>

      <section className="dashboard-panel">
        <div className="dashboard-panel-heading">
          <div><p className="dashboard-eyebrow">SESSION REGISTER</p><h2>Personal training sessions</h2></div>
          <span className="dashboard-muted">Latest {sessions.length}</span>
        </div>
        {sessions.length ? (
          <div className="dashboard-table-wrap">
            <table className="dashboard-table">
              <thead><tr><th>Session</th><th>Trainer & member</th><th>Time</th><th>Fee</th><th>Status & rating</th></tr></thead>
              <tbody>
                {sessions.map((session) => (
                  <tr key={session._id}>
                    <td>
                      <strong>{session.title}</strong>
                      <span>{branchLabels[session.branchKey] || session.branchKey} · {session.durationMinutes} min</span>
                      {session.notes && <span>{session.notes}</span>}
                    </td>
                    <td><strong>{trainerName(session.trainer)}</strong><span>{session.member?.fullName || 'Member'}</span></td>
                    <td>{formatDateTime(session.startAt)}</td>
                    <td>{session.status === 'REQUESTED' ? (
                      <label className="trainer-request-fee">
                        Fee (ETB)
                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          aria-label={`Fee for ${session.title}`}
                          value={requestPrices[session._id] ?? session.price ?? 0}
                          onChange={(event) => setRequestPrices((current) => ({
                            ...current,
                            [session._id]: event.target.value
                          }))}
                        />
                      </label>
                    ) : formatMoney(session.price)}</td>
                    <td>
                      {session.status === 'REQUESTED' ? (
                        <div className="trainer-request-review">
                          <span className="dashboard-badge pending">REQUESTED</span>
                          <button
                            className="dashboard-button primary"
                            disabled={requestPrices[session._id] === ''
                              || !Number.isFinite(Number(requestPrices[session._id] ?? session.price ?? 0))
                              || Number(requestPrices[session._id] ?? session.price ?? 0) < 0}
                            onClick={() => updateSession(session, {
                              status: 'SCHEDULED',
                              price: Number(requestPrices[session._id] ?? session.price ?? 0)
                            }, 'Personal training request approved and scheduled.')}
                          >Approve &amp; schedule</button>
                          <button
                            className="dashboard-button danger"
                            onClick={() => updateSession(session, { status: 'DECLINED' }, 'Personal training request declined.')}
                          >Decline</button>
                        </div>
                      ) : session.status === 'DECLINED' ? (
                        <span className="dashboard-badge cancelled">DECLINED</span>
                      ) : (
                        <select
                          className="dashboard-inline-select"
                          value={session.status}
                          aria-label={`Status for ${session.title}`}
                          onChange={(event) => updateSession(session, { status: event.target.value }, 'Session status updated.')}
                        >
                          <option value="SCHEDULED" disabled={session.status !== 'SCHEDULED'}>Scheduled</option>
                          <option value="COMPLETED" disabled={session.status !== 'SCHEDULED'}>Completed</option>
                          <option value="CANCELLED" disabled={session.status !== 'SCHEDULED'}>Cancelled</option>
                        </select>
                      )}
                      {session.status === 'COMPLETED' && (
                        <select
                          className="dashboard-inline-select"
                          value={session.rating || ''}
                          aria-label={`Rating for ${session.title}`}
                          onChange={(event) => updateSession(
                            session,
                            { rating: event.target.value ? Number(event.target.value) : null },
                            'Session rating updated.'
                          )}
                        >
                          <option value="">No rating</option>
                          {[1, 2, 3, 4, 5].map((rating) => <option value={rating} key={rating}>{rating} / 5</option>)}
                        </select>
                      )}
                      {session.feedback && <small>{session.feedback}</small>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : <p className="dashboard-empty">No personal training sessions have been scheduled.</p>}
      </section>
    </div>
  );
}

function TrainerReports({ trainers, initialReports, onAction }) {
  const [period, setPeriod] = useState(initialReports?.period || currentMonth());
  const [reports, setReports] = useState(initialReports);
  const [reportError, setReportError] = useState('');
  const [reportLoading, setReportLoading] = useState(false);
  const [payout, setPayout] = useState({
    trainerId: '',
    amount: '',
    paidAt: todayDate(),
    method: 'bank_transfer',
    reference: '',
    notes: ''
  });

  useEffect(() => {
    let active = true;
    if (initialReports?.period === period) {
      setReports(initialReports);
      setReportError('');
      return () => { active = false; };
    }
    setReportLoading(true);
    setReportError('');
    dashboardApi.trainerReports(period)
      .then((result) => { if (active) setReports(result); })
      .catch((error) => { if (active) setReportError(error.message || 'Unable to load trainer reports.'); })
      .finally(() => { if (active) setReportLoading(false); });
    return () => { active = false; };
  }, [initialReports, period]);

  const submitPayout = async (event) => {
    event.preventDefault();
    const saved = await onAction(
      () => dashboardApi.createTrainerPayout({
        ...payout,
        period,
        amount: Number(payout.amount),
        paidAt: new Date(`${payout.paidAt}T12:00:00`).toISOString()
      }),
      'Trainer payout recorded.'
    );
    if (saved) setPayout((current) => ({ ...current, amount: '', reference: '', notes: '' }));
  };

  const matchingReport = reports?.period === period ? reports : null;
  const reportTrainers = matchingReport?.trainers || [];
  const payoutRows = matchingReport?.payouts || [];
  const payoutTrainer = trainers.find((trainer) => trainer._id === payout.trainerId);

  return (
    <div className="dashboard-content-stack">
      <section className="dashboard-panel">
        <div className="dashboard-panel-heading">
          <div><p className="dashboard-eyebrow">COACHING & COMPENSATION</p><h2>Trainer performance report</h2></div>
          <label className="dashboard-filter">Report month<input type="month" value={period} onChange={(event) => setPeriod(event.target.value)} /></label>
        </div>
        <p className="dashboard-help">Monthly earnings use each trainer’s current base salary and commission rate. Commission is calculated from completed session fees.</p>
        {reportLoading && <p className="dashboard-loading-inline">Loading report…</p>}
        {reportError && <p className="dashboard-alert error" role="alert">{reportError}</p>}
        {reportTrainers.length ? (
          <div className="dashboard-table-wrap">
            <table className="dashboard-table">
              <thead><tr><th>Trainer</th><th>Members</th><th>Sessions</th><th>Performance</th><th>Session revenue</th><th>Base + commission</th><th>Paid / owed</th></tr></thead>
              <tbody>
                {reportTrainers.map((row) => (
                  <tr key={row.trainer._id}>
                    <td><strong>{row.trainer.fullName}</strong><span>{row.trainer.status}</span></td>
                    <td>{row.assignedMembers}</td>
                    <td>{row.completedSessions} completed · {row.scheduledSessions} scheduled · {row.cancelledSessions} cancelled</td>
                    <td>{row.averageRating == null ? 'No ratings' : `${row.averageRating.toFixed(1)} / 5`}<span>{row.attendanceRate == null ? '—' : `${row.attendanceRate.toFixed(0)}% attendance`}</span></td>
                    <td>{formatMoney(row.sessionRevenue)}</td>
                    <td>{formatMoney(row.baseSalary)} + {formatMoney(row.commission)}</td>
                    <td><strong>{formatMoney(row.paid)} paid</strong><span>{formatMoney(row.outstanding)} owed</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : !reportLoading && <p className="dashboard-empty">Register a trainer to start performance and compensation reporting.</p>}
      </section>

      <section className="dashboard-panel">
        <div className="dashboard-panel-heading">
          <div><p className="dashboard-eyebrow">PAYROLL LEDGER</p><h2>Record trainer payout</h2></div>
        </div>
        <form className="dashboard-editor" onSubmit={submitPayout}>
          <div className="dashboard-form-grid">
            <label>Trainer<select value={payout.trainerId} onChange={(event) => setPayout({ ...payout, trainerId: event.target.value })} required>
              <option value="">Select trainer</option>
              {trainers.map((trainer) => <option key={trainer._id} value={trainer._id}>{trainer.fullName}</option>)}
            </select></label>
            <label>Amount (ETB)<input type="number" min="0.01" step="0.01" value={payout.amount} onChange={(event) => setPayout({ ...payout, amount: event.target.value })} required /></label>
            <label>Payment date<input type="date" value={payout.paidAt} onChange={(event) => setPayout({ ...payout, paidAt: event.target.value })} required /></label>
            <label>Payment method<select value={payout.method} onChange={(event) => setPayout({ ...payout, method: event.target.value })}>
              {paymentMethods.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select></label>
            <label>Reference<input value={payout.reference} onChange={(event) => setPayout({ ...payout, reference: event.target.value })} maxLength={120} /></label>
            <label>Report month<input type="month" value={period} readOnly /></label>
            <label className="wide">Notes<textarea value={payout.notes} onChange={(event) => setPayout({ ...payout, notes: event.target.value })} rows="2" maxLength={1000} /></label>
          </div>
          {payoutTrainer && <p className="dashboard-help">Current outstanding for {payoutTrainer.fullName}: {formatMoney(reportTrainers.find((row) => row.trainer._id === payoutTrainer._id)?.outstanding)}. Payouts cannot exceed this amount.</p>}
          <button className="dashboard-button primary" type="submit" disabled={!payout.trainerId || !reportTrainers.length}>Record payout</button>
        </form>
      </section>

      <section className="dashboard-panel">
        <div className="dashboard-panel-heading">
          <div><p className="dashboard-eyebrow">PAYMENT HISTORY</p><h2>Payouts for {period}</h2></div>
        </div>
        {payoutRows.length ? (
          <div className="dashboard-table-wrap">
            <table className="dashboard-table">
              <thead><tr><th>Trainer</th><th>Paid</th><th>Amount</th><th>Method</th><th>Reference / notes</th></tr></thead>
              <tbody>
                {payoutRows.map((row) => (
                  <tr key={row._id}>
                    <td>{trainerName(row.trainer)}</td>
                    <td>{formatDateTime(row.paidAt)}</td>
                    <td>{formatMoney(row.amount)}</td>
                    <td>{row.method}</td>
                    <td>{[row.reference, row.notes].filter(Boolean).join(' · ') || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : <p className="dashboard-empty">No trainer payouts recorded for this month.</p>}
      </section>
    </div>
  );
}

export default function TrainerManagement({ trainers, members, sessions, initialReports, onAction }) {
  const [section, setSection] = useState('roster');
  const tabs = [
    ['roster', 'Trainer profiles'],
    ['assignments', 'Member assignments'],
    ['sessions', 'Sessions & availability'],
    ['reports', 'Performance & payroll']
  ];

  return (
    <div className="dashboard-content-stack">
      <div className="dashboard-panel-heading trainer-workspace-heading">
        <div><p className="dashboard-eyebrow">PEOPLE & COACHING</p><h1>Trainer management</h1></div>
        <div className="dashboard-segment">
          {tabs.map(([id, label]) => (
            <button className={section === id ? 'active' : ''} key={id} onClick={() => setSection(id)}>{label}</button>
          ))}
        </div>
      </div>
      {section === 'roster' && <TrainerRoster trainers={trainers} members={members} onAction={onAction} />}
      {section === 'assignments' && <MemberAssignments members={members} trainers={trainers} onAction={onAction} />}
      {section === 'sessions' && <TrainingSessions trainers={trainers} members={members} sessions={sessions} onAction={onAction} />}
      {section === 'reports' && <TrainerReports trainers={trainers} initialReports={initialReports} onAction={onAction} />}
    </div>
  );
}
