import React, { useState } from 'react';
import SectionTitle from '../components/SectionTitle';
import { trainersData } from '../data/trainers';
import { useLanguage } from '../LanguageContext';

export default function TrainersSection() {
  const { t } = useLanguage();
  const [selectedBranch, setSelectedBranch] = useState('All');
  const branches = ['All', 'Sarbet', 'Bole'];
  const filteredTrainers = trainersData.filter((trainer) =>
    selectedBranch === 'All' || trainer.branch.includes(selectedBranch)
  );

  return (
    <section className="section trainers-section bg-dark">
      <div className="container">
        <SectionTitle subtitle="EXPERT TEAM" title="MEET OUR WORLD-CLASS COACHES" centered />
        <div className="branch-filter" role="group" aria-label="Choose a branch">
          {branches.map((branch) => (
            <button
              key={branch}
              type="button"
              className={`branch-filter-btn ${selectedBranch === branch ? 'active' : ''}`}
              aria-pressed={selectedBranch === branch}
              onClick={() => setSelectedBranch(branch)}
            >
              {branch}
            </button>
          ))}
        </div>
        <div className="trainers-grid">
          {filteredTrainers.map((trainer) => (
            <article key={trainer.id} className="trainer-card" tabIndex={0}>
              <div className="trainer-image-box">
                <img src={trainer.image} alt={trainer.name} />
                <h3 className="trainer-name">{trainer.name}</h3>
                <div className="trainer-overlay">
                  <h3>{trainer.name}</h3>
                  {(trainer.branch.includes('Sarbet') || trainer.branch === 'Bole') && (
                    <span className="trainer-location">
                      <svg aria-hidden="true" viewBox="0 0 24 24">
                        <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" />
                        <circle cx="12" cy="10" r="2.5" />
                      </svg>
                      {trainer.branch}
                    </span>
                  )}
                  <p className="trainer-role">{t(trainer.role)}</p>
                  <p className="trainer-description">{t(trainer.bio)}</p>
                  <ul className="trainer-specialties">
                    {trainer.specialties.map((specialty) => (
                      <li key={specialty}>{t(specialty)}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}