import React, { useEffect, useState } from 'react';
import { dashboardApi } from '../api';

const branches = [
  ['bole', 'Bole'],
  ['bisrate', 'Bisrate Gebriel / Sarbet'],
  ['summit', 'Summit']
];
const weekdays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const todayInAddis = () => {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Africa/Addis_Ababa',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).formatToParts(new Date());
  const get = (type) => parts.find((part) => part.type === type).value;
  return `${get('year')}-${get('month')}-${get('day')}`;
};
const classForm = (fitnessClass) => ({
  title: fitnessClass?.title ?? '',
  description: fitnessClass?.description ?? '',
  category: fitnessClass?.category ?? '',
  branchKey: fitnessClass?.branchKey ?? 'bole',
  instructorId: fitnessClass?.instructor?._id ?? fitnessClass?.instructor ?? '',
  dayOfWeek: fitnessClass?.dayOfWeek ?? 'Monday',
  startTime: fitnessClass?.startTime ?? '09:00',
  durationMinutes: String(fitnessClass?.durationMinutes ?? 45),
  capacity: String(fitnessClass?.capacity ?? 20),
  status: fitnessClass?.status ?? 'ACTIVE'
});
const trainerName = (trainer) => trainer?.fullName || 'Unknown trainer';
const displayDateTime = (date) => new Intl.DateTimeFormat('en-ET', {
  timeZone: 'Africa/Addis_Ababa',
  dateStyle: 'medium',
  timeStyle: 'short'
}).format(new Date(date));

function ClassEditor({ initialClass, trainers, onCancel, onSave }) {
  const [form, setForm] = useState(() => classForm(initialClass));
  const update = (key, value) => setForm((current) => ({ ...current, [key]: value }));
  const submit = (event) => {
    event.preventDefault();
    onSave({
      ...form,
      durationMinutes: Number(form.durationMinutes),
      capacity: Number(form.capacity)
    });
  };

  return (
    <form className="dashboard-editor class-editor" onSubmit={submit}>
      <div className="dashboard-editor-title">
        <div>
          <h3>{initialClass ? 'Edit fitness class' : 'Create fitness class'}</h3>
          <p className="dashboard-muted">Classes repeat weekly. Existing booked sessions cannot be rescheduled.</p>
        </div>
        <button type="button" className="dashboard-text-button" onClick={onCancel}>Cancel</button>
      </div>
      <div className="dashboard-form-grid">
        <label>Class name<input value={form.title} onChange={(event) => update('title', event.target.value)} maxLength={120} required /></label>
        <label>Category<input value={form.category} onChange={(event) => update('category', event.target.value)} placeholder="Strength, yoga, cycling…" maxLength={80} required /></label>
        <label>Instructor
          <select value={form.instructorId} onChange={(event) => update('instructorId', event.target.value)} required>
            <option value="">Select active trainer</option>
            {trainers.filter((trainer) => trainer.status === 'ACTIVE').map((trainer) => (
              <option key={trainer._id} value={trainer._id}>{trainerName(trainer)}</option>
            ))}
          </select>
        </label>
        <label>Branch
          <select value={form.branchKey} onChange={(event) => update('branchKey', event.target.value)}>
            {branches.map(([key, label]) => <option key={key} value={key}>{label}</option>)}
          </select>
        </label>
        <label>Weekly day
          <select value={form.dayOfWeek} onChange={(event) => update('dayOfWeek', event.target.value)}>
            {weekdays.map((weekday) => <option key={weekday}>{weekday}</option>)}
          </select>
        </label>
        <label>Start time<input type="time" value={form.startTime} onChange={(event) => update('startTime', event.target.value)} required /></label>
        <label>Duration (minutes)<input type="number" min="15" max="240" step="1" value={form.durationMinutes} onChange={(event) => update('durationMinutes', event.target.value)} required /></label>
        <label>Capacity<input type="number" min="1" max="1000" step="1" value={form.capacity} onChange={(event) => update('capacity', event.target.value)} required /></label>
        <label className="wide">Description<textarea value={form.description} onChange={(event) => update('description', event.target.value)} maxLength={2000} rows="3" /></label>
        <label>Status
          <select value={form.status} onChange={(event) => update('status', event.target.value)}>
            <option value="ACTIVE">Active</option>
            <option value="INACTIVE">Inactive</option>
          </select>
        </label>
      </div>
      <button className="dashboard-button primary" type="submit">{initialClass ? 'Save class' : 'Create class'}</button>
    </form>
  );
}

