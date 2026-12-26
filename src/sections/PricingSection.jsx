import React, { useEffect, useState } from 'react';
import SectionTitle from '../components/SectionTitle';
import Button from '../components/Button';
import { api } from '../api';
import { dayPassesData, plansData } from '../data/plans';
import { useLanguage } from '../LanguageContext';

const pricingSectionStyles = `
  .duration-filter-wrapper {
    display: flex;
    justify-content: center;
    margin-bottom: 32px;
  }

  .duration-filter {
    display: inline-flex;
    background: #1a1a1e;
    padding: 6px;
    border-radius: 10px;
    border: 1px solid rgba(255, 255, 255, 0.08);
    flex-wrap: wrap;
    justify-content: center;
  }

  .duration-btn {
    background: transparent;
    border: none;
    color: #aaaaaa;
    padding: 8px 20px;
    font-size: 14px;
    font-weight: 700;
    text-transform: uppercase;
    border-radius: 6px;
    cursor: pointer;
    transition: all 0.25s ease;
  }

  .duration-btn.active {
    background: var(--primary-color, #ffb800);
    color: #121214;
  }

  .pricing-grid {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 24px;
    align-items: stretch;
  }

  @media (max-width: 960px) {
    .pricing-grid {
      grid-template-columns: 1fr;
    }
  }

  .pricing-card {
    display: flex;
    flex-direction: column;
    height: 100%;
    position: relative;
  }

  .pricing-card.popular {
    border: 2px solid var(--primary-color, #ffb800);
  }

  .popular-badge {
    position: absolute;
    top: -12px;
    right: 20px;
    background: var(--primary-color, #ffb800);
    color: #121214;
    font-size: 11px;
    font-weight: 900;
    text-transform: uppercase;
    padding: 3px 10px;
    border-radius: 12px;
  }

  .plan-price-display {
    display: flex;
    align-items: baseline;
    gap: 6px;
    margin: 16px 0 20px;
  }

  .price-amount {
    font-size: 34px;
    font-weight: 900;
    color: #ffffff;
    line-height: 1;
  }

  .price-currency {
    font-size: 14px;
    font-weight: 800;
    color: var(--primary-color, #ffb800);
  }

  .price-duration {
    font-size: 13px;
    color: #999999;
  }

  .card-bullets-list {
    list-style: none;
    padding: 0;
    margin: 0 0 24px 0;
    display: flex;
    flex-direction: column;
    gap: 10px;
    text-align: left;
  }

  .card-bullets-list li {
    font-size: 13px;
    color: #dddddd;
    display: flex;
    align-items: flex-start;
    gap: 8px;
    line-height: 1.45;
  }

  .card-bullets-list .bullet-dot {
    color: var(--primary-color, #ffb800);
    font-weight: 900;
    flex-shrink: 0;
  }

  .card-bullets-list li.sub-bullet {
    padding-left: 16px;
    color: #bbbbbb;
  }

  .card-btn-wrap {
    margin-top: auto;
    padding-top: 8px;
    width: 100%;
  }

  .day-pass-grid {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 24px;
    align-items: stretch;
  }

  @media (max-width: 960px) {
    .day-pass-grid {
      grid-template-columns: 1fr;
    }
  }

  .day-pass-card {
    display: flex;
    flex-direction: column;
    height: 100%;
  }

  .day-pass-card .day-pass-pricing {
    margin-bottom: 16px;
  }

  .day-pass-toggle-wrap {
    display: flex;
    justify-content: center;
    margin-top: 28px;
  }

  @media (max-width: 768px) {
    .pricing-grid > .pricing-card:nth-child(n + 2) {
      display: none;
    }
  }
`;

function getPlanBullets(plan) {
  const key = `${plan.id ?? ''} ${plan.name ?? ''}`.toLowerCase();

  if (key.includes('off-peak') || key.includes('off peak')) {
    return [
      { text: 'Self-guided gym & equipment access (11:00 AM–3:00 PM only)' },
      { text: 'Floor trainers available on request (no dedicated coach)' },
      { text: 'No group class access included' }
    ];
  }

  if (key.includes('personal')) {
    return [
      { text: 'Dedicated 1-on-1 coach (fat loss, strength, boxing/kickboxing)' },
      { text: 'Includes full-day general gym access' },
      { text: 'Base plan + separate trainer fee based on coach & schedule' }
    ];
  }

  if (key.includes('crossfit') && key.includes('pro')) {
    return [
      { text: 'Expanded CrossFit, HIIT, weightlifting & performance sessions' },
      { text: 'Group coach included in package' },
      { text: 'Class-only access: no solo open-gym workouts outside scheduled classes' }
    ];
  }

  if (key.includes('crossfit')) {
    return [
      { text: 'Scheduled CrossFit, HIIT & Olympic weightlifting group classes' },
      { text: 'Group coach included in package' },
      { text: 'Class-only tier: no separate personal gym floor workouts outside class' }
    ];
  }

  if (key.includes('group')) {
    return [
      { text: 'All-in-one bundle: group classes + full Individual open-gym access' },
      { text: 'Group coach included in package' },
      { text: 'Train in group sessions and work out independently anytime' }
    ];
  }

  return [
    { text: 'Full-day open-gym access during all operating hours' },
    { text: 'Floor trainers available on request (no dedicated coach)' },
    { text: 'No group class access included' }
  ];
}

