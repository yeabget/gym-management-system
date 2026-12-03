import React, { useEffect, useState } from 'react';
import Button from '../components/Button';
import profile1 from '../assets/profile1.png';
import profile2 from '../assets/profile2.jfif';
import profile3 from '../assets/profile3.png';
import profile4 from '../assets/profile4.jfif';
import profile5 from '../assets/profile5.png';
import profile6 from '../assets/profile6.jfif';
import profile7 from '../assets/profile7.jfif';
import { useLanguage } from '../LanguageContext';

const heroImages = [profile1, profile3, profile5];

export default function Hero({ setActivePage }) {
  const [activeImage, setActiveImage] = useState(0);
  const { t } = useLanguage();

  useEffect(() => {
    const intervalId = window.setInterval(() => {
      setActiveImage((currentImage) => (currentImage + 1) % heroImages.length);
    }, 3000);

    return () => window.clearInterval(intervalId);
  }, []);

  return (
    <section className="hero">
      <div className="hero-slideshow" aria-hidden="true">
        {heroImages.map((image, index) => (
          <div
            key={image}
            className={`hero-slide ${index === activeImage ? 'active' : ''}`}
            style={{ backgroundImage: `url(${image})` }}
          />
        ))}
      </div>
      <div className="hero-overlay" aria-hidden="true"></div>
      <div className="hero-content">
        <h1 className="hero-title">
          {t('SWEATBOX')} <span>{t('GYM')}</span>
        </h1>
        <p className="hero-description">
          {t('Stay active. Train hard. Make every moment count.')}
        </p>
        <div className="hero-buttons">
          <Button variant="primary" size="lg" onClick={() => setActivePage('membership')}>
            {t('Join Now')}
          </Button>
          <Button variant="outline" size="lg" onClick={() => setActivePage('trainers')}>
            {t('Explore Class')}
          </Button>
        </div>
      </div>
    </section>
  );
}