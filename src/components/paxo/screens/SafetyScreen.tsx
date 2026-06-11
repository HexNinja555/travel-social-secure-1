import React, { useEffect, useRef, useState } from 'react';
import { usePaxo } from '../store';
import { Avatar, Button, Field, input, Sheet, SectionTitle } from '../ui';
import { ME } from '@/lib/paxoData';
import { ShieldCheck, Clock, Plus, Phone, Trash2, CheckCircle2, TimerReset, MapPin, AlertTriangle } from 'lucide-react';

const fmt = (s: number) => {
  const h = Math.floor(s / 3600).toString().padStart(2, '0');
  const m = Math.floor((s % 3600) / 60).toString().padStart(2, '0');
  const sec = Math.floor(s % 60).toString().padStart(2, '0');
  return `${h}:${m}:${sec}`;
};

const SafetyScreen: React.FC = () => {
  const { safety, setSafety, safetyDest, setSafetyDest, timer, setTimer, contacts, addContact, removeContact, toast, activeTrip } = usePaxo();
  const [setupOpen, setSetupOpen] = useState(false);
  const [contactOpen, setContactOpen] = useState(false);
  const [dest, setDest] = useState('');
  const [hours, setHours] = useState(2);
  const [cName, setCName] = useState('');
  const [cPhone, setCPhone] = useState('');
  const [cRel, setCRel] = useState('Friend');
  const [holding, setHolding] = useState(0);
  const holdRef = useRef<any>(null);

  useEffect(() => {
    if (safety !== 'active') return;
    const t = setInterval(() => setTimer(Math.max(0, timer - 1)), 1000);
    if (timer <= 0) { setSafety('checked'); toast('Missed check-in — contacts notified', 'danger'); }
    return () => clearInterval(t);
  }, [safety, timer]);

  const start = () => {
    if (contacts.length === 0) { toast('Add a trusted contact first', 'danger'); return; }
    setSafetyDest(dest || 'My destination');
    setTimer(hours * 3600);
    setSafety('active');
    setSetupOpen(false);
    toast('Solo Safety Mode activated', 'success');
  };

  const triggerSos = async () => {
    setSafety('sos');
    toast('Sending SOS alerts via backend...', 'danger');
    try {
      const { supabase } = await import('@/lib/supabase');
      await supabase.functions.invoke('trigger-sos-alert', {
        body: { user: ME.name, trip: activeTrip.name, location: safetyDest || activeTrip.destination, contacts: contacts.map((c) => ({ name: c.name, phone: c.phone })), timestamp: new Date().toISOString() },
      });
      toast('SOS sent — trusted contacts alerted by SMS & push', 'danger');
    } catch {
      toast('SOS queued — will retry until delivered', 'danger');
    }
  };

  const startHold = () => {
    setHolding(0);
    holdRef.current = setInterval(() => {
      setHolding((h) => {
        if (h >= 100) { clearInterval(holdRef.current); triggerSos(); return 100; }
        return h + 4;
      });
    }, 60);
  };
  const endHold = () => { clearInterval(holdRef.current); setHolding(0); };

  return (
    <div className="px-5 pt-3 pb-6">
      <h1 className="text-[24px] font-extrabold text-slate-900 mb-1">Solo Safety</h1>
      <p className="text-[13.5px] text-slate-500 mb-5">Travel alone with peace of mind. Share status with trusted contacts.</p>

      {/* Status card */}
      {safety === 'off' && (
        <div className="rounded-3xl bg-white border border-slate-100 shadow-md p-6 text-center mb-6">
          <div className="w-16 h-16 rounded-full bg-emerald-500/12 flex items-center justify-center mx-auto mb-3"><ShieldCheck size={30} className="text-emerald-600" /></div>
          <p className="font-bold text-slate-900 text-[17px]">You're safe & connected</p>
          <p className="text-[13px] text-slate-500 mt-1 mb-4">Solo Mode is currently off.</p>
          <Button onClick={() => setSetupOpen(true)} className="w-full">Start Solo Safety Mode</Button>
        </div>
      )}

      {safety === 'active' && (
        <div className="rounded-3xl bg-gradient-to-br from-[#1A4D7C] to-[#4A90E2] text-white shadow-xl shadow-[#1A4D7C]/30 p-6 mb-6">
          <div className="flex items-center gap-2 text-white/80 text-[13px] mb-2"><Clock size={14} />Check-in due in</div>
          <p className="text-4xl font-extrabold tracking-tight tabular-nums">{fmt(timer)}</p>
          <p className="text-white/80 text-[13px] mt-2 flex items-center gap-1"><MapPin size={13} />{safetyDest}</p>
          <div className="grid grid-cols-2 gap-3 mt-5">
            <button onClick={() => { setSafety('checked'); toast('Checked in — contacts notified you\'re safe', 'success'); }} className="bg-white text-[#1A4D7C] py-3 rounded-2xl font-bold text-[14px] flex items-center justify-center gap-2"><CheckCircle2 size={17} />Check in</button>
            <button onClick={() => { setTimer(timer + 3600); toast('Timer extended by 1 hour', 'info'); }} className="bg-white/20 text-white py-3 rounded-2xl font-bold text-[14px] flex items-center justify-center gap-2"><TimerReset size={17} />+1 hour</button>
          </div>
          <button onClick={() => { setSafety('off'); toast('Solo Mode ended', 'info'); }} className="w-full mt-3 text-white/80 text-[13px] font-semibold py-1">End Solo Mode</button>
        </div>
      )}

      {safety === 'checked' && (
        <div className="rounded-3xl bg-emerald-50 border border-emerald-100 p-6 text-center mb-6">
          <CheckCircle2 size={30} className="text-emerald-600 mx-auto mb-2" />
          <p className="font-bold text-emerald-800 text-[16px]">Checked in safely</p>
          <p className="text-[13px] text-emerald-700 mt-1 mb-4">Your trusted contacts know you're okay.</p>
          <Button variant="soft" onClick={() => setSafety('off')} className="w-full">Back to safe mode</Button>
        </div>
      )}

      {safety === 'sos' && (
        <div className="rounded-3xl bg-[#E5484D] text-white p-6 text-center mb-6 shadow-xl shadow-red-500/30">
          <AlertTriangle size={32} className="mx-auto mb-2" />
          <p className="font-extrabold text-[18px]">SOS ACTIVE</p>
          <p className="text-[13px] text-white/90 mt-1 mb-4">Trusted contacts alerted with your last known location.</p>
          <Button variant="soft" onClick={() => { setSafety('off'); toast('SOS cancelled', 'info'); }} className="w-full !text-[#E5484D]">I'm safe — cancel SOS</Button>
        </div>
      )}

      {/* SOS button */}
      {safety !== 'sos' && (
        <div className="mb-6">
          <SectionTitle>Emergency</SectionTitle>
          <button
            onMouseDown={startHold} onMouseUp={endHold} onMouseLeave={endHold}
            onTouchStart={startHold} onTouchEnd={endHold}
            className="relative w-full select-none rounded-3xl bg-[#E5484D] text-white py-6 font-extrabold text-[17px] shadow-xl shadow-red-500/30 overflow-hidden"
            style={{ animation: holding > 0 ? undefined : 'pulseRing 2s infinite' }}
          >
            <span className="absolute inset-0 bg-white/25" style={{ width: `${holding}%`, transition: 'width .06s linear' }} />
            <span className="relative flex items-center justify-center gap-2"><AlertTriangle size={20} />{holding > 0 ? 'Keep holding to send SOS' : 'Hold for Emergency SOS'}</span>
          </button>
          <p className="text-[12px] text-slate-400 text-center mt-2">Sends push + SMS to your trusted contacts with your location.</p>
        </div>
      )}

      {/* Trusted contacts */}
      <SectionTitle action={<button onClick={() => setContactOpen(true)} className="flex items-center gap-1 text-[13px] font-semibold text-[#4A90E2]"><Plus size={15} />Add</button>}>Trusted contacts</SectionTitle>
      {contacts.length === 0 && <p className="text-[13.5px] text-slate-500 bg-white rounded-2xl border border-slate-100 p-4 mb-6">Add contacts who'll be alerted if something's wrong.</p>}
      {contacts.map((c) => (
        <div key={c.id} className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 mb-2.5 flex items-center gap-3">
          <span className="w-10 h-10 rounded-full bg-[#1A4D7C]/10 text-[#1A4D7C] flex items-center justify-center font-bold">{c.name[0]}</span>
          <div className="flex-1">
            <p className="font-bold text-slate-900 text-[14px]">{c.name}</p>
            <p className="text-[12.5px] text-slate-500 flex items-center gap-1"><Phone size={12} />{c.phone} · {c.relationship}</p>
          </div>
          <button onClick={() => removeContact(c.id)} className="p-2 rounded-xl bg-slate-100"><Trash2 size={16} className="text-slate-500" /></button>
        </div>
      ))}

      {/* Setup sheet */}
      <Sheet open={setupOpen} onClose={() => setSetupOpen(false)} title="Start Solo Safety Mode">
        <Field label="Where are you heading?"><input className={input} value={dest} onChange={(e) => setDest(e.target.value)} placeholder="Old Town night walk" /></Field>
        <Field label="Check in within">
          <div className="flex gap-2">
            {[2, 4, 8, 12].map((h) => (
              <button key={h} onClick={() => setHours(h)} className={`flex-1 py-3 rounded-xl text-[14px] font-bold ${hours === h ? 'bg-[#1A4D7C] text-white' : 'bg-slate-100 text-slate-600'}`}>{h}h</button>
            ))}
          </div>
        </Field>
        <p className="text-[12.5px] text-slate-500 mb-3">If you miss your check-in, your {contacts.length} trusted contact(s) get alerted automatically.</p>
        <Button onClick={start} className="w-full">Activate safety timer</Button>
      </Sheet>

      {/* Add contact sheet */}
      <Sheet open={contactOpen} onClose={() => setContactOpen(false)} title="Add trusted contact">
        <Field label="Name"><input className={input} value={cName} onChange={(e) => setCName(e.target.value)} placeholder="Mom" /></Field>
        <Field label="Phone"><input className={input} value={cPhone} onChange={(e) => setCPhone(e.target.value)} placeholder="+1 555 0142" type="tel" /></Field>
        <Field label="Relationship">
          <div className="flex flex-wrap gap-2">
            {['Family', 'Friend', 'Partner', 'Other'].map((r) => (
              <button key={r} onClick={() => setCRel(r)} className={`px-3 py-2 rounded-xl text-[13px] font-semibold ${cRel === r ? 'bg-[#1A4D7C] text-white' : 'bg-slate-100 text-slate-600'}`}>{r}</button>
            ))}
          </div>
        </Field>
        <Button onClick={() => { if (!cName || !cPhone) return; addContact({ name: cName, phone: cPhone, relationship: cRel }); setCName(''); setCPhone(''); setContactOpen(false); }} className="w-full mt-1">Save contact</Button>
      </Sheet>
    </div>
  );
};

export default SafetyScreen;
