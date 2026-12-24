import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Html5QrcodeScanner } from 'html5-qrcode';
import { dashboardApi } from '../api';

const branches = {
  bole: 'Bole',
  bisrate: 'Bisrate Gebriel / Sarbet',
  summit: 'Summit'
};
const currentDate = () => {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
};
const displayDate = (date) => date ? new Date(date).toLocaleString() : '—';
const personName = (record) => record.attendeeType === 'TRAINER'
  ? record.trainer?.fullName || 'Trainer'
  : record.member?.fullName || 'Member';

function AttendanceQrScanner({ onScan }) {
  const scanCallback = useRef(onScan);
  const scanLocked = useRef(false);
  const [scannerError, setScannerError] = useState('');

  useEffect(() => { scanCallback.current = onScan; }, [onScan]);

  useEffect(() => {
    const scanner = new Html5QrcodeScanner('attendance-qr-reader', {
      fps: 10,
      qrbox: { width: 240, height: 240 },
      rememberLastUsedCamera: true
    }, false);
    scanner.render((decodedText) => {
      if (scanLocked.current) return;
      scanLocked.current = true;
      setScannerError('');
      Promise.resolve(scanCallback.current(decodedText))
        .catch((error) => setScannerError(error.message || 'Unable to process QR code.'))
        .finally(() => window.setTimeout(() => { scanLocked.current = false; }, 1800));
    }, () => {});
    return () => {
      scanner.clear().catch((error) => {
        console.error('Failed to stop attendance QR scanner:', error);
      });
    };
  }, []);

  return (
    <div className="dashboard-attendance-scanner">
      <div id="attendance-qr-reader" />
      <p className="dashboard-help">Allow camera access and scan a member or trainer attendance QR. Scanning toggles check-in/check-out.</p>
      {scannerError && <p className="dashboard-alert error" role="alert">{scannerError}</p>}
    </div>
  );
}

