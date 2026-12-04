import React, { useEffect, useState } from 'react';
import SectionTitle from '../components/SectionTitle';
import Button from '../components/Button';
import { api } from '../api';
import { useLanguage } from '../LanguageContext';

const scheduleSectionStyles = `
  .schedule-section {
    background-color: #ffffff;
    color: #121214;
    padding: 88px 0;
  }

  .schedule-topbar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    padding: 18px 20px;
    background: #f7f7f8;
    border: 1px solid #e6e6ea;
    border-radius: 12px;
    margin-bottom: 28px;
  }

  .branch-pills {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }

  .branch-pill {
    appearance: none;
    background: transparent;
    border: 1px solid transparent;
    color: #52525b;
    padding: 9px 18px;
    font-size: 13px;
    font-weight: 800;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    border-radius: 8px;
    cursor: pointer;
    transition: background-color 0.2s ease, color 0.2s ease, border-color 0.2s ease;
  }

  .branch-pill:hover {
    color: #121214;
    background: #ececef;
  }

  .branch-pill.active {
    background: #121214;
    color: #ffffff;
  }

  .branch-meta {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 14px;
    font-size: 13px;
    color: #52525b;
  }

  .branch-meta strong {
    color: #121214;
    font-weight: 700;
  }

  .off-peak-chip {
    background: #fff4cc;
    color: #121214;
    border: 1px solid #f2c94c;
    padding: 4px 10px;
    border-radius: 999px;
    font-size: 12px;
    font-weight: 700;
  }

  .timetable-list {
    display: flex;
    flex-direction: column;
    gap: 14px;
  }

  .timetable-row {
    display: grid;
    grid-template-columns: 180px minmax(0, 1.6fr) auto auto;
    align-items: center;
    gap: 24px;
    padding: 22px 24px;
    background: #ffffff;
    border: 1px solid #e6e6ea;
    border-left: 4px solid var(--primary-color, #ffb800);
    border-radius: 10px;
    transition: border-color 0.2s ease, box-shadow 0.2s ease, transform 0.2s ease;
  }

  .timetable-row:hover {
    border-color: #d4d4d8;
    border-left-color: var(--primary-color, #ffb800);
    box-shadow: 0 8px 24px rgba(18, 18, 20, 0.05);
    transform: translateY(-1px);
  }

  .slot-time-block {
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  .slot-time {
    font-size: 15px;
    font-weight: 800;
    color: #121214;
    letter-spacing: -0.01em;
  }

  .slot-category {
    font-size: 11px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    color: #71717a;
  }

  .slot-main {
    min-width: 0;
  }

  .slot-title {
    margin: 0 0 4px;
    font-size: 18px;
    font-weight: 800;
    text-transform: uppercase;
    color: #121214;
  }

  .slot-coach {
    margin: 0;
    font-size: 13px;
    color: #52525b;
  }

  .slot-coach strong {
    color: #121214;
  }

  .slot-days {
    display: flex;
    gap: 5px;
  }

  .slot-day-pill {
    width: 34px;
    height: 26px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    font-size: 11px;
    font-weight: 700;
    border-radius: 6px;
    background: #f4f4f6;
    color: #a1a1aa;
  }

  .slot-day-pill.active {
    background: #121214;
    color: #ffffff;
  }

  .slot-action {
    flex-shrink: 0;
  }

  @media (max-width: 900px) {
    .timetable-row {
      grid-template-columns: 1fr;
      gap: 14px;
    }

    .slot-action {
      width: 100%;
    }
  }
`;

const scheduleData = {
  bole: {
    hours: '5:00 AM – 10:00 PM Daily',
    offPeak: '11:00 AM – 3:00 PM Daily',
    slots: [
      {
        id: 'b1',
        title: 'Morning Group Classes',
        category: 'Group Fitness',
        time: '9:00 AM – 10:00 AM',
        coach: 'Staff Coach',
        days: ['Mon', 'Wed', 'Fri']
      },
      {
        id: 'b2',
        title: 'Evening CrossFit Group',
        category: 'CrossFit / HIIT',
        time: '6:00 PM',
        coach: 'Coach Esubalew',
        days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri']
      },
      {
        id: 'b3',
        title: 'Off-Peak Open Gym Window',
        category: 'Open Gym',
        time: '11:00 AM – 3:00 PM',
        coach: 'Self-Guided Access',
        days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
      }
    ]
  },
  bisrate: {
    hours: 'Mon–Sat 5:00 AM – 10:00 PM · Sun 8:00 AM – 10:00 PM',
    offPeak: '11:00 AM – 3:00 PM Daily',
    slots: [
      {
        id: 'bg1',
        title: 'Evening Group Classes',
        category: 'Group Fitness',
        time: '5:00 PM – 6:00 PM',
        coach: 'Staff Coach',
        days: ['Mon', 'Wed', 'Fri']
      },
      {
        id: 'bg2',
        title: 'Saturday Early Session',
        category: 'Weekend Conditioning',
        time: '7:00 AM – 8:00 AM',
        coach: 'Staff Coach',
        days: ['Sat']
      },
      {
        id: 'bg3',
        title: 'Saturday Mid-Morning Session',
        category: 'Weekend Conditioning',
        time: '9:00 AM – 10:00 AM',
        coach: 'Staff Coach',
        days: ['Sat']
      }
    ]
  },
  summit: {
    hours: '5:00 AM – 10:00 PM Daily',
    offPeak: '11:00 AM – 3:00 PM Daily',
    slots: [
      {
        id: 's1',
        title: 'Weekday Group Sessions',
        category: 'Group Fitness',
        time: 'Weekday Slots',
        coach: 'Staff Coach',
        days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri']
      },
      {
        id: 's2',
        title: 'Saturday Group Fitness',
        category: 'Weekend Group',
        time: 'Morning Slots',
        coach: 'Staff Coach',
        days: ['Sat']
      }
    ]
  }
};

