import React from 'react';
import Hero from '../sections/Hero';
import AboutSection from '../sections/AboutSection';
import TransformationSection from '../sections/TransformationSection';
import ServicesSection from '../sections/ServicesSection';
import TrainersSection from '../sections/TrainersSection';
import PricingSection from '../sections/PricingSection';
import ContactSection from '../sections/ContactSection';
import ScheduleSection from '../sections/ScheduleSection';
import { useLanguage } from '../LanguageContext';
import GallerySection from '../sections/GallerySection';

export default function Home({ setActivePage }) {
  const { t } = useLanguage();

  return (
    <div className="page-home">
      <Hero setActivePage={setActivePage} />
      <div
        className="home-marquee"
        aria-label={t('Strength, discipline, progress, consistency, power, and endurance')}
      >
        <div className="home-marquee-track" aria-hidden="true">
          {[0, 1].map((group) => (
            <div className="home-marquee-group" key={group}>
              <span>{t('STRENGTH')}</span>
              <span className="marquee-separator">/</span>
              <span>{t('DISCIPLINE')}</span>
              <span className="marquee-separator">/</span>
              <span>{t('PROGRESS')}</span>
              <span className="marquee-separator">/</span>
              <span>{t('CONSISTENCY')}</span>
              <span className="marquee-separator">/</span>
              <span>{t('POWER')}</span>
              <span className="marquee-separator">/</span>
              <span>{t('ENDURANCE')}</span>
              <span className="marquee-separator">/</span>
            </div>
          ))}
        </div>
      </div>
      <AboutSection setActivePage={setActivePage} />
      <TransformationSection />
      <ServicesSection />
      <TrainersSection />
      <GallerySection/>
      <PricingSection />
      <ScheduleSection/>
      <ContactSection />
    </div>
  );
}