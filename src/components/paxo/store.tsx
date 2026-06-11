import React, { createContext, useContext, useState, useCallback } from 'react';
import { initialTrips, initialContacts, Trip, TrustedContact, Expense, Meetup, ItineraryItem, ME } from '@/lib/paxoData';

export type Tab = 'home' | 'trips' | 'map' | 'expenses' | 'safety' | 'profile';

export type SafetyState = 'off' | 'active' | 'checked' | 'sos';

interface PaxoCtx {
  trips: Trip[];
  activeTripId: string;
  setActiveTripId: (id: string) => void;
  activeTrip: Trip;
  tab: Tab;
  setTab: (t: Tab) => void;
  toast: (msg: string, kind?: 'success' | 'danger' | 'info') => void;
  toasts: { id: number; msg: string; kind: string }[];
  contacts: TrustedContact[];
  addContact: (c: Omit<TrustedContact, 'id'>) => void;
  removeContact: (id: string) => void;
  addExpense: (tripId: string, e: Omit<Expense, 'id'>) => void;
  settleExpense: (tripId: string, expId: string) => void;
  addMeetup: (tripId: string, mt: Omit<Meetup, 'id'>) => void;
  rsvp: (tripId: string, meetupId: string, status: 'going' | 'maybe') => void;
  addItinerary: (tripId: string, it: Omit<ItineraryItem, 'id'>) => void;
  createTrip: (t: Omit<Trip, 'id' | 'members' | 'itinerary' | 'meetups' | 'expenses' | 'inviteCode'>) => void;
  // safety
  safety: SafetyState;
  setSafety: (s: SafetyState) => void;
  safetyDest: string;
  setSafetyDest: (s: string) => void;
  timer: number; // seconds remaining
  setTimer: (n: number) => void;
}

const Ctx = createContext<PaxoCtx | null>(null);

let toastId = 0;
let idCounter = 100;
const nid = (p: string) => p + idCounter++;

export const PaxoProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [trips, setTrips] = useState<Trip[]>(initialTrips);
  const [activeTripId, setActiveTripId] = useState(initialTrips[0].id);
  const [tab, setTab] = useState<Tab>('home');
  const [toasts, setToasts] = useState<{ id: number; msg: string; kind: string }[]>([]);
  const [contacts, setContacts] = useState<TrustedContact[]>(initialContacts);
  const [safety, setSafety] = useState<SafetyState>('off');
  const [safetyDest, setSafetyDest] = useState('');
  const [timer, setTimer] = useState(0);

  const toast = useCallback((msg: string, kind: 'success' | 'danger' | 'info' = 'info') => {
    const id = ++toastId;
    setToasts((t) => [...t, { id, msg, kind }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3200);
  }, []);

  const activeTrip = trips.find((t) => t.id === activeTripId) || trips[0];

  const updateTrip = (tripId: string, fn: (t: Trip) => Trip) =>
    setTrips((prev) => prev.map((t) => (t.id === tripId ? fn(t) : t)));

  const addExpense: PaxoCtx['addExpense'] = (tripId, e) => {
    updateTrip(tripId, (t) => ({ ...t, expenses: [{ ...e, id: nid('e') }, ...t.expenses] }));
    toast('Expense added & split', 'success');
  };
  const settleExpense: PaxoCtx['settleExpense'] = (tripId, expId) => {
    updateTrip(tripId, (t) => ({ ...t, expenses: t.expenses.map((x) => (x.id === expId ? { ...x, settled: true } : x)) }));
    toast('Marked as settled', 'success');
  };
  const addMeetup: PaxoCtx['addMeetup'] = (tripId, mt) => {
    updateTrip(tripId, (t) => ({ ...t, meetups: [{ ...mt, id: nid('mt') }, ...t.meetups] }));
    toast('Meetup posted to the group', 'success');
  };
  const rsvp: PaxoCtx['rsvp'] = (tripId, meetupId, status) => {
    updateTrip(tripId, (t) => ({
      ...t,
      meetups: t.meetups.map((mm) => {
        if (mm.id !== meetupId) return mm;
        const going = mm.going.filter((u) => u !== ME.id);
        const maybe = mm.maybe.filter((u) => u !== ME.id);
        if (status === 'going') going.push(ME.id);
        if (status === 'maybe') maybe.push(ME.id);
        return { ...mm, going, maybe };
      }),
    }));
  };
  const addItinerary: PaxoCtx['addItinerary'] = (tripId, it) => {
    updateTrip(tripId, (t) => ({ ...t, itinerary: [...t.itinerary, { ...it, id: nid('i') }] }));
    toast('Itinerary updated', 'success');
  };
  const createTrip: PaxoCtx['createTrip'] = (t) => {
    const id = nid('t');
    const code = 'PAXO-' + Math.random().toString(36).slice(2, 6).toUpperCase();
    const trip: Trip = { ...t, id, inviteCode: code, members: [{ ...ME }], itinerary: [], meetups: [], expenses: [] };
    setTrips((prev) => [trip, ...prev]);
    setActiveTripId(id);
    toast('Trip created — invite code ' + code, 'success');
  };
  const addContact: PaxoCtx['addContact'] = (c) => {
    setContacts((prev) => [...prev, { ...c, id: nid('c') }]);
    toast('Trusted contact added', 'success');
  };
  const removeContact: PaxoCtx['removeContact'] = (id) => setContacts((prev) => prev.filter((c) => c.id !== id));

  return (
    <Ctx.Provider
      value={{
        trips, activeTripId, setActiveTripId, activeTrip, tab, setTab, toast, toasts,
        contacts, addContact, removeContact, addExpense, settleExpense, addMeetup, rsvp,
        addItinerary, createTrip, safety, setSafety, safetyDest, setSafetyDest, timer, setTimer,
      }}
    >
      {children}
    </Ctx.Provider>
  );
};

export const usePaxo = () => {
  const c = useContext(Ctx);
  if (!c) throw new Error('usePaxo must be inside PaxoProvider');
  return c;
};
