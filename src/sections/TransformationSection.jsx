import React from 'react';
import SectionTitle from '../components/SectionTitle';
import a1 from '../assets/a1.jpg';
import a2 from '../assets/a2.jpg';
import a3 from '../assets/a3.jpg';
import a4 from '../assets/a4.jpg';
import a5 from '../assets/a5.jpg';
import a6 from '../assets/a6.jpg';
import a7 from '../assets/a7.jpg';
import b1 from '../assets/b1.jpg';
import b2 from '../assets/b2.jpg';
import b3 from '../assets/b3.jpg';
import b4 from '../assets/b4.jpg';
import b5 from '../assets/b5.jpg';
import b6 from '../assets/b6.jpg';
import b7 from '../assets/b7.jpg';
import { useLanguage } from '../LanguageContext';

export default function TransformationSection() {
  const { t } = useLanguage();
  const transformations = [
    [b1, a1],
    [b2, a2],
    [b3, a3],
    [b4, a4],
    [b5, a5],
    [b6, a6],
    [b7, a7],
  ];

  return (
    <section className="section transformation-section">
      <div className="container">
        <SectionTitle
          subtitle="REAL RESULTS"
          title="BEFORE & AFTER"
          centered
        />
        <div className="transformation-carousel">
          <div className="transformation-track">
            {[0, 1].map((group) => (
              <div className="transformation-group" key={group} aria-hidden={group === 1}>
                {transformations.map(([before, after], index) => (
                  <article className="transformation-card" key={`${group}-${index}`}>
                    <div className="transformation-compare">
                      <div className="transformation-side">
                        <img src={before} alt={t('Member before starting their training')} />
                        <span className="transformation-label before">{t('BEFORE')}</span>
                      </div>
                      <div className="transformation-side">
                        <img src={after} alt={t('Member after training at Sweatbox')} />
                        <span className="transformation-label after">{t('AFTER')}</span>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
