import React, { useState } from 'react';
import { usePaxo } from '../store';
import { useModal } from '../sheets';
import { Avatar, AvatarStack, Pill, Button, SectionTitle } from '../ui';
import { CATEGORY_COLORS, ME, Trip } from '@/lib/paxoData';
import { MapPin, Plus, Share2, Calendar, Users, Receipt, ChevronLeft, Copy, Check, Clock } from 'lucide-react';

const TripCard: React.FC<{ trip: Trip; onClick: () => void }> = ({ trip, onClick }) => (
  <button onClick={onClick} className="block w-full text-left mb-4 active:scale-[0.99] transition-transform">
    <div className="relative rounded-3xl overflow-hidden shadow-lg shadow-slate-200/60 h-40">
      <img src={trip.cover} className="absolute inset-0 w-full h-full object-cover" alt="" />
      <div className="absolute inset-0 bg-gradient-to-t from-black/65 to-transparent" />
      <div className="absolute bottom-0 inset-x-0 p-4">
        <h3 className="text-white text-lg font-extrabold">{trip.name}</h3>
        <div className="flex items-center justify-between mt-1">
          <p className="text-white/90 text-[12.5px] flex items-center gap-1"><MapPin size={12} />{trip.destination}</p>
          <AvatarStack srcs={trip.members.map((m) => m.avatar)} size={24} />
        </div>
      </div>
      <div className="absolute top-3 right-3"><Pill className="bg-white/90 backdrop-blur" color="#1A4D7C">{trip.start}–{trip.end}</Pill></div>
    </div>
  </button>
);

const Detail: React.FC<{ trip: Trip; onBack: () => void }> = ({ trip, onBack }) => {
  const { rsvp, setActiveTripId, setTab, toast } = usePaxo();
  const { open } = useModal();
  const days = Array.from(new Set(trip.itinerary.map((i) => i.day))).sort();
  const [day, setDay] = useState(days[0] || 1);
  const [copied, setCopied] = useState(false);
  const dayItems = trip.itinerary.filter((i) => i.day === day).sort((a, b) => a.start.localeCompare(b.start));
  const copy = () => { navigator.clipboard?.writeText(trip.inviteCode); setCopied(true); toast('Invite code copied', 'success'); setTimeout(() => setCopied(false), 1500); };

  return (
    <div className="pb-6">
      <div className="relative h-52">
        <img src={trip.cover} className="absolute inset-0 w-full h-full object-cover" alt="" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-black/10" />
        <button onClick={onBack} className="absolute top-3 left-4 p-2 rounded-full bg-white/90 backdrop-blur"><ChevronLeft size={20} className="text-slate-800" /></button>
        <button onClick={copy} className="absolute top-3 right-4 p-2 rounded-full bg-white/90 backdrop-blur"><Share2 size={18} className="text-slate-800" /></button>
        <div className="absolute bottom-0 inset-x-0 p-5">
          <h1 className="text-white text-2xl font-extrabold">{trip.name}</h1>
          <p className="text-white/90 text-[13px] flex items-center gap-1 mt-0.5"><MapPin size={13} />{trip.destination} · {trip.start}–{trip.end}</p>
        </div>
      </div>

      <div className="px-5 -mt-5 relative">
        <div className="bg-white rounded-2xl shadow-md border border-slate-100 p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <AvatarStack srcs={trip.members.map((m) => m.avatar)} max={5} />
            <span className="text-[13px] font-semibold text-slate-600">{trip.members.length} travelers</span>
          </div>
          <button onClick={copy} className="flex items-center gap-1.5 bg-slate-100 px-3 py-2 rounded-xl text-[13px] font-bold text-[#1A4D7C]">
            {copied ? <Check size={14} /> : <Copy size={14} />}{trip.inviteCode}
          </button>
        </div>
      </div>

      {/* quick actions */}
      <div className="px-5 grid grid-cols-3 gap-3 mt-4">
        <button onClick={() => open('itinerary')} className="flex flex-col items-center gap-1.5 bg-white border border-slate-100 rounded-2xl py-3 shadow-sm"><Calendar size={20} className="text-[#4A90E2]" /><span className="text-[12px] font-semibold text-slate-600">Itinerary</span></button>
        <button onClick={() => { setActiveTripId(trip.id); setTab('map'); }} className="flex flex-col items-center gap-1.5 bg-white border border-slate-100 rounded-2xl py-3 shadow-sm"><MapPin size={20} className="text-[#FF6B6B]" /><span className="text-[12px] font-semibold text-slate-600">Live map</span></button>
        <button onClick={() => { setActiveTripId(trip.id); setTab('expenses'); }} className="flex flex-col items-center gap-1.5 bg-white border border-slate-100 rounded-2xl py-3 shadow-sm"><Receipt size={20} className="text-[#22B07D]" /><span className="text-[12px] font-semibold text-slate-600">Expenses</span></button>
      </div>

      {/* Itinerary */}
      <div className="px-5 mt-6">
        <SectionTitle action={<button onClick={() => open('itinerary')} className="flex items-center gap-1 text-[13px] font-semibold text-[#4A90E2]"><Plus size={15} />Add</button>}>Day-by-day</SectionTitle>
        {days.length > 0 ? (
          <>
            <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1 mb-3">
              {days.map((d) => (
                <button key={d} onClick={() => setDay(d)} className={`shrink-0 px-4 py-2 rounded-xl text-[13px] font-bold ${day === d ? 'bg-[#1A4D7C] text-white' : 'bg-slate-100 text-slate-600'}`}>Day {d}</button>
              ))}
            </div>
            <div className="relative pl-5">
              <div className="absolute left-[7px] top-2 bottom-2 w-0.5 bg-slate-200" />
              {dayItems.map((it) => (
                <div key={it.id} className="relative mb-3">
                  <span className="absolute -left-5 top-3 w-3.5 h-3.5 rounded-full border-2 border-white" style={{ background: CATEGORY_COLORS[it.category] }} />
                  <div className="bg-white rounded-2xl p-3.5 shadow-sm border border-slate-100">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-[12px] font-bold text-slate-400 flex items-center gap-1"><Clock size={12} />{it.start}</span>
                      <Pill color={CATEGORY_COLORS[it.category]}>{it.category}</Pill>
                    </div>
                    <p className="font-bold text-slate-900 text-[15px]">{it.title}</p>
                    <p className="text-[12.5px] text-slate-500 flex items-center gap-1 mt-0.5"><MapPin size={12} />{it.location}{it.cost ? ` · ${trip.currency} ${it.cost}` : ''}</p>
                  </div>
                </div>
              ))}
            </div>
          </>
        ) : (
          <div className="bg-white rounded-2xl border border-dashed border-slate-200 p-6 text-center">
            <p className="text-slate-500 text-[14px] mb-3">No plans yet — build your first day.</p>
            <Button variant="soft" onClick={() => open('itinerary')}><Plus size={16} />Add activity</Button>
          </div>
        )}
      </div>

      {/* Meetups */}
      <div className="px-5 mt-6">
        <SectionTitle action={<button onClick={() => open('meetup')} className="flex items-center gap-1 text-[13px] font-semibold text-[#FF6B6B]"><Plus size={15} />New</button>}>Pop-up meetups</SectionTitle>
        {trip.meetups.length === 0 && <p className="text-[13.5px] text-slate-500 bg-white rounded-2xl border border-slate-100 p-4">No meetups yet. Spin one up!</p>}
        {trip.meetups.map((mt) => {
          const mine = mt.going.includes(ME.id) ? 'going' : mt.maybe.includes(ME.id) ? 'maybe' : null;
          return (
            <div key={mt.id} className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 mb-3">
              <div className="flex items-start justify-between">
                <div>
                  <p className="font-bold text-slate-900 text-[15px]">{mt.title}</p>
                  <p className="text-[12.5px] text-slate-500 flex items-center gap-1 mt-0.5"><MapPin size={12} />{mt.location} · {mt.time}</p>
                </div>
                <Pill color="#FF6B6B"><Users size={12} />{mt.going.length}</Pill>
              </div>
              <div className="flex items-center gap-2 mt-3">
                <button onClick={() => rsvp(trip.id, mt.id, 'going')} className={`flex-1 py-2 rounded-xl text-[13px] font-bold ${mine === 'going' ? 'bg-[#22B07D] text-white' : 'bg-emerald-50 text-emerald-700'}`}>Going</button>
                <button onClick={() => rsvp(trip.id, mt.id, 'maybe')} className={`flex-1 py-2 rounded-xl text-[13px] font-bold ${mine === 'maybe' ? 'bg-[#F5A623] text-white' : 'bg-amber-50 text-amber-700'}`}>Maybe</button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

const TripsScreen: React.FC = () => {
  const { trips, setActiveTripId } = usePaxo();
  const { open } = useModal();
  const [detailId, setDetailId] = useState<string | null>(null);
  const detail = trips.find((t) => t.id === detailId);

  if (detail) return <Detail trip={detail} onBack={() => setDetailId(null)} />;

  return (
    <div className="px-5 pt-3 pb-6">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-[24px] font-extrabold text-slate-900">Your trips</h1>
        <Button onClick={() => open('trip')} className="!px-4 !py-2.5 !text-[14px]"><Plus size={16} />New</Button>
      </div>
      {trips.length === 0 ? (
        <div className="text-center py-16">
          <p className="font-bold text-slate-800 text-lg">Start your first trip with friends</p>
          <p className="text-slate-500 text-[14px] mt-1 mb-5">Plan, split & stay safe together.</p>
          <div className="flex gap-3 justify-center">
            <Button onClick={() => open('trip')}>Create trip</Button>
            <Button variant="soft" onClick={() => open('join')}>Join with code</Button>
          </div>
        </div>
      ) : (
        trips.map((t) => <TripCard key={t.id} trip={t} onClick={() => { setActiveTripId(t.id); setDetailId(t.id); }} />)
      )}
    </div>
  );
};

export default TripsScreen;