const ALL_DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export default function ScheduleSection() {
  const { t } = useLanguage();
  const [activeBranch, setActiveBranch] = useState('bole');
  const [liveSchedules, setLiveSchedules] = useState({});
  const [failedBranches, setFailedBranches] = useState({});

  useEffect(() => {
    let active = true;

    const loadSchedule = async () => {
      try {
        const schedule = await api.getSchedule(activeBranch);
        if (!schedule || !Array.isArray(schedule.slots) || schedule.slots.length === 0) {
          throw new Error('The schedule response is empty or has an invalid shape.');
        }

        if (active) {
          setLiveSchedules((current) => ({ ...current, [activeBranch]: schedule }));
          setFailedBranches((current) => ({ ...current, [activeBranch]: false }));
        }
      } catch (error) {
        console.error(`Failed to load the ${activeBranch} schedule:`, error);
        if (active) {
          setFailedBranches((current) => ({ ...current, [activeBranch]: true }));
        }
      }
    };

    loadSchedule();
    return () => {
      active = false;
    };
  }, [activeBranch]);

  const currentBranch = liveSchedules[activeBranch] || scheduleData[activeBranch];

  return (
    <section className="section schedule-section">
      <style>{scheduleSectionStyles}</style>

      <div className="container">
        <SectionTitle
          subtitle={t('CLASS SCHEDULE')}
          title={t('RECURRING CLASS SLOTS')}
          centered
        />

        {failedBranches[activeBranch] && (
          <p className="api-status-message" role="status">
            {t('Could not load the live schedule. Showing the built-in schedule.')}
          </p>
        )}

        <div className="schedule-topbar">
          <div className="branch-pills" role="tablist" aria-label={t('Gym branches')}>
            <button
              type="button"
              role="tab"
              aria-selected={activeBranch === 'bole'}
              className={`branch-pill ${activeBranch === 'bole' ? 'active' : ''}`}
              onClick={() => setActiveBranch('bole')}
            >
              {t('Bole')}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeBranch === 'bisrate'}
              className={`branch-pill ${activeBranch === 'bisrate' ? 'active' : ''}`}
              onClick={() => setActiveBranch('bisrate')}
            >
              {t('Bisrate Gebriel / Sarbet')}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeBranch === 'summit'}
              className={`branch-pill ${activeBranch === 'summit' ? 'active' : ''}`}
              onClick={() => setActiveBranch('summit')}
            >
              {t('Summit')}
            </button>
          </div>

          <div className="branch-meta">
            <span>
              <strong>{t('Hours:')}</strong> {t(currentBranch.hours)}
            </span>
            <span className="off-peak-chip">
              {t('Off-Peak:')} {t(currentBranch.offPeak)}
            </span>
          </div>
        </div>

        <div className="timetable-list">
          {currentBranch.slots.map((slot) => (
            <div key={slot.id} className="timetable-row">
              <div className="slot-time-block">
                <span className="slot-time">{t(slot.time)}</span>
                <span className="slot-category">{t(slot.category)}</span>
              </div>

              <div className="slot-main">
                <h3 className="slot-title">{t(slot.title)}</h3>
                <p className="slot-coach">
                  {t('Coach / Access:')} <strong>{t(slot.coach)}</strong>
                </p>
              </div>

              <div className="slot-days" aria-label={t('Scheduled days')}>
                {ALL_DAYS.map((day) => (
                  <span
                    key={day}
                    className={`slot-day-pill ${slot.days.includes(day) ? 'active' : ''}`}
                  >
                    {t(day).slice(0, 1)}
                  </span>
                ))}
              </div>

              <div className="slot-action">
                <Button variant="outline">{t('Book Session')}</Button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}