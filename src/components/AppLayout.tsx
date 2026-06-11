import React from 'react';
import PaxoApp from './paxo/PaxoApp';

/**
 * Paxo Travel — root layout.
 * The full application (onboarding, auth, bottom-tab navigation and every
 * screen: Home, Trips, Live Map, Expenses, Solo Safety, Profile) is composed
 * inside <PaxoApp />, which provides global state, modal sheets and toasts.
 */
const AppLayout: React.FC = () => {
  return (
    <main className="min-h-screen w-full bg-slate-100 antialiased">
      <PaxoApp />
    </main>
  );
};

export default AppLayout;
