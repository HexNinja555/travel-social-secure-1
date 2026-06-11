import React, { useState } from 'react';
import { usePaxo } from '../store';
import { Avatar, SectionTitle, Sheet, Button } from '../ui';
import { ME } from '@/lib/paxoData';
import { Bell, MapPin, ShieldCheck, CircleDollarSign, Moon, HelpCircle, FileText, LogOut, ChevronRight, Settings, Plane } from 'lucide-react';

const Row: React.FC<{ icon: React.ReactNode; label: string; value?: string; onClick?: () => void; toggle?: boolean; on?: boolean }> = ({ icon, label, value, onClick, toggle, on }) => (
  <button onClick={onClick} className="w-full flex items-center gap-3 px-4 py-3.5 active:bg-slate-50">
    <span className="w-9 h-9 rounded-xl bg-slate-100 flex items-center justify-center text-[#1A4D7C]">{icon}</span>
    <span className="flex-1 text-left text-[14.5px] font-medium text-slate-800">{label}</span>
    {value && <span className="text-[13px] text-slate-400">{value}</span>}
    {toggle ? (
      <span className={`w-11 h-6 rounded-full p-0.5 transition-colors ${on ? 'bg-[#22B07D]' : 'bg-slate-300'}`}><span className={`block w-5 h-5 bg-white rounded-full transition-transform ${on ? 'translate-x-5' : ''}`} /></span>
    ) : (
      <ChevronRight size={18} className="text-slate-300" />
    )}
  </button>
);

const ProfileScreen: React.FC<{ onLogout: () => void }> = ({ onLogout }) => {
  const { trips, toast } = usePaxo();
  const [notif, setNotif] = useState(true);
  const [loc, setLoc] = useState(true);
  const [dark, setDark] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  return (
    <div className="px-5 pt-3 pb-6">
      <div className="flex items-center justify-between mb-5">
        <h1 className="text-[24px] font-extrabold text-slate-900">Profile</h1>
        <button onClick={() => setSettingsOpen(true)} className="p-2.5 rounded-full bg-white shadow-sm border border-slate-100"><Settings size={18} className="text-slate-600" /></button>
      </div>

      {/* Profile hero */}
      <div className="rounded-3xl bg-white shadow-md border border-slate-100 p-5 flex items-center gap-4 mb-5">
        <Avatar src={ME.avatar} size={64} ring online />
        <div className="flex-1">
          <p className="font-extrabold text-slate-900 text-[18px]">Paxo Traveler</p>
          <p className="text-[13px] text-slate-500">@traveler · you@paxo.travel</p>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3 mb-6">
        {[{ n: trips.length, l: 'Trips', i: <Plane size={18} /> }, { n: trips.reduce((s, t) => s + t.members.length, 0), l: 'Companions', i: <MapPin size={18} /> }, { n: trips.reduce((s, t) => s + t.expenses.length, 0), l: 'Expenses', i: <CircleDollarSign size={18} /> }].map((s, i) => (
          <div key={i} className="bg-white rounded-2xl border border-slate-100 shadow-sm py-4 text-center">
            <span className="text-[#4A90E2] flex justify-center mb-1">{s.i}</span>
            <p className="font-extrabold text-slate-900 text-[18px]">{s.n}</p>
            <p className="text-[11px] text-slate-500">{s.l}</p>
          </div>
        ))}
      </div>

      <SectionTitle>Preferences</SectionTitle>
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 divide-y divide-slate-100 mb-5">
        <Row icon={<Bell size={17} />} label="Push notifications" toggle on={notif} onClick={() => { setNotif(!notif); toast(notif ? 'Notifications off' : 'Notifications on', 'info'); }} />
        <Row icon={<MapPin size={17} />} label="Location sharing" toggle on={loc} onClick={() => { setLoc(!loc); toast(loc ? 'Location off' : 'Location on', 'info'); }} />
        <Row icon={<Moon size={17} />} label="Dark mode" toggle on={dark} onClick={() => { setDark(!dark); toast('Theme preference saved', 'info'); }} />
      </div>

      <SectionTitle>Account</SectionTitle>
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 divide-y divide-slate-100 mb-5">
        <Row icon={<ShieldCheck size={17} />} label="Safety contacts" value="2 set" onClick={() => toast('Manage in the Safety tab', 'info')} />
        <Row icon={<CircleDollarSign size={17} />} label="Default currency" value="USD" onClick={() => toast('Currency: USD', 'info')} />
        <Row icon={<HelpCircle size={17} />} label="Help & support" onClick={() => toast('Support: help@paxo.travel', 'info')} />
        <Row icon={<FileText size={17} />} label="Terms & Privacy" onClick={() => toast('Opening legal docs...', 'info')} />
      </div>

      <button onClick={onLogout} className="w-full flex items-center justify-center gap-2 py-4 rounded-2xl bg-red-50 text-[#E5484D] font-bold text-[15px] active:bg-red-100">
        <LogOut size={18} />Log out
      </button>
      <p className="text-center text-[11px] text-slate-400 mt-4">Paxo Travel · v1.0.0</p>

      <Sheet open={settingsOpen} onClose={() => setSettingsOpen(false)} title="Settings">
        <div className="divide-y divide-slate-100">
          <Row icon={<Bell size={17} />} label="Notification preferences" onClick={() => toast('Saved', 'info')} />
          <Row icon={<MapPin size={17} />} label="Location privacy" onClick={() => toast('Saved', 'info')} />
          <Row icon={<ShieldCheck size={17} />} label="Safety & SOS settings" onClick={() => toast('Saved', 'info')} />
          <Row icon={<FileText size={17} />} label="Export my data" onClick={() => toast('Export started', 'success')} />
        </div>
      </Sheet>
    </div>
  );
};

export default ProfileScreen;