export default function ClassManagement({ classes, trainers, onAction }) {
  const [editing, setEditing] = useState(null);
  const [rosterDate, setRosterDate] = useState(todayInAddis);
  const [roster, setRoster] = useState({ classes: [], bookings: [] });
  const [rosterLoading, setRosterLoading] = useState(true);
  const [rosterError, setRosterError] = useState('');
  const activeClasses = classes.filter((fitnessClass) => fitnessClass.status === 'ACTIVE').length;

  useEffect(() => {
    let active = true;
    dashboardApi.classBookings(rosterDate)
      .then((result) => { if (active) setRoster(result); })
      .catch((error) => { if (active) setRosterError(error.message || 'Unable to load class roster.'); })
      .finally(() => { if (active) setRosterLoading(false); });
    return () => { active = false; };
  }, [rosterDate, classes]);

  const saveClass = async (body) => {
    const isEditing = Boolean(editing?._id);
    const saved = await onAction(
      () => isEditing
        ? dashboardApi.updateClass(editing._id, body)
        : dashboardApi.createClass(body),
      isEditing ? 'Fitness class updated.' : 'Fitness class created.'
    );
    if (saved) setEditing(null);
  };

  const updateBooking = async (bookingId, status) => {
    const saved = await onAction(
      () => dashboardApi.updateClassBooking(bookingId, { status }),
      status === 'CANCELLED' ? 'Class booking cancelled.' : `Attendance marked ${status.toLowerCase().replace('_', ' ')}.`
    );
    if (saved) {
      try {
        setRoster(await dashboardApi.classBookings(rosterDate));
        setRosterError('');
      } catch (error) {
        setRosterError(error.message || 'Unable to refresh class roster.');
      }
    }
  };

  return (
    <div className="dashboard-content-stack">
      <div className="dashboard-page-heading class-workspace-heading">
        <div><p className="dashboard-eyebrow">SCHEDULES & BOOKINGS</p><h1>Class management</h1></div>
        <div className="class-workspace-actions">
          <span className="dashboard-badge active">{activeClasses} active classes</span>
          <button className="dashboard-button primary" onClick={() => setEditing({})}>Create class</button>
        </div>
      </div>

      {editing !== null && (
        <ClassEditor
          key={editing._id || 'new-class'}
          initialClass={editing._id ? editing : null}
          trainers={trainers}
          onCancel={() => setEditing(null)}
          onSave={saveClass}
        />
      )}

      <section className="dashboard-panel">
        <div className="dashboard-panel-heading">
          <div><p className="dashboard-eyebrow">WEEKLY SCHEDULE</p><h2>Fitness classes</h2></div>
        </div>
        {classes.length ? (
          <div className="class-management-list">
            {classes.map((fitnessClass) => (
              <article className="class-management-card" key={fitnessClass._id}>
                <div className="class-management-copy">
                  <div className="class-management-title">
                    <h3>{fitnessClass.title}</h3>
                    <span className={`dashboard-badge ${fitnessClass.status.toLowerCase()}`}>{fitnessClass.status}</span>
                  </div>
                  <p>{fitnessClass.category} · {fitnessClass.dayOfWeek} at {fitnessClass.startTime}</p>
                  <span>{trainerName(fitnessClass.instructor)} · {branches.find(([key]) => key === fitnessClass.branchKey)?.[1]} · {fitnessClass.durationMinutes} min · {fitnessClass.capacity} spots</span>
                </div>
                <button className="dashboard-button secondary" onClick={() => setEditing(fitnessClass)}>Edit</button>
              </article>
            ))}
          </div>
        ) : (
          <p className="dashboard-empty">No fitness classes yet. Create a class to publish its weekly schedule.</p>
        )}
      </section>

      <section className="dashboard-panel">
        <div className="dashboard-panel-heading class-roster-heading">
          <div><p className="dashboard-eyebrow">BOOKINGS & ATTENDANCE</p><h2>Class roster</h2></div>
          <label className="dashboard-filter">Class date<input type="date" value={rosterDate} onChange={(event) => {
            setRosterLoading(true);
            setRosterError('');
            setRosterDate(event.target.value);
          }} /></label>
        </div>
        {rosterError && <p className="dashboard-alert error" role="alert">{rosterError}</p>}
        {rosterLoading ? <p className="dashboard-empty">Loading class roster…</p> : (
          <>
            {roster.classes.map((fitnessClass) => (
              <div className="class-roster-session" key={fitnessClass._id}>
                <div className="class-roster-session-heading">
                  <div>
                    <h3>{fitnessClass.title}</h3>
                    <span>{displayDateTime(fitnessClass.startsAt)} · {trainerName(fitnessClass.instructor)} · {fitnessClass.reservedCount}/{fitnessClass.capacity} booked</span>
                  </div>
                  <span className={`dashboard-badge ${fitnessClass.status.toLowerCase()}`}>{fitnessClass.status}</span>
                </div>
                {roster.bookings.filter((booking) =>
                  String(booking.fitnessClass?._id || booking.fitnessClass) === String(fitnessClass._id)
                ).length ? (
                  <div className="dashboard-table-wrap">
                    <table className="dashboard-table">
                      <thead><tr><th>Member</th><th>Member ID</th><th>Status</th><th>Attendance</th></tr></thead>
                      <tbody>
                        {roster.bookings
                          .filter((booking) => String(booking.fitnessClass?._id || booking.fitnessClass) === String(fitnessClass._id))
                          .map((booking) => (
                            <tr key={booking._id}>
                              <td><strong>{booking.member?.fullName || 'Member'}</strong></td>
                              <td>{booking.member?.memberId || '—'}</td>
                              <td><span className={`dashboard-badge ${(booking.status || '').toLowerCase()}`}>{booking.status.replace('_', ' ')}</span></td>
                              <td>
                                {booking.status === 'BOOKED' ? (
                                  <div className="class-roster-actions">
                                    {new Date(fitnessClass.startsAt) <= new Date() && (
                                      <>
                                        <button className="dashboard-button secondary" onClick={() => updateBooking(booking._id, 'ATTENDED')}>Attended</button>
                                        <button className="dashboard-button secondary" onClick={() => updateBooking(booking._id, 'NO_SHOW')}>No-show</button>
                                      </>
                                    )}
                                    {new Date(fitnessClass.startsAt) > new Date() && (
                                      <button className="dashboard-button danger" onClick={() => updateBooking(booking._id, 'CANCELLED')}>Cancel</button>
                                    )}
                                  </div>
                                ) : '—'}
                              </td>
                            </tr>
                          ))}
                      </tbody>
                    </table>
                  </div>
                ) : <p className="dashboard-empty">No members have booked this session yet.</p>}
              </div>
            ))}
            {!roster.classes.length && <p className="dashboard-empty">No classes are scheduled for this date.</p>}
          </>
        )}
        <p className="dashboard-help">Bookings are accepted up to 14 days ahead. Members can cancel before class start; attendance can be recorded from the scheduled start time.</p>
      </section>
    </div>
  );
}
