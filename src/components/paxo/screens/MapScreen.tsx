import React, { useEffect, useState } from 'react';
import { usePaxo } from '../store';
import { Avatar, Pill, Button } from '../ui';
import { MAP_BG, ME } from '@/lib/paxoData';
import { Crosshair, Eye, EyeOff, Pause, Play, ShieldCheck } from 'lucide-react';

const MapScreen: React.FC = () => {
  const { activeTrip, toast } = usePaxo();
  const [sharing, setSharing] = useState(true);
  const [positions, setPositions] = useState(() => activeTrip.members.map((m) => ({ id: m.id, lat: m.lat, lng: m.lng })));
  const [selected, setSelected] = useState<string | null>(null);

  // reset positions when trip changes
  useEffect(() => {
    setPositions(activeTrip.members.map((m) => ({ id: m.id, lat: m.lat, lng: m.lng })));
  }, [activeTrip.id]);

  // simulate live drift (throttled "realtime")
  useEffect(() => {
    const t = setInterval(() => {
      setPositions((prev) =>
        prev.map((p) => {
          const mem = activeTrip.members.find((m) => m.id === p.id);
          if (!mem?.online || mem.id === ME.id) return p;
          return { ...p, lat: Math.min(85, Math.max(12, p.lat + (Math.random() - 0.5) * 4)), lng: Math.min(88, Math.max(10, p.lng + (Math.random() - 0.5) * 4)) };
        })
      );
    }, 2500);
    return () => clearInterval(t);
  }, [activeTrip.id]);

  const visibleMembers = activeTrip.members.filter((m) => (m.id === ME.id ? sharing : m.sharing));

  return (
    <div className="relative h-full">
      {/* Map */}
      <div className="absolute inset-0">
        <img src={MAP_BG} className="w-full h-full object-cover" alt="map" />
        <div className="absolute inset-0 bg-[#1A4D7C]/5" />
        {positions.map((p) => {
          const mem = activeTrip.members.find((m) => m.id === p.id)!;
          const isMe = mem.id === ME.id;
          if (isMe && !sharing) return null;
          if (!isMe && !mem.sharing) return null;
          return (
            <button key={p.id} onClick={() => setSelected(mem.id)} className="absolute transition-all duration-[2400ms] ease-linear" style={{ left: `${p.lng}%`, top: `${p.lat}%`, transform: 'translate(-50%,-100%)' }}>
              <div className="flex flex-col items-center">
                <div className={`rounded-full p-0.5 ${isMe ? 'bg-[#1A4D7C]' : 'bg-white'} shadow-lg`}>
                  <Avatar src={mem.avatar} size={isMe ? 40 : 34} online={mem.online} />
                </div>
                <div className={`w-2.5 h-2.5 rotate-45 -mt-1 ${isMe ? 'bg-[#1A4D7C]' : 'bg-white'}`} />
              </div>
            </button>
          );
        })}
      </div>

      {/* Top bar */}
      <div className="absolute top-3 inset-x-4 flex items-center justify-between">
        <Pill className="bg-white/95 backdrop-blur shadow" color="#22B07D"><ShieldCheck size={13} />{visibleMembers.length} live · {activeTrip.name}</Pill>
        <button onClick={() => toast('Centered on your group', 'info')} className="p-2.5 rounded-full bg-white/95 backdrop-blur shadow"><Crosshair size={18} className="text-[#1A4D7C]" /></button>
      </div>

      {/* Sharing control */}
      <div className="absolute right-4 bottom-[230px]">
        <button
          onClick={() => { setSharing((s) => !s); toast(sharing ? 'Location sharing paused' : 'Sharing your live location', sharing ? 'info' : 'success'); }}
          className={`flex items-center gap-2 px-4 py-3 rounded-2xl font-bold text-[13px] shadow-lg ${sharing ? 'bg-[#1A4D7C] text-white' : 'bg-white text-slate-700 border border-slate-200'}`}
        >
          {sharing ? <Pause size={16} /> : <Play size={16} />}{sharing ? 'Pause sharing' : 'Share live'}
        </button>
      </div>

      {/* Member bottom sheet */}
      <div className="absolute bottom-0 inset-x-0 bg-white rounded-t-3xl shadow-2xl max-h-[210px] overflow-y-auto no-scrollbar">
        <div className="sticky top-0 bg-white pt-3 px-5 pb-2">
          <div className="mx-auto w-10 h-1.5 rounded-full bg-slate-300 mb-3" />
          <h3 className="font-bold text-slate-900 text-[16px]">Travelers nearby</h3>
        </div>
        <div className="px-5 pb-5">
          {activeTrip.members.map((m) => {
            const isMe = m.id === ME.id;
            const isSharing = isMe ? sharing : m.sharing;
            return (
              <div key={m.id} className={`flex items-center gap-3 py-2.5 ${selected === m.id ? 'bg-slate-50 rounded-xl px-2 -mx-2' : ''}`}>
                <Avatar src={m.avatar} size={40} online={m.online} />
                <div className="flex-1">
                  <p className="font-semibold text-slate-900 text-[14px]">{m.name}{isMe && ' (you)'}</p>
                  <p className="text-[12px] text-slate-500">{isSharing ? (m.online ? 'Sharing live · now' : `Last seen ${m.lastSeen}`) : 'Location hidden'}</p>
                </div>
                {isSharing ? <Eye size={18} className="text-emerald-500" /> : <EyeOff size={18} className="text-slate-400" />}
              </div>
            );
          })}
          <p className="text-[11.5px] text-slate-400 mt-2 leading-relaxed">Location is only visible to active members of this trip. You can pause or stop sharing anytime.</p>
        </div>
      </div>
    </div>
  );
};

export default MapScreen;