function getDayPassBullets(pass) {
  const key = `${pass.id ?? ''} ${pass.name ?? ''}`.toLowerCase();

  if (key.includes('standard') || key.includes('gym')) {
    return [
      {
        text: 'Gives you full, one-day access to the gym floor, cardio machines, free weights, and strength equipment to work out on your own.'
      },
      {
        text: 'With a trainer (1,499 ETB): Adds a 1-on-1 personal training session to your day pass (an extra 500 ETB for a dedicated coach to guide your workout).',
        sub: true
      }
    ];
  }

  if (key.includes('boxing') || key.includes('kickboxing')) {
    return [
      {
        text: 'Grants single-session access to specialized combat fitness coaching and equipment for boxing, kickboxing, or Muay Thai training.'
      }
    ];
  }

  if (key.includes('group') || key.includes('class')) {
    return [
      {
        text: 'Covers drop-in entry to a scheduled, instructor-led group session (such as CrossFit, strength & conditioning, or HIIT).'
      }
    ];
  }

  if (key.includes('kids') || key.includes('gymnastics')) {
    return [
      {
        text: "A single-session pass for children's gymnastics classes, focused on movement, coordination, and foundational gymnastics skills."
      }
    ];
  }

  if (key.includes('nutritional') || key.includes('nutrition') || key.includes('consult')) {
    return [
      {
        text: 'A one-on-one session with a specialist to review your diet and create a meal or nutrition plan tailored to your fitness goals (weight loss, muscle gain, or general health).'
      }
    ];
  }

  return [
    {
      text: 'Single-visit access for the selected day pass or specialist consultation.'
    }
  ];
}

