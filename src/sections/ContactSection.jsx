import React, { useState } from 'react';
import SectionTitle from '../components/SectionTitle';
import Button from '../components/Button';
import { api } from '../api';
import { useLanguage } from '../LanguageContext';

export default function ContactSection() {
  const { t } = useLanguage();
  const [formData, setFormData] = useState({ name: '', email: '', phone: '', message: '' });
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submissionError, setSubmissionError] = useState('');
  const branches = [
    {
      name: 'Sarbet / Bisrate Gabriel Branch',
      address: 'Lesotho St, around Bisrate Gabriel / Old Airport, near the South African Embassy and Zoma Museum.',
      phone: '+251 92 286 3298',
      phoneHref: '+251922863298'
    },
    {
      name: 'Bole Branch',
      address: 'Bole area, BL-03-655 Street / Bole Atlas.',
      phone: '+251 91 300 4932 / 011 639 2624',
      phoneHref: '+251913004932'
    },
    {
      name: 'Summit Branch',
      address: 'Summit area.',
      phone: '011 650 8033',
      phoneHref: '0116508033'
    }
  ];

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((current) => ({ ...current, [name]: value }));
    setSubmissionError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmissionError('');

    try {
      await api.createInquiry(formData);
      setSubmitted(true);
      setFormData({ name: '', email: '', phone: '', message: '' });
    } catch (error) {
      console.error('Inquiry request failed:', error);
      setSubmissionError('Could not send your message. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="section contact-section">
      <div className="container">
        <div className="contact-main-grid">
          <div className="contact-info">
          <SectionTitle subtitle="GET IN TOUCH" title="START YOUR JOURNEY TODAY" />
          <p>{t('Have questions about membership, training programs, or scheduling a tour? Drop us a message!')}</p>
          <div className="info-item">
            <strong>{t('Email')}:</strong> <a href="mailto:contact@sweatboxapg.com">contact@sweatboxapg.com</a>
          </div>
          <div className="info-item">
            <strong>{t('Phone')}:</strong> <a href="tel:+251904888833">+251 90 488 8833</a>
          </div>
        </div>

          <div className="contact-form-wrapper">
          {submitted ? (
            <div className="success-msg" role="status">
              <h3>{t('Thank You!')}</h3>
              <p>{t('Your message has been received. Our team will contact you within 24 hours.')}</p>
              <Button onClick={() => setSubmitted(false)}>{t('Send Another Message')}</Button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="contact-form">
              {submissionError && (
                <p className="contact-form-error" role="alert">{t(submissionError)}</p>
              )}
              <div className="form-group">
                <input
                  type="text"
                  name="name"
                  placeholder={t('Your Full Name')}
                  required
                  value={formData.name}
                  onChange={handleChange}
                />
              </div>
              <div className="form-group">
                <input
                  type="email"
                  name="email"
                  placeholder={t('Email Address')}
                  required
                  value={formData.email}
                  onChange={handleChange}
                />
              </div>
              <div className="form-group">
                <input
                  type="tel"
                  name="phone"
                  placeholder={t('Phone Number')}
                  value={formData.phone}
                  onChange={handleChange}
                />
              </div>
              <div className="form-group">
                <textarea
                  rows="4"
                  name="message"
                  placeholder={t('How can we help you?')}
                  required
                  value={formData.message}
                  onChange={handleChange}
                ></textarea>
              </div>
              <button
                type="submit"
                className="btn btn-primary w-full"
                disabled={isSubmitting}
              >
                {isSubmitting ? t('Sending...') : t('Submit Request')}
              </button>
            </form>
          )}
          </div>
        </div>
        <div className="branch-locations">
          <h2>{t('BRANCH LOCATIONS & PHONE NUMBERS')}</h2>
          <div className="branch-location-grid">
            {branches.map((branch) => (
              <article className="branch-location-card" key={branch.name}>
                <h3>{t(branch.name)}</h3>
                <p>{t(branch.address)}</p>
                <p>
                  <strong>{t('Phone')}:</strong>{' '}
                  <a href={`tel:${branch.phoneHref}`}>{branch.phone}</a>
                </p>
              </article>
            ))}
          </div>
          <div className="branch-map">
            <iframe
              title={t('Map showing SweatBox APG in Addis Ababa')}
              src="https://www.google.com/maps?q=SweatBox%20APG%20Addis%20Ababa&output=embed"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
            />
          </div>
        </div>
      </div>
    </section>
  );
}