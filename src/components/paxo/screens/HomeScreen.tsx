import React from 'react';
import { usePaxo } from '../store';
import { useModal } from '../sheets';
import { Avatar, AvatarStack, Pill, SectionTitle } from '../ui';
import { computeBalances, memberName, MAP_BG, ME } from '@/lib/paxoData';
import { Plus, UserPlus, MapPin, Receipt, ShieldCheck, Calendar, ChevronRight, Users, Bell, Activity } from 'lucide-react';

const QuickAction: React.FC<{ icon: React.ReactNode; label: string; color: string; onClick: () => void }> = ({ icon, label, color, onClick }) => (
  <button onClick={onClick} className="flex flex-col items-center gap-2 shrink-0 active:scale-95 transition-transform">
    <span className="w-14 h-14 rounded-2xl flex items-center justify-center" style={{ background: color + '18', color }}>{icon}</span>
    <span className="text-[12px] font-semibold text-slate-700">{label}</span>
  </button>
);

const HomeScreen: React.FC = () => {
  const { activeTrip, setTab, safety } = usePaxo();
  const { open } = useModal();
  const { settlements } = computeBalances(activeTrip);
  const myDebt = settlements.filter((s) => s.from === ME.id);
  const upcoming = activeTrip.itinerary[0];

  return (
    <div className="px-5 pt-3 pb-6">
      {/* Greeting */}
      <div className="flex items-center justify-between mb-5">
        <div>
          <p className="text-[13px] text-slate-500">Good evening</p>
          <h1 className="text-[24px] font-extrabold text-slate-900 -mt-0.5">Hey, traveler</h1>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={() => setTab('home')} className="relative p-2.5 rounded-full bg-white shadow-sm border border-slate-100">
            <Bell size={18} className="text-slate-600" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-[#FF6B6B] rounded-full" />
          </button>
          <button onClick={() => setTab('profile')}><Avatar src={ME.avatar} size={42} ring /></button>
        </div>
      </div>

      {/* Active trip card */}
      <button onClick={() => setTab('trips')} className="block w-full text-left mb-5">
        <div className="relative rounded-3xl overflow-hidden shadow-xl shadow-slate-300/40 h-44">
          <img src={activeTrip.cover} className="absolute inset-0 w-full h-full object-cover" alt="" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
          <div className="absolute top-3 left-3"><Pill className="bg-white/90 backdrop-blur" color="#1A4D7C">ACTIVE TRIP</Pill></div>
          <div className="absolute bottom-0 inset-x-0 p-4">
            <h2 className="text-white text-xl font-extrabold">{activeTrip.name}</h2>
            <div className="flex items-center justify-between mt-1">
              <p className="text-white/90 text-[13px] flex items-center gap-1"><MapPin size={13} /> {activeTrip.destination} · {activeTrip.start}–{activeTrip.end}</p>
              <AvatarStack srcs={activeTrip.members.map((m) => m.avatar)} size={26} />
            </div>
          </div>
        </div>
      </button>

      {/* Quick actions */}
      <div className="flex gap-5 overflow-x-auto no-scrollbar pb-1 mb-6">
        <QuickAction icon={<Plus size={22} />} label="Create" color="#1A4D7C" onClick={() => open('trip')} />
        <QuickAction icon={<UserPlus size={22} />} label="Join" color="#4A90E2" onClick={() => open('join')} />
        <QuickAction icon={<Users size={22} />} label="Meetup" color="#FF6B6B" onClick={() => open('meetup')} />
        <QuickAction icon={<Receipt size={22} />} label="Expense" color="#22B07D" onClick={() => open('expense')} />
        <QuickAction icon={<ShieldCheck size={22} />} label="Solo Mode" color="#F5A623" onClick={() => setTab('safety')} />
      </div>

      {/* Upcoming itinerary */}
      <SectionTitle action={<button onClick={() => setTab('trips')} className="text-[13px] font-semibold text-[#4A90E2] flex items-center">View all <ChevronRight size={15} /></button>}>Up next</SectionTitle>
      {upcoming && (
        <button onClick={() => setTab('trips')} className="w-full text-left bg-white rounded-2xl p-4 shadow-sm border border-slate-100 mb-6 flex items-center gap-3">
          <span className="w-11 h-11 rounded-xl bg-[#4A90E2]/12 flex items-center justify-center text-[#4A90E2]"><Calendar size={20} /></span>
          <div className="flex-1">
            <p className="font-bold text-slate-900 text-[15px]">{upcoming.title}</p>
            <p className="text-[12.5px] text-slate-500">Day {upcoming.day} · {upcoming.start} · {upcoming.location}</p>
          </div>
          <Pill color="#4A90E2">{upcoming.category}</Pill>
        </button>
      )}

      {/* Group map preview */}
      <SectionTitle action={<button onClick={() => setTab('map')} className="text-[13px] font-semibold text-[#4A90E2] flex items-center">Open map <ChevronRight size={15} /></button>}>Group location</SectionTitle>
      <button onClick={() => setTab('map')} className="block w-full relative rounded-2xl overflow-hidden h-36 mb-6 shadow-sm border border-slate-100">
        <img src={MAP_BG} className="absolute inset-0 w-full h-full object-cover" alt="" />
        {activeTrip.members.filter((m) => m.sharing).slice(0, 4).map((m, i) => (
          <span key={m.id} className="absolute" style={{ left: `${m.lng}%`, top: `${m.lat}%`, transform: 'translate(-50%,-50%)' }}>
            <Avatar src={m.avatar} size={30} ring online={m.online} />
          </span>
        ))}
        <div className="absolute bottom-2 left-2"><Pill className="bg-white/90 backdrop-blur" color="#22B07D">{activeTrip.members.filter((m) => m.sharing).length} sharing live</Pill></div>
      </button>

      {/* Outstanding expenses */}
      <SectionTitle action={<button onClick={() => setTab('expenses')} className="text-[13px] font-semibold text-[#4A90E2] flex items-center">Details <ChevronRight size={15} /></button>}>Outstanding</SectionTitle>
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 mb-6">
        {myDebt.length === 0 ? (
          <p className="text-[13.5px] text-slate-500">You're all settled up. </p>
        ) : (
          myDebt.map((s, i) => (
            <div key={i} className={`flex items-center justify-between ${i > 0 ? 'mt-3 pt-3 border-t border-slate-100' : ''}`}>
              <p className="text-[14px] text-slate-700">You owe <b>{memberName(activeTrip, s.to)}</b></p>
              <span className="font-bold text-[#FF6B6B]">{activeTrip.currency} {s.amount.toFixed(2)}</span>
            </div>
          ))
        )}
      </div>

      {/* Safety status */}
      <SectionTitle>Safety status</SectionTitle>
      <button onClick={() => setTab('safety')} className={`w-full text-left rounded-2xl p-4 mb-6 flex items-center gap-3 border ${safety === 'off' ? 'bg-emerald-50 border-emerald-100' : 'bg-amber-50 border-amber-100'}`}>
        <span className={`w-11 h-11 rounded-xl flex items-center justify-center ${safety === 'off' ? 'bg-emerald-500/15 text-emerald-600' : 'bg-amber-500/15 text-amber-600'}`}><ShieldCheck size={22} /></span>
        <div className="flex-1">
          <p className="font-bold text-slate-900 text-[15px]">{safety === 'off' ? 'You\'re safe & connected' : 'Solo Safety Mode active'}</p>
          <p className="text-[12.5px] text-slate-500">{safety === 'off' ? 'Solo Mode is off · 2 trusted contacts' : 'Check-in timer running'}</p>
        </div>
        <ChevronRight size={18} className="text-slate-400" />
      </button>

      {/* Activity feed */}
      <SectionTitle>Recent activity</SectionTitle>
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 divide-y divide-slate-100">
        {[
          { who: 'Sarah', text: 'created meetup “Coffee near the hotel”', t: '10m' },
          { who: 'Alex', text: 'added expense Catamaran tickets', t: '1h' },
          { who: 'Mia', text: 'joined the trip', t: '3h' },
          { who: 'Jon', text: 'enabled live location sharing', t: '5h' },
        ].map((a, i) => (
          <div key={i} className="flex items-center gap-3 p-3.5">
            <span className="w-8 h-8 rounded-full bg-[#1A4D7C]/10 text-[#1A4D7C] flex items-center justify-center"><Activity size={15} /></span>
            <p className="flex-1 text-[13.5px] text-slate-700"><b>{a.who}</b> {a.text}</p>
            <span className="text-[12px] text-slate-400">{a.t}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default HomeScreen;