export default function AttendanceManagement({ members, trainers, onAction }) {
  const [date, setDate] = useState(currentDate);
  const [records, setRecords] = useState([]);
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [scannerOpen, setScannerOpen] = useState(false);
  const [manual, setManual] = useState({
    attendeeType: 'MEMBER',
    memberId: '',
    trainerId: '',
    branchKey: 'bole'
  });
  const selectableMembers = members.filter((member) => (member.accountStatus || 'ACTIVE') === 'ACTIVE');
  const selectableTrainers = trainers.filter((trainer) => trainer.status === 'ACTIVE');

  const loadAttendance = useCallback(async () => {
    setLoading(true);
    setLoadError('');
    try {
      const [history, dailyReport] = await Promise.all([
        dashboardApi.attendanceHistory(date),
        dashboardApi.attendanceReport(date)
      ]);
      setRecords(history);
      setReport(dailyReport);
    } catch (error) {
      setLoadError(error.message || 'Unable to load attendance records.');
    } finally {
      setLoading(false);
    }
  }, [date]);

  useEffect(() => { loadAttendance(); }, [loadAttendance]);

  const recordCheckIn = async (event) => {
    event.preventDefault();
    const saved = await onAction(
      () => dashboardApi.checkInAttendance({
        attendeeType: manual.attendeeType,
        memberId: manual.attendeeType === 'MEMBER' ? manual.memberId : undefined,
        trainerId: manual.attendeeType === 'TRAINER' ? manual.trainerId : undefined,
        branchKey: manual.branchKey
      }),
      'Attendance check-in recorded.'
    );
    if (saved) {
      setManual((current) => ({
        ...current,
        memberId: '',
        trainerId: ''
      }));
      await loadAttendance();
    }
  };

  const scanQr = useCallback(async (token) => {
    const saved = await onAction(
      () => dashboardApi.scanAttendanceQr({ token, branchKey: manual.branchKey }),
      'QR attendance recorded.'
    );
    if (saved) await loadAttendance();
  }, [loadAttendance, manual.branchKey, onAction]);

  const checkOut = async (recordId) => {
    const saved = await onAction(
      () => dashboardApi.checkOutAttendance(recordId),
      'Attendance check-out recorded.'
    );
    if (saved) await loadAttendance();
  };

  const selectedAttendee = manual.attendeeType === 'MEMBER' ? manual.memberId : manual.trainerId;

  return (
    <div className="dashboard-content-stack">
      <div className="dashboard-page-heading">
        <div><p className="dashboard-eyebrow">MEMBERS & STAFF</p><h1>Attendance management</h1></div>
        <label className="dashboard-filter">Attendance date<input type="date" value={date} onChange={(event) => setDate(event.target.value)} /></label>
      </div>

      {report && (
        <div className="dashboard-stat-grid dashboard-attendance-stats">
          {[
            ['Total check-ins', report.totalCheckIns],
            ['Members checked in', report.membersCheckedIn],
            ['Trainers checked in', report.trainersCheckedIn],
            ['Currently checked in', report.currentlyCheckedIn]
          ].map(([label, count]) => (
            <article className="dashboard-stat-card" key={label}>
              <p>{label}</p><strong>{count}</strong>
            </article>
          ))}
        </div>
      )}

      <div className="dashboard-attendance-grid">
        <section className="dashboard-panel">
          <div className="dashboard-panel-heading">
            <div><p className="dashboard-eyebrow">FRONT DESK</p><h2>Manual attendance</h2></div>
          </div>
          <form className="dashboard-form" onSubmit={recordCheckIn}>
            <label>Attendee type<select value={manual.attendeeType} onChange={(event) => setManual({
              ...manual,
              attendeeType: event.target.value,
              memberId: '',
              trainerId: ''
            })}>
              <option value="MEMBER">Member</option>
              <option value="TRAINER">Trainer</option>
            </select></label>
            {manual.attendeeType === 'MEMBER' ? (
              <label>Member<select value={manual.memberId} onChange={(event) => setManual({ ...manual, memberId: event.target.value })} required>
                <option value="">Select active member</option>
                {selectableMembers.map((member) => <option value={member._id} key={member._id}>{member.fullName} · {member.memberId}</option>)}
              </select></label>
            ) : (
              <label>Trainer<select value={manual.trainerId} onChange={(event) => setManual({ ...manual, trainerId: event.target.value })} required>
                <option value="">Select active trainer</option>
                {selectableTrainers.map((trainer) => <option value={trainer._id} key={trainer._id}>{trainer.fullName}</option>)}
              </select></label>
            )}
            <label>Branch<select value={manual.branchKey} onChange={(event) => setManual({ ...manual, branchKey: event.target.value })}>
              {Object.entries(branches).map(([key, label]) => <option value={key} key={key}>{label}</option>)}
            </select></label>
            <button className="dashboard-button primary" type="submit" disabled={!selectedAttendee}>Check in manually</button>
          </form>
        </section>

        <section className="dashboard-panel">
          <div className="dashboard-panel-heading">
            <div><p className="dashboard-eyebrow">QR CHECK-IN & OUT</p><h2>Scan attendance code</h2></div>
            <button className="dashboard-button secondary" onClick={() => setScannerOpen((open) => !open)}>
              {scannerOpen ? 'Stop scanner' : 'Start scanner'}
            </button>
          </div>
          <label className="dashboard-attendance-branch">Scan branch<select value={manual.branchKey} onChange={(event) => setManual({ ...manual, branchKey: event.target.value })}>
            {Object.entries(branches).map(([key, label]) => <option value={key} key={key}>{label}</option>)}
          </select></label>
          {scannerOpen ? (
            <AttendanceQrScanner onScan={scanQr} />
          ) : (
            <p className="dashboard-empty">Start the camera scanner, then scan a member or trainer’s QR code. Repeat a scan to check out.</p>
          )}
        </section>
      </div>

      <section className="dashboard-panel">
        <div className="dashboard-panel-heading">
          <div><p className="dashboard-eyebrow">VISIT REGISTER</p><h2>Attendance history · {date}</h2></div>
          <span className="dashboard-muted">{loading ? 'Refreshing…' : `${records.length} records`}</span>
        </div>
        {loadError && <p className="dashboard-alert error" role="alert">{loadError}</p>}
        {records.length ? (
          <div className="dashboard-table-wrap">
            <table className="dashboard-table">
              <thead><tr><th>Attendee</th><th>Type</th><th>Branch</th><th>Check-in</th><th>Check-out</th><th>Method</th><th>Action</th></tr></thead>
              <tbody>
                {records.map((record) => (
                  <tr key={record._id}>
                    <td><strong>{personName(record)}</strong><span>{record.member?.memberId || record.trainer?.role || ''}</span></td>
                    <td>{record.attendeeType}</td>
                    <td>{branches[record.branchKey] || record.branchKey}</td>
                    <td>{displayDate(record.checkInAt)}</td>
                    <td>{displayDate(record.checkOutAt)}</td>
                    <td>{record.checkInMethod}</td>
                    <td>{record.open
                      ? <button className="dashboard-button secondary" onClick={() => checkOut(record._id)}>Check out</button>
                      : <span>Complete</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : !loading && <p className="dashboard-empty">No attendance records for this date.</p>}
      </section>

      <section className="dashboard-panel">
        <div className="dashboard-panel-heading">
          <div><p className="dashboard-eyebrow">MEMBERSHIP FOLLOW-UP</p><h2>Frequently absent members</h2></div>
          <span className="dashboard-muted">No visit in the last 30 days · {report?.absentMembers?.length || 0}</span>
        </div>
        {report?.absentMembers?.length ? (
          <div className="dashboard-table-wrap">
            <table className="dashboard-table">
              <thead><tr><th>Member</th><th>Member ID</th><th>Follow-up</th></tr></thead>
              <tbody>
                {report.absentMembers.map((member) => (
                  <tr key={member.memberId}>
                    <td>{member.fullName}</td><td>{member.memberCode}</td><td>No recorded check-in for 30 days</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : <p className="dashboard-empty">All active members have a check-in within the last 30 days.</p>}
        <p className="dashboard-help">Only active member accounts with an active membership are included. A check-in is required for attendance to be recorded.</p>
      </section>
    </div>
  );
}
