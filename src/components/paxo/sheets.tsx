import React, { createContext, useContext, useState } from 'react';
import { usePaxo } from './store';
import { Sheet, Field, input, Button, Avatar } from './ui';
import { ME, COVERS } from '@/lib/paxoData';
import { Copy, Check } from 'lucide-react';

type ModalType = 'expense' | 'meetup' | 'trip' | 'join' | 'itinerary' | null;
const ModalCtx = createContext<{ open: (m: ModalType) => void } | null>(null);
export const useModal = () => useContext(ModalCtx)!;

export const ModalHost: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [modal, setModal] = useState<ModalType>(null);
  const close = () => setModal(null);
  return (
    <ModalCtx.Provider value={{ open: setModal }}>
      {children}
      <AddExpenseSheet open={modal === 'expense'} onClose={close} />
      <AddMeetupSheet open={modal === 'meetup'} onClose={close} />
      <CreateTripSheet open={modal === 'trip'} onClose={close} />
      <JoinTripSheet open={modal === 'join'} onClose={close} />
      <AddItinerarySheet open={modal === 'itinerary'} onClose={close} />
    </ModalCtx.Provider>
  );
};

const AddExpenseSheet: React.FC<{ open: boolean; onClose: () => void }> = ({ open, onClose }) => {
  const { activeTrip, addExpense } = usePaxo();
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [cat, setCat] = useState<any>('Food');
  const [paidBy, setPaidBy] = useState(ME.id);
  const [split, setSplit] = useState<string[]>(activeTrip.members.map((mm) => mm.id));
  const toggle = (id: string) => setSplit((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  const submit = () => {
    if (!title || !amount || split.length === 0) return;
    addExpense(activeTrip.id, { title, amount: parseFloat(amount), category: cat, paidBy, splitBetween: split, settled: false });
    setTitle(''); setAmount(''); setSplit(activeTrip.members.map((mm) => mm.id));
    onClose();
  };
  return (
    <Sheet open={open} onClose={onClose} title="Add expense">
      <Field label="What was it for?"><input className={input} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Group dinner" /></Field>
      <Field label={`Amount (${activeTrip.currency})`}><input className={input} value={amount} onChange={(e) => setAmount(e.target.value)} type="number" placeholder="0.00" /></Field>
      <Field label="Category">
        <div className="flex flex-wrap gap-2">
          {['Food', 'Transport', 'Stay', 'Activity', 'Shopping', 'Other'].map((c) => (
            <button key={c} onClick={() => setCat(c)} className={`px-3 py-2 rounded-xl text-[13px] font-semibold ${cat === c ? 'bg-[#1A4D7C] text-white' : 'bg-slate-100 text-slate-600'}`}>{c}</button>
          ))}
        </div>
      </Field>
      <Field label="Paid by">
        <div className="flex flex-wrap gap-2">
          {activeTrip.members.map((mm) => (
            <button key={mm.id} onClick={() => setPaidBy(mm.id)} className={`flex items-center gap-2 px-2.5 py-1.5 rounded-xl text-[13px] font-semibold ${paidBy === mm.id ? 'bg-[#1A4D7C] text-white' : 'bg-slate-100 text-slate-600'}`}>
              <Avatar src={mm.avatar} size={20} />{mm.name}
            </button>
          ))}
        </div>
      </Field>
      <Field label={`Split between (${split.length})`}>
        <div className="flex flex-wrap gap-2">
          {activeTrip.members.map((mm) => (
            <button key={mm.id} onClick={() => toggle(mm.id)} className={`flex items-center gap-2 px-2.5 py-1.5 rounded-xl text-[13px] font-semibold border ${split.includes(mm.id) ? 'border-[#22B07D] bg-emerald-50 text-emerald-700' : 'border-slate-200 bg-white text-slate-500'}`}>
              {split.includes(mm.id) && <Check size={14} />}<Avatar src={mm.avatar} size={20} />{mm.name}
            </button>
          ))}
        </div>
      </Field>
      <Button onClick={submit} className="w-full mt-2">Add & split equally</Button>
    </Sheet>
  );
};

const AddMeetupSheet: React.FC<{ open: boolean; onClose: () => void }> = ({ open, onClose }) => {
  const { activeTrip, addMeetup } = usePaxo();
  const [title, setTitle] = useState('');
  const [loc, setLoc] = useState('');
  const [time, setTime] = useState('');
  const submit = () => {
    if (!title) return;
    addMeetup(activeTrip.id, { title, location: loc || 'TBD', time: time || 'Soon', createdBy: 'You', going: [ME.id], maybe: [] });
    setTitle(''); setLoc(''); setTime('');
    onClose();
  };
  return (
    <Sheet open={open} onClose={onClose} title="Pop-up meetup">
      <p className="text-[13px] text-slate-500 mb-3">Spin up a spontaneous plan — your group gets notified instantly.</p>
      <Field label="What's the plan?"><input className={input} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Coffee near the hotel?" /></Field>
      <Field label="Where"><input className={input} value={loc} onChange={(e) => setLoc(e.target.value)} placeholder="Oia Square" /></Field>
      <Field label="When"><input className={input} value={time} onChange={(e) => setTime(e.target.value)} placeholder="In 20 minutes" /></Field>
      <Button onClick={submit} className="w-full mt-2">Post to group</Button>
    </Sheet>
  );
};

const AddItinerarySheet: React.FC<{ open: boolean; onClose: () => void }> = ({ open, onClose }) => {
  const { activeTrip, addItinerary } = usePaxo();
  const [title, setTitle] = useState('');
  const [cat, setCat] = useState<any>('Activity');
  const [day, setDay] = useState(1);
  const [start, setStart] = useState('');
  const [loc, setLoc] = useState('');
  const submit = () => {
    if (!title) return;
    addItinerary(activeTrip.id, { title, category: cat, day, start: start || '12:00', location: loc || 'TBD' });
    setTitle(''); setLoc(''); setStart('');
    onClose();
  };
  return (
    <Sheet open={open} onClose={onClose} title="Add to itinerary">
      <Field label="Title"><input className={input} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Wine tasting" /></Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Day"><input className={input} type="number" min={1} value={day} onChange={(e) => setDay(parseInt(e.target.value) || 1)} /></Field>
        <Field label="Start time"><input className={input} value={start} onChange={(e) => setStart(e.target.value)} placeholder="11:00" /></Field>
      </div>
      <Field label="Location"><input className={input} value={loc} onChange={(e) => setLoc(e.target.value)} placeholder="Santo Wines" /></Field>
      <Field label="Category">
        <div className="flex flex-wrap gap-2">
          {['Flight', 'Hotel', 'Food', 'Activity', 'Transport', 'Free time'].map((c) => (
            <button key={c} onClick={() => setCat(c)} className={`px-3 py-2 rounded-xl text-[13px] font-semibold ${cat === c ? 'bg-[#1A4D7C] text-white' : 'bg-slate-100 text-slate-600'}`}>{c}</button>
          ))}
        </div>
      </Field>
      <Button onClick={submit} className="w-full mt-2">Add item</Button>
    </Sheet>
  );
};

const CreateTripSheet: React.FC<{ open: boolean; onClose: () => void }> = ({ open, onClose }) => {
  const { createTrip } = usePaxo();
  const [name, setName] = useState('');
  const [dest, setDest] = useState('');
  const [start, setStart] = useState('');
  const [end, setEnd] = useState('');
  const [cover, setCover] = useState(COVERS[0]);
  const submit = () => {
    if (!name || !dest) return;
    createTrip({ name, destination: dest, start: start || 'TBD', end: end || 'TBD', cover, currency: 'USD' });
    setName(''); setDest(''); setStart(''); setEnd('');
    onClose();
  };
  return (
    <Sheet open={open} onClose={onClose} title="Create a trip">
      <Field label="Trip name"><input className={input} value={name} onChange={(e) => setName(e.target.value)} placeholder="Santorini Crew" /></Field>
      <Field label="Destination"><input className={input} value={dest} onChange={(e) => setDest(e.target.value)} placeholder="Santorini, Greece" /></Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Start"><input className={input} value={start} onChange={(e) => setStart(e.target.value)} placeholder="Jun 18" /></Field>
        <Field label="End"><input className={input} value={end} onChange={(e) => setEnd(e.target.value)} placeholder="Jun 25" /></Field>
      </div>
      <Field label="Cover photo">
        <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
          {COVERS.map((c) => (
            <button key={c} onClick={() => setCover(c)} className={`relative shrink-0 w-28 h-20 rounded-2xl overflow-hidden ${cover === c ? 'ring-2 ring-[#1A4D7C]' : ''}`}>
              <img src={c} className="w-full h-full object-cover" alt="" />
            </button>
          ))}
        </div>
      </Field>
      <Button onClick={submit} className="w-full mt-2">Create trip</Button>
    </Sheet>
  );
};

const JoinTripSheet: React.FC<{ open: boolean; onClose: () => void }> = ({ open, onClose }) => {
  const { trips, setActiveTripId, toast, setTab } = usePaxo();
  const [code, setCode] = useState('');
  const [copied, setCopied] = useState(false);
  const submit = () => {
    const found = trips.find((t) => t.inviteCode.toLowerCase() === code.trim().toLowerCase());
    if (found) {
      setActiveTripId(found.id);
      setTab('trips');
      toast('Joined ' + found.name, 'success');
      onClose();
    } else {
      toast('No trip found for that code', 'danger');
    }
  };
  return (
    <Sheet open={open} onClose={onClose} title="Join a trip">
      <p className="text-[13px] text-slate-500 mb-3">Enter the invite code your friend shared with you.</p>
      <Field label="Invite code"><input className={`${input} tracking-widest uppercase`} value={code} onChange={(e) => setCode(e.target.value)} placeholder="PAXO-XXXX" /></Field>
      <div className="rounded-2xl bg-slate-50 border border-slate-200 p-3 mb-4 flex items-center justify-between">
        <div>
          <p className="text-[12px] text-slate-500">Try a demo code</p>
          <p className="font-bold text-slate-800 tracking-wide">PAXO-7K3Q</p>
        </div>
        <button onClick={() => { setCode('PAXO-7K3Q'); navigator.clipboard?.writeText('PAXO-7K3Q'); setCopied(true); setTimeout(() => setCopied(false), 1500); }} className="p-2 rounded-xl bg-white border border-slate-200">
          {copied ? <Check size={16} className="text-emerald-600" /> : <Copy size={16} className="text-slate-500" />}
        </button>
      </div>
      <Button onClick={submit} className="w-full">Join trip</Button>
    </Sheet>
  );
};