export default function PricingSection({ onSelectPlan }) {
  const { t } = useLanguage();
  const [plans, setPlans] = useState(plansData);
  const [dayPasses, setDayPasses] = useState(dayPassesData);
  const [dataWarnings, setDataWarnings] = useState([]);
  const [selectedDuration, setSelectedDuration] = useState('3 Months');
  const [startIndex, setStartIndex] = useState(0);
  const [showAllDayPasses, setShowAllDayPasses] = useState(false);

  useEffect(() => {
    let active = true;

    const loadPricing = async () => {
      const [plansResult, dayPassesResult] = await Promise.allSettled([
        api.getPlans(),
        api.getDayPasses()
      ]);

      if (!active) return;

      const warnings = [];
      if (plansResult.status === 'fulfilled' && Array.isArray(plansResult.value)) {
        if (plansResult.value.length > 0) {
          setPlans(plansResult.value);
          setStartIndex(0);
        } else {
          warnings.push('No membership plans are saved in the database. Showing built-in prices.');
        }
      } else {
        if (plansResult.status === 'rejected') {
          console.error('Failed to load membership plans:', plansResult.reason);
        }
        warnings.push('Could not load live membership plans. Showing built-in prices.');
      }

      if (dayPassesResult.status === 'fulfilled' && Array.isArray(dayPassesResult.value)) {
        if (dayPassesResult.value.length > 0) {
          setDayPasses(dayPassesResult.value);
        } else {
          warnings.push('No day passes are saved in the database. Showing built-in prices.');
        }
      } else {
        if (dayPassesResult.status === 'rejected') {
          console.error('Failed to load day passes:', dayPassesResult.reason);
        }
        warnings.push('Could not load live day passes. Showing built-in prices.');
      }

      setDataWarnings(warnings);
    };

    loadPricing();
    return () => {
      active = false;
    };
  }, []);

  const visiblePlans = Array.from(
    { length: Math.min(3, plans.length) },
    (_, offset) => plans[(startIndex + offset) % plans.length]
  );

  const hasMoreDayPasses = dayPasses.length > 3;
  const visibleDayPasses = showAllDayPasses ? dayPasses : dayPasses.slice(0, 3);
  const durationOptions = ['3 Months', '6 Months', '12 Months'];

  return (
    <section className="section pricing-section">
      <style>{pricingSectionStyles}</style>

      <div className="container">
        <SectionTitle
          subtitle={t('PRICING PLANS')}
          title={t('CHOOSE YOUR MEMBERSHIP')}
          centered
        />

        {dataWarnings.map((warning) => (
          <p className="api-status-message" role="status" key={warning}>{t(warning)}</p>
        ))}

        <div className="duration-filter-wrapper">
          <div className="duration-filter" role="group" aria-label={t('Membership duration')}>
            {durationOptions.map((duration) => (
              <button
                key={duration}
                type="button"
                className={`duration-btn ${selectedDuration === duration ? 'active' : ''}`}
                onClick={() => setSelectedDuration(duration)}
              >
                {t(duration)}
              </button>
            ))}
          </div>
        </div>

        <div className="pricing-carousel">
          <button
            type="button"
            className="pricing-arrow"
            aria-label={t('Back')}
            aria-controls="pricing-plans-grid"
            onClick={() =>
              setStartIndex((current) => (current - 1 + plans.length) % plans.length)
            }
          >
            <svg aria-hidden="true" viewBox="0 0 24 24">
              <path d="m15 18-6-6 6-6" />
            </svg>
          </button>

          <div className="pricing-grid" id="pricing-plans-grid">
            {visiblePlans.map((plan) => {
              const matchedPeriod =
                plan.periods?.find((p) => p.duration === selectedDuration) ||
                plan.periods?.[0];
              const registrationDuration = matchedPeriod?.duration ?? selectedDuration;
              const registrationPrice = matchedPeriod?.price ?? plan.price;

              const bullets = getPlanBullets(plan);

              return (
                <div
                  key={plan.id}
                  className={`pricing-card ${plan.isPopular ? 'popular' : ''}`}
                >
                  {plan.isPopular && (
                    <span className="popular-badge">{t('Most Popular')}</span>
                  )}

                  <h3>{t(plan.name)}</h3>
                  {plan.note && <p className="plan-note">{t(plan.note)}</p>}

                  <div className="plan-price-display">
                    <span className="price-amount">
                      {t(registrationPrice)}
                    </span>
                    <span className="price-currency">ETB</span>
                    <span className="price-duration">
                      / {t(registrationDuration)}
                    </span>
                  </div>

                  <ul className="card-bullets-list">
                    {bullets.map((item, idx) => (
                      <li key={idx} className={item.sub ? 'sub-bullet' : ''}>
                        <span className="bullet-dot">{item.sub ? '◦' : '•'}</span>
                        <span>{t(item.text)}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="card-btn-wrap">
                    <Button
                      variant={plan.isPopular ? 'primary' : 'outline'}
                      className="w-full"
                      onClick={() =>
                        onSelectPlan?.({
                          type: 'membership',
                          planName: plan.name,
                          duration: registrationDuration,
                          price: registrationPrice
                        })
                      }
                    >
                      {t('Select Plan')}
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>

          <button
            type="button"
            className="pricing-arrow"
            aria-label={t('Next')}
            aria-controls="pricing-plans-grid"
            onClick={() =>
              setStartIndex((current) => (current + 1) % plans.length)
            }
          >
            <svg aria-hidden="true" viewBox="0 0 24 24">
              <path d="m9 18 6-6-6-6" />
            </svg>
          </button>
        </div>

        <h3 className="day-pass-heading">{t('DAY PASSES & CONSULTATIONS')}</h3>
        <p className="day-pass-description">
          <strong>{t('Day passes')}</strong>{' '}
          {t(
            'are single-visit tickets that let you use the gym or join a class for one day without buying a multi-month membership, while'
          )}{' '}
          <strong>{t('one-time consultations')}</strong>{' '}
          {t('are standalone single appointments with an on-site specialist.')}
        </p>

        <div className="day-pass-grid">
          {visibleDayPasses.map((pass) => {
            const passBullets = getDayPassBullets(pass);

            return (
              <div key={pass.id} className="day-pass-card">
                <h4>{t(pass.name)}</h4>
                <div className="day-pass-pricing">
                  <p className="day-pass-price">{t(pass.price)} ETB</p>
                  {pass.note && <p className="day-pass-note">{t(pass.note)}</p>}
                </div>

                <ul className="card-bullets-list">
                  {passBullets.map((item, idx) => (
                    <li key={idx} className={item.sub ? 'sub-bullet' : ''}>
                      <span className="bullet-dot">{item.sub ? '◦' : '•'}</span>
                      <span>{t(item.text)}</span>
                    </li>
                  ))}
                </ul>

                <div className="card-btn-wrap">
                  <Button
                    variant="outline"
                    className="w-full"
                    onClick={() =>
                      onSelectPlan?.({
                        type: 'dayPass',
                        planName: pass.name,
                        duration: `${pass.id ?? ''} ${pass.name ?? ''}`.toLowerCase().includes('consult') ? 'One-time' : '1 Day',
                        price: pass.price
                      })
                    }
                  >
                    {t('Select Plan')}
                  </Button>
                </div>
              </div>
            );
          })}
        </div>

        {hasMoreDayPasses && (
          <div className="day-pass-toggle-wrap">
            <Button
              variant="outline"
              onClick={() => setShowAllDayPasses((prev) => !prev)}
            >
              {showAllDayPasses
                ? t('Show Less')
                : `${t('Show All')} (${dayPasses.length})`}
            </Button>
          </div>
        )}
      </div>
    </section>
  );
}
