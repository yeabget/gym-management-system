import React from 'react';
import logo from '../assets/logo.jfif';
import { useLanguage } from '../LanguageContext';

export default function Footer({ setActivePage }) {
  const { t } = useLanguage();

  const navigate = (id) => {
    setActivePage(id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="footer">
      <div className="footer-container">
        <div className="footer-col brand-col">
          <h3 className="footer-logo">
            <img src={logo} alt={t('SweatBox Gym')} />
          </h3>
          <p>{t('Transforming lives through elite training facilities, expert coaching, and a supportive fitness community.')}</p>
          <div className="social-links">
            <a href="https://www.instagram.com/sweatboxapg/" aria-label="Instagram" target="_blank" rel="noopener noreferrer">
              <svg aria-hidden="true" viewBox="0 0 24 24">
                <rect x="3" y="3" width="18" height="18" rx="5" />
                <circle cx="12" cy="12" r="4" />
                <circle className="social-icon-dot" cx="17.5" cy="6.5" r="1" />
              </svg>
            </a>
            <a href="https://www.tiktok.com/@sweatboxapg" aria-label="TikTok" target="_blank" rel="noopener noreferrer">
              <svg aria-hidden="true" viewBox="0 0 24 24">
                <path d="M19.6 7.1a6.6 6.6 0 0 1-4.1-1.7v8.1a6.1 6.1 0 1 1-5.3-6.1v3.4a2.8 2.8 0 1 0 1.9 2.7V2h3.4c.2 2.1 1.7 3.8 4.1 4.1z" />
              </svg>
            </a>
            <a href="https://web.facebook.com/p/sweatboxapg-100063940720079/?_rdc=1&_rdr#" aria-label="Facebook" target="_blank" rel="noopener noreferrer">
              <svg aria-hidden="true" viewBox="0 0 24 24">
                <path d="M13.5 21v-8h2.7l.4-3h-3.1V8.1c0-.9.3-1.6 1.6-1.6h1.7V3.8c-.3 0-1.5-.1-2.8-.1-2.8 0-4.7 1.7-4.7 4.9V10H6.5v3h2.8v8z" />
              </svg>
            </a>
          </div>
        </div>

        <div className="footer-col">
          <h4>{t('Quick Links')}</h4>
          <ul>
            <li><button onClick={() => navigate('home')}>{t('Home')}</button></li>
            <li><button onClick={() => navigate('about')}>{t('About Us')}</button></li>
            <li><button onClick={() => navigate('classes')}>{t('Classes')}</button></li>
            <li><button onClick={() => navigate('trainers')}>{t('Our Trainers')}</button></li>
            <li><button onClick={() => navigate('membership')}>{t('Membership')}</button></li>
          </ul>
        </div>

        <div className="footer-col">
          <h4>{t('Working Hours')}</h4>
          <p>
            <strong>{t('Sarbet / Bisrate Gabriel Branch')}</strong><br />
            Monday–Saturday: 5:00 AM – 10:00 PM<br />
            Sunday: 8:00 AM – 10:00 PM
          </p>
          <p>
            <strong>{t('Bole Branch')}</strong><br />
            Daily (Monday–Sunday): 5:00 AM – 10:00 PM
          </p>
          <p>
            <strong>{t('Summit Branch')}</strong><br />
            Generally 5:00 AM – 10:00 PM daily; hours may vary.
          </p>
        </div>

        <div className="footer-col">
          <h4>{t('Location')}</h4>
          <p>
            <strong>{t('Sarbet / Bisrate Gabriel Branch')}</strong><br />
            Lesotho St, around Bisrate Gabriel / Old Airport, near the South African Embassy and Zoma Museum.
          </p>
          <p>
            <strong>{t('Bole Branch')}</strong><br />
            Bole area, BL-03-655 Street / Bole Atlas.
          </p>
          <p><strong>{t('Summit Branch')}</strong></p>
        </div>
      </div>

      <div className="footer-bottom">
        <p>&copy; {new Date().getFullYear()} {t('SweatBox Gym Management. All Rights Reserved.')}</p>
      </div>
    </footer>
  );
}