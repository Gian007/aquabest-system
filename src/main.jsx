import { StrictMode, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import 'bootstrap/dist/css/bootstrap.min.css';
import CustomerWeb from './apps/CustomerWeb.jsx';
import ManagementWeb from './apps/ManagementWeb.jsx';
import StaffOperations from './apps/StaffOperations.jsx';
import BusinessLogin from './apps/BusinessLogin.jsx';
import SupabaseTest from './apps/SupabaseTest.jsx';
import './index.css';
import { getDemoBusinessSession, loginBusinessAccount, logoutDemoBusiness } from './services/demoBusinessAuth.js';
import { applyThemeToDocument } from './hooks/useTheme.js';
import { initNativeNotifications } from './services/nativeBridge.js';

// Dual-APK target selector:
// - 'business' => AquaBest Business APK (Business Login + Staff/Manager/Owner ONLY)
// - 'customer' => AquaBest Customer APK (Customer Ordering Portal ONLY)
// - 'all' (default web dev) => ?view=business opens Business, ?view=dbtest checks Supabase, root opens Customer
const APP_TARGET = (import.meta.env.VITE_APP_TARGET || 'all').toLowerCase();
const view = new URLSearchParams(window.location.search).get('view');
const businessViews = ['business', 'login', 'manager', 'staff', 'owner'];
const businessUrl = () => `${window.location.pathname || '/'}?view=business`;

// Hydrate persisted Light/Dark theme before first paint
try {
  const savedTheme = window.localStorage.getItem('aquabest-theme-v1');
  applyThemeToDocument(savedTheme === 'dark' ? 'dark' : 'light');
} catch {
  applyThemeToDocument('light');
}

function App() {
  const [session, setSession] = useState(getDemoBusinessSession);

  useEffect(() => {
    initNativeNotifications();
  }, []);

  const signIn = async (username, password) => {
    const next = await loginBusinessAccount(username, password);
    if (!next) return false;
    setSession(next);
    if (APP_TARGET === 'all') window.history.replaceState({}, '', businessUrl());
    return true;
  };
  const signOut = () => {
    logoutDemoBusiness();
    setSession(null);
    if (APP_TARGET === 'all') window.history.replaceState({}, '', businessUrl());
  };

  if (APP_TARGET === 'all' && view === 'dbtest') {
    return <SupabaseTest />;
  }

  if (APP_TARGET === 'customer') {
    return <CustomerWeb isCustomerOnlyApk />;
  }

  const showBusiness = APP_TARGET === 'business' || businessViews.includes(view);
  if (!showBusiness) return <CustomerWeb />;

  return session ? (
    session.role === 'staff' ? (
      <StaffOperations staffSession={session} onLogout={signOut} />
    ) : (
      <ManagementWeb key={session.role + ':' + session.username} role={session.role} onLogout={signOut} />
    )
  ) : (
    <BusinessLogin onLogin={signIn} isBusinessOnlyApk={APP_TARGET === 'business'} />
  );
}
createRoot(document.getElementById('root')).render(<StrictMode><App /></StrictMode>);
