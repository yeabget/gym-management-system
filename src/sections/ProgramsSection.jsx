import React from 'react';
import { useLanguage } from '../LanguageContext';

export default function ProgramsSection() {
  const { t } = useLanguage();

  const programs = [
    { title: 'Cross Training', img: 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&w=600&q=80' },
    { title: 'Powerlifting Base', img: 'https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?auto=format&fit=crop&w=600&q=80' },
    { title: 'HIIT & Conditioning', img: 'https://images.unsplash.com/photo-1601422407692-ec4eeec1d9b3?auto=format&fit=crop&w=600&q=80' }
  ];

  return (
    <section className="section programs-section">
      <div className="container">
        <div className="programs-grid">
          {programs.map((prog, idx) => (
            <div key={idx} className="program-card">
              <img src={prog.img} alt={t(prog.title)} />
              <div className="program-content">
                <h3>{t(prog.title)}</h3>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}