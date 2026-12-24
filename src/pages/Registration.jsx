import React, { useState } from 'react';
import Button from '../components/Button';
import { api } from '../api';
import { useLanguage } from '../LanguageContext';

const branches = ['Bole', 'Bisrate Gebriel / Sarbet', 'Summit'];
function getToday() {
  const date = new Date();
  date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
  return date.toISOString().slice(0, 10);
}

export default function Registration({ selection, onBack }) {
  const { t } = useLanguage();
  const today = getToday();
  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
    email: '',
    branch: '',
    startDate: today,
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submissionError, setSubmissionError] = useState('');
  const [discountCode, setDiscountCode] = useState('');
  const [discountQuote, setDiscountQuote] = useState(null);
  const [discountError, setDiscountError] = useState('');
  const [checkingDiscount, setCheckingDiscount] = useState(false);

  const updateField = (event) => {
    const { name, value } = event.target;
    setFormData((current) => ({ ...current, [name]: value }));
    setSubmissionError('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setIsSubmitting(true);
    setSubmissionError('');

    try {
      const checkout = await api.createRegistration({
        ...formData,
        planName: selection.planName,
        duration: selection.duration,
        price: selection.price,
        discountCode: discountQuote?.code
      });
      if (!checkout.checkoutUrl) throw new Error('Checkout URL was not returned.');
      window.location.assign(checkout.checkoutUrl);
    } catch (error) {
      console.error('Registration request failed:', error);
      setSubmissionError(error.message || 'Registration could not be submitted. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const applyDiscount = async () => {
    setCheckingDiscount(true);
    setDiscountError('');
    try {
      const quote = await api.validateDiscount({
        planName: selection.planName,
        duration: selection.duration,
        code: discountCode
      });
      setDiscountQuote(quote);
    } catch (error) {
      setDiscountQuote(null);
      setDiscountError(error.message || 'Unable to validate discount code.');
    } finally {
      setCheckingDiscount(false);
    }
  };

  return (
    <section className="registration-page">
      <div className="registration-container">
        <header className="registration-header">
          <span>{t('JOIN SWEATBOX')}</span>
          <h1>{t('COMPLETE YOUR REGISTRATION')}</h1>
          <p>{t('Review your selection and provide your details to get started.')}</p>
        </header>

          <div className="registration-layout">
            <aside className="registration-summary">
              <span className="registration-summary-label">{t('Your selection')}</span>
              <h2>{t(selection.planName)}</h2>
              <p className="registration-selection-type">
                {t(selection.type === 'dayPass' ? 'Day pass' : 'Membership')}
              </p>
              <div className="registration-summary-row">
                <span>{t('Registration duration')}</span>
                <strong>{t(selection.duration)}</strong>
              </div>
              <div className="registration-summary-row">
                <span>{t('Registration price')}</span>
                <strong>
                  {discountQuote
                    ? `${Number(discountQuote.finalAmount).toLocaleString()} ETB`
                    : `${t(selection.price)} ETB`}
                </strong>
              </div>
              {discountQuote && (
                <div className="registration-summary-row">
                  <span>Discount ({discountQuote.code})</span>
                  <strong>−{Number(discountQuote.discountAmount).toLocaleString()} ETB</strong>
                </div>
              )}
              <Button variant="outline" onClick={onBack}>
                {t('Back to Membership')}
              </Button>
            </aside>

            <form className="registration-form" onSubmit={handleSubmit}>
              <div className="registration-form-heading">
                <h2>{t('Your details')}</h2>
                <p>{t('Fields marked with * are required.')}</p>
              </div>

              {selection.type !== 'dayPass' && (
                <div className="registration-discount">
                  <label className="registration-field" htmlFor="discountCode">
                    Discount or promotion code
                    <input
                      id="discountCode"
                      value={discountCode}
                      onChange={(event) => {
                        setDiscountCode(event.target.value.toUpperCase());
                        setDiscountQuote(null);
                        setDiscountError('');
                      }}
                      maxLength={30}
                    />
                  </label>
                  <button
                    type="button"
                    className="btn btn-outline"
                    onClick={applyDiscount}
                    disabled={!discountCode.trim() || checkingDiscount}
                  >
                    {checkingDiscount ? 'Checking…' : 'Apply code'}
                  </button>
                  {discountError && <p className="registration-error" role="alert">{discountError}</p>}
                </div>
              )}

              <div className="registration-fields">
                <label className="registration-field registration-field-wide" htmlFor="fullName">
                  {t('Full Name')} *
                  <input
                    id="fullName"
                    name="fullName"
                    type="text"
                    autoComplete="name"
                    value={formData.fullName}
                    onChange={updateField}
                    required
                  />
                </label>

                <label className="registration-field" htmlFor="phone">
                  {t('Phone Number')} *
                  <input
                    id="phone"
                    name="phone"
                    type="tel"
                    autoComplete="tel"
                    value={formData.phone}
                    onChange={updateField}
                    required
                  />
                </label>

                <label className="registration-field" htmlFor="email">
                  {t('Email Address')}
                  <input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    value={formData.email}
                    onChange={updateField}
                  />
                </label>

                <label className="registration-field" htmlFor="branch">
                  {t('Branch')} *
                  <select
                    id="branch"
                    name="branch"
                    value={formData.branch}
                    onChange={updateField}
                    required
                  >
                    <option value="">{t('Choose a branch')}</option>
                    {branches.map((branch) => (
                      <option key={branch} value={branch}>{t(branch)}</option>
                    ))}
                  </select>
                </label>

                <label className="registration-field" htmlFor="startDate">
                  {t('Start Date')} *
                  <input
                    id="startDate"
                    name="startDate"
                    type="date"
                    min={today}
                    value={formData.startDate}
                    onChange={updateField}
                    required
                  />
                </label>

                <p className="registration-field registration-field-wide">Secure payment is completed on Chapa.</p>
              </div>

              {submissionError && (
                <p className="registration-error" role="alert">{t(submissionError)}</p>
              )}

              <button
                type="submit"
                className="btn btn-primary btn-lg registration-submit"
                disabled={isSubmitting}
              >
                {isSubmitting ? t('Submitting...') : t('Submit Registration')}
              </button>
            </form>
          </div>
      </div>
    </section>
  );
}
