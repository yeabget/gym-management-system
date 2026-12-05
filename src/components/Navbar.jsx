import React, { useEffect, useRef, useState } from 'react';
import logo from '../assets/logo.jfif';
import chevronDown from '../assets/chevron-down.svg';
import { useLanguage } from '../LanguageContext';

export default function Navbar({ activePage, setActivePage }) {
  const [isOpen, setIsOpen] = useState(false);
  const [isLanguageOpen, setIsLanguageOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  const { language, setLanguage, t } = useLanguage();
  const languageSwitcherRef = useRef(null);

  // Track scroll position to trigger transparent -> black navbar
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 50) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close language dropdown on click outside or Escape
  useEffect(() => {
    if (!isLanguageOpen) return undefined;

    const handlePointerDown = (event) => {
      if (languageSwitcherRef.current && !languageSwitcherRef.current.contains(event.target)) {
        setIsLanguageOpen(false);
      }
    };
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setIsLanguageOpen(false);
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isLanguageOpen]);

  const navLinks = [
    { name: 'Home', id: 'home' },
    { name: 'About', id: 'about' },
    { name: 'Services', id: 'classes' },
    { name: 'Trainers', id: 'trainers' },
    { name: 'Gallery', id: 'gallery' },
    { name: 'Membership', id: 'membership' },
    { name: 'Contact', id: 'contact' }
  ];

  const handleNavClick = (id) => {
    setActivePage(id);
    setIsOpen(false);
  };

  return (
    <nav className={`navbar ${isScrolled ? 'scrolled' : 'transparent'}`}>
      <div className="navbar-container">
        <div className="navbar-logo" onClick={() => handleNavClick('home')}>
          <img src={logo} alt={t('SweatBox Gym')} />
        </div>

        <div className={`nav-menu ${isOpen ? 'active' : ''}`}>
          {navLinks.map((link) => (
            <button
              key={link.id}
              className={`nav-link ${activePage === link.id ? 'active' : ''}`}
              onClick={() => handleNavClick(link.id)}
            >
              {t(link.name)}
            </button>
          ))}
          <a className="nav-link member-portal-link" href="/member">
            {t('Member Portal')}
          </a>
        </div>

        <div className="language-switcher" ref={languageSwitcherRef}>
          <button
            type="button"
            className="language-toggle"
            aria-label={t('Select language')}
            aria-haspopup="menu"
            aria-expanded={isLanguageOpen}
            onClick={() => setIsLanguageOpen((open) => !open)}
          >
            {language === 'en' ? 'EN' : 'አማ'}
            <img
              src={chevronDown}
              className={`language-caret ${isLanguageOpen ? 'open' : ''}`}
              alt=""
              aria-hidden="true"
            />
          </button>
          {isLanguageOpen && (
            <div className="language-options" role="menu">
              <button
                type="button"
                className={`language-option ${language === 'en' ? 'active' : ''}`}
                role="menuitemradio"
                aria-checked={language === 'en'}
                onClick={() => {
                  setLanguage('en');
                  setIsLanguageOpen(false);
                }}
              >
                {t('English')}
              </button>
              <button
                type="button"
                className={`language-option ${language === 'am' ? 'active' : ''}`}
                role="menuitemradio"
                aria-checked={language === 'am'}
                onClick={() => {
                  setLanguage('am');
                  setIsLanguageOpen(false);
                }}
              >
                {t('Amharic')}
              </button>
            </div>
          )}
        </div>

        <button className="hamburger" onClick={() => setIsOpen(!isOpen)} aria-label={t('Toggle menu')}>
          <span className={`bar ${isOpen ? 'open' : ''}`}></span>
          <span className={`bar ${isOpen ? 'open' : ''}`}></span>
          <span className={`bar ${isOpen ? 'open' : ''}`}></span>
        </button>
      </div>
    </nav>
  );
}