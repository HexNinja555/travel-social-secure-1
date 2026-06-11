import React, { useEffect, useState } from 'react';
import { PaxoProvider, usePaxo } from './store';
import { ModalHost, useModal } from './sheets';
import { Toasts } from './ui';
import BottomNav from './BottomNav';
import Onboarding from './Onboarding';
import ProfileSetup from './ProfileSetup';
import HomeScreen from './screens/HomeScreen';
import TripsScreen from './screens/TripsScreen';
import MapScreen from './screens/MapScreen';
import ExpensesScreen from './screens/ExpensesScreen';
import SafetyScreen from './screens/SafetyScreen';
import ProfileScreen from './screens/ProfileScreen';
import { authService } from '@/lib/services/authService';
import { profileService, Profile } from '@/lib/services/profileService';
import { Plus, Wifi, Signal, BatteryFull, MapPin } from 'lucide-react';
import type { Session } from '@supabase/supabase-js';

const Fab: React.FC = () => {
  const { tab } = usePaxo();
  const { open } = useModal();
  if (tab === 'map' || tab === 'profile' || tab === 'safety') return null;
  const action = tab === 'expenses' ? 'expense' : tab === 'trips' ? 'trip' : 'meetup';
  return (
    <button onClick={() => open(action as any)} className="absolute right-5 bottom-[78px] z-40 w-14 h-14 rounded-2xl bg-[#FF6B6B] text-white shadow-xl shadow-[#FF6B6B]/40 flex items-center justify-center active:scale-90 transition-transform">
      <Plus size={26} />
    </button>
  );
};

const Shell: React.FC<{ onLogout: () => void }> = ({ onLogout }) => {
  const { tab } = usePaxo();
  const screen = {
    home: <HomeScreen />,
    trips: <TripsScreen />,
    map: <MapScreen />,
    expenses: <ExpensesScreen />,
    safety: <SafetyScreen />,
    profile: <ProfileScreen onLogout={onLogout} />,
  }[tab];

  return (
    <>
      <div className="h-11 px-6 flex items-center justify-between bg-[#F8F9FA] shrink-0 z-30 relative">
        <span className="text-[13px] font-bold text-slate-900">9:41</span>
        <div className="flex items-center gap-1.5 text-slate-900"><Signal size={14} /><Wifi size={14} /><BatteryFull size={16} /></div>
      </div>
      <div className={`flex-1 overflow-y-auto no-scrollbar ${tab === 'map' ? '' : 'pb-20'}`}>{screen}</div>
      <Fab />
      <BottomNav />
      <Toasts />
    </>
  );
};

const Splash: React.FC = () => (
  <div className="h-full flex flex-col items-center justify-center bg-gradient-to-b from-[#1A4D7C] to-[#4A90E2]">
    <div className="w-16 h-16 rounded-3xl bg-white flex items-center justify-center mb-4 animate-pulse"><MapPin size={30} className="text-[#1A4D7C]" /></div>
    <p className="text-white font-extrabold text-xl tracking-tight">Paxo</p>
    <p className="text-white/70 text-[13px] mt-1">Coordinating your journey…</p>
  </div>
);

const Gate: React.FC = () => {
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  const loadProfile = async (s: Session) => {
    const p = await profileService.ensure(s.user.id, s.user.email, (s.user.user_metadata as any)?.full_name);
    setProfile(p);
  };

  useEffect(() => {
    let active = true;
    authService.getSession().then(async (s) => {
      if (!active) return;
      setSession(s);
      if (s) await loadProfile(s);
      setLoading(false);
    });
    const unsub = authService.onAuthChange(async (s) => {
      setSession(s);
      if (s) await loadProfile(s);
      else setProfile(null);
    });
    return () => { active = false; unsub(); };
  }, []);

  if (loading) return <Splash />;
  if (!session) return <Onboarding />;
  if (!profile?.onboarded) return <ProfileSetup userId={session.user.id} initial={profile} onDone={setProfile} />;
  return (
    <PaxoProvider>
      <ModalHost>
        <Shell onLogout={async () => { await authService.signOut(); setSession(null); setProfile(null); }} />
      </ModalHost>
    </PaxoProvider>
  );
};

const PaxoApp: React.FC = () => {
  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center md:p-6">
      <div className="relative w-full h-[100dvh] md:w-[400px] md:h-[844px] md:rounded-[44px] md:shadow-2xl md:ring-8 md:ring-slate-900/90 overflow-hidden bg-[#F8F9FA]">
        <div className="relative w-full h-full bg-[#F8F9FA] flex flex-col overflow-hidden">
          <Gate />
        </div>
      </div>
    </div>
  );
};

export default PaxoApp;