import React from 'react';
import { usePaxo, Tab } from './store';
import { Home, Map, Receipt, ShieldCheck, User, Compass } from 'lucide-react';

const items: { tab: Tab; label: string; icon: React.FC<any> }[] = [
  { tab: 'home', label: 'Home', icon: Home },
  { tab: 'trips', label: 'Trips', icon: Compass },
  { tab: 'map', label: 'Map', icon: Map },
  { tab: 'expenses', label: 'Split', icon: Receipt },
  { tab: 'safety', label: 'Safety', icon: ShieldCheck },
  { tab: 'profile', label: 'You', icon: User },
];

const BottomNav: React.FC = () => {
  const { tab, setTab } = usePaxo();
  return (
    <div className="absolute bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-lg border-t border-slate-100 pb-1.5 pt-1.5">
      <div className="flex items-center justify-around">
        {items.map((it) => {
          const active = tab === it.tab;
          const Icon = it.icon;
          return (
            <button key={it.tab} onClick={() => setTab(it.tab)} className="flex flex-col items-center gap-0.5 px-2 py-1.5 active:scale-90 transition-transform">
              <Icon size={22} className={active ? 'text-[#1A4D7C]' : 'text-slate-400'} strokeWidth={active ? 2.4 : 2} />
              <span className={`text-[10.5px] font-semibold ${active ? 'text-[#1A4D7C]' : 'text-slate-400'}`}>{it.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default BottomNav;
