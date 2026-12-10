import React, { useEffect, useState } from 'react';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import { LanguageProvider } from './LanguageProvider';
import Home from './pages/Home';
import RegistrationPage from './pages/Registration';
import AdminDashboard from './dashboard/AdminDashboard';
import MemberDashboard from './dashboard/MemberDashboard';
import { api } from './api';

export default function App() {
  const route = window.location.pathname.replace(/\/+$/, '') || '/';
  if (route === '/admin') return <AdminDashboard />;
  if (route === '/member') return <MemberDashboard />;
  return <PublicSite />;
}

function PublicSite() {
  const [activePage, setActivePage] = useState('home');
  const [currentPage, setCurrentPage] = useState('home');
  const [registrationSelection, setRegistrationSelection] = useState(null);
  const [pendingSection, setPendingSection] = useState(null);
  const [paymentMessage, setPaymentMessage] = useState('');

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('payment') !== 'return') return;
    const reference = params.get('tx_ref');
    if (!reference) return;
    api.verifyRegistrationPayment(reference)
      .then((result) => setPaymentMessage(result.status === 'PAID'
        ? 'Payment received. Your registration is awaiting branch confirmation.'
        : `Payment status: ${result.status}. Please contact your branch if you have already paid.`))
      .catch(() => setPaymentMessage('We could not verify your payment yet. Please contact your branch with your payment reference.'))
      .finally(() => window.history.replaceState({}, '', window.location.pathname));
  }, []);

  const navigateToSection = (id) => {
    setActivePage(id);

    if (currentPage === 'home') {
      setPendingSection(null);
      if (id === 'home') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
      }
      return;
    }

    setCurrentPage('home');
    setPendingSection(id);
  };

  useEffect(() => {
    if (currentPage !== 'home') return;
    const section = pendingSection || decodeURIComponent(window.location.hash.slice(1));
    if (!section) return;

    if (section === 'home') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      document.getElementById(section)?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [currentPage, pendingSection]);

  const openRegistration = (selection) => {
    setRegistrationSelection(selection);
    setActivePage('membership');
    setPendingSection(null);
    setCurrentPage('registration');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <LanguageProvider>
      <div className="app">
        <Navbar activePage={activePage} setActivePage={navigateToSection} />
        <main className="main-content">
          {paymentMessage && <p className="registration-payment-return" role="status">{paymentMessage}</p>}
          {currentPage === 'registration' ? (
            <RegistrationPage
              selection={registrationSelection}
              onBack={() => navigateToSection('membership')}
            />
          ) : (
            <Home
              setActivePage={navigateToSection}
              onSelectPlan={openRegistration}
            />
          )}
        </main>
        <Footer setActivePage={navigateToSection} />
      </div>
    </LanguageProvider>
  );
}
