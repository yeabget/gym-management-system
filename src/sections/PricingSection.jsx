import React, { useState } from 'react';
import SectionTitle from '../components/SectionTitle';
import Button from '../components/Button';
import { dayPassesData, plansData } from '../data/plans';
import { useLanguage } from '../LanguageContext';

export default function PricingSection() {
  const { t } = useLanguage();
  const [startIndex, setStartIndex] = useState(0);
  const visiblePlans = Array.from(
    { length: 3 },
    (_, offset) => plansData[(startIndex + offset) % plansData.length]
  );

  return (
    <section className="section pricing-section">
      <div className="container">
        <SectionTitle subtitle="PRICING PLANS" title="CHOOSE YOUR MEMBERSHIP" centered />
        <div className="pricing-carousel">
          <button
            type="button"
            className="pricing-arrow"
            aria-label={t('Back')}
            aria-controls="pricing-plans-grid"
            onClick={() => setStartIndex((current) => (current - 1 + plansData.length) % plansData.length)}
          >
            <svg aria-hidden="true" viewBox="0 0 24 24">
              <path d="m15 18-6-6 6-6" />
            </svg>
          </button>
          <div className="pricing-grid" id="pricing-plans-grid">
            {visiblePlans.map((plan) => (
              <div key={plan.id} className="pricing-card">
                <h3>{t(plan.name)}</h3>
                <p className="plan-note">{t(plan.note)}</p>
                <ul className="plan-periods">
                  {plan.periods.map((period) => (
                    <li key={period.duration}>
                      <span>{t(period.duration)}</span>
                      <span className="plan-amount">
                        <strong>{t(period.price)}</strong> ETB
                      </span>
                    </li>
                  ))}
                </ul>
                <Button variant="outline" className="w-full">
                  {t('Select Plan')}
                </Button>
              </div>
            ))}
          </div>
          <button
            type="button"
            className="pricing-arrow"
            aria-label={t('Next')}
            aria-controls="pricing-plans-grid"
            onClick={() => setStartIndex((current) => (current + 1) % plansData.length)}
          >
            <svg aria-hidden="true" viewBox="0 0 24 24">
              <path d="m9 18 6-6-6-6" />
            </svg>
          </button>
        </div>
        <h3 className="day-pass-heading">{t('DAY PASSES & CONSULTATIONS')}</h3>
        <p className="day-pass-description">
          <strong>Day passes</strong> are single-visit tickets that let you use the gym or join a class for one day without buying a multi-month membership, while <strong>one-time consultations</strong> are standalone single appointments with an on-site specialist.
        </p>
        <div className="day-pass-grid">
          {dayPassesData.map((pass) => (
            <div key={pass.id} className="day-pass-card">
              <h4>{t(pass.name)}</h4>
              <div className="day-pass-pricing">
                <p className="day-pass-price">{t(pass.price)} ETB</p>
                {pass.note && <p className="day-pass-note">{t(pass.note)}</p>}
              </div>
              <Button variant="outline" className="w-full">
                {t('Select Plan')}
              </Button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}