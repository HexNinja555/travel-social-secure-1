// Paxo Travel — shared types & mock data layer

export const COVERS = [
  'https://d64gsuwffb70l.cloudfront.net/6a2b08f80c7ae2abd0f497ca_1781205420263_a4ac1894.png',
  'https://d64gsuwffb70l.cloudfront.net/6a2b08f80c7ae2abd0f497ca_1781205423947_62068853.png',
  'https://d64gsuwffb70l.cloudfront.net/6a2b08f80c7ae2abd0f497ca_1781205423440_45bc3130.png',
  'https://d64gsuwffb70l.cloudfront.net/6a2b08f80c7ae2abd0f497ca_1781205461258_8b32064f.png',
];

export const MAP_BG =
  'https://d64gsuwffb70l.cloudfront.net/6a2b08f80c7ae2abd0f497ca_1781205489958_53029df2.png';

export const AVATARS = [
  'https://d64gsuwffb70l.cloudfront.net/6a2b08f80c7ae2abd0f497ca_1781205534552_72da2f34.png',
  'https://d64gsuwffb70l.cloudfront.net/6a2b08f80c7ae2abd0f497ca_1781205511091_625c837b.png',
  'https://d64gsuwffb70l.cloudfront.net/6a2b08f80c7ae2abd0f497ca_1781205513457_0d306ab2.png',
  'https://d64gsuwffb70l.cloudfront.net/6a2b08f80c7ae2abd0f497ca_1781205514475_4b70a17b.png',
  'https://d64gsuwffb70l.cloudfront.net/6a2b08f80c7ae2abd0f497ca_1781205529305_b8acd09b.png',
];

export interface Member {
  id: string;
  name: string;
  avatar: string;
  role: 'owner' | 'member';
  online: boolean;
  lat: number; // percentage position on map 0-100
  lng: number;
  lastSeen: string;
  sharing: boolean;
}

export interface ItineraryItem {
  id: string;
  day: number;
  title: string;
  category: 'Flight' | 'Hotel' | 'Food' | 'Activity' | 'Transport' | 'Meetup' | 'Free time';
  start: string;
  location: string;
  notes?: string;
  cost?: number;
}

export interface Meetup {
  id: string;
  title: string;
  location: string;
  time: string;
  createdBy: string;
  going: string[];
  maybe: string[];
}

export interface Expense {
  id: string;
  title: string;
  amount: number;
  paidBy: string;
  category: 'Food' | 'Transport' | 'Stay' | 'Activity' | 'Shopping' | 'Other';
  splitBetween: string[];
  settled: boolean;
}

export interface Trip {
  id: string;
  name: string;
  destination: string;
  start: string;
  end: string;
  cover: string;
  currency: string;
  inviteCode: string;
  members: Member[];
  itinerary: ItineraryItem[];
  meetups: Meetup[];
  expenses: Expense[];
}

export interface TrustedContact {
  id: string;
  name: string;
  phone: string;
  relationship: string;
}

const m = (i: number, name: string, role: 'owner' | 'member', online: boolean, lat: number, lng: number, sharing = true): Member => ({
  id: 'u' + i,
  name,
  avatar: AVATARS[i % AVATARS.length],
  role,
  online,
  lat,
  lng,
  lastSeen: online ? 'now' : `${i + 2}m ago`,
  sharing,
});

export const ME = m(0, 'You', 'owner', true, 50, 52);

export const initialTrips: Trip[] = [
  {
    id: 't1',
    name: 'Santorini Crew',
    destination: 'Santorini, Greece',
    start: 'Jun 18',
    end: 'Jun 25',
    cover: COVERS[0],
    currency: 'EUR',
    inviteCode: 'PAXO-7K3Q',
    members: [ME, m(1, 'Sarah', 'member', true, 38, 40), m(2, 'Alex', 'member', true, 62, 58), m(3, 'Mia', 'member', false, 30, 70, false), m(4, 'Jon', 'member', true, 70, 35)],
    itinerary: [
      { id: 'i1', day: 1, title: 'Flight to JTR', category: 'Flight', start: '08:30', location: 'Athens Intl', cost: 120 },
      { id: 'i2', day: 1, title: 'Check-in Villa Oia', category: 'Hotel', start: '14:00', location: 'Oia', notes: 'Cliffside, sea view' },
      { id: 'i3', day: 1, title: 'Sunset dinner', category: 'Food', start: '19:30', location: 'Ammoudi Bay', cost: 45 },
      { id: 'i4', day: 2, title: 'Catamaran cruise', category: 'Activity', start: '10:00', location: 'Vlychada Port', cost: 95 },
      { id: 'i5', day: 2, title: 'Free time', category: 'Free time', start: '16:00', location: 'Beach' },
      { id: 'i6', day: 3, title: 'Wine tour', category: 'Activity', start: '11:00', location: 'Santo Wines', cost: 60 },
    ],
    meetups: [
      { id: 'mt1', title: 'Coffee near the hotel', location: 'Oia Square', time: 'Today 09:00', createdBy: 'Sarah', going: ['u0', 'u1', 'u4'], maybe: ['u2'] },
      { id: 'mt2', title: 'Beach walk in 20 min', location: 'Perissa Beach', time: 'Today 17:20', createdBy: 'Alex', going: ['u2'], maybe: ['u0', 'u3'] },
    ],
    expenses: [
      { id: 'e1', title: 'Villa deposit', amount: 600, paidBy: 'u0', category: 'Stay', splitBetween: ['u0', 'u1', 'u2', 'u3', 'u4'], settled: false },
      { id: 'e2', title: 'Sunset dinner', amount: 225, paidBy: 'u1', category: 'Food', splitBetween: ['u0', 'u1', 'u4'], settled: false },
      { id: 'e3', title: 'Catamaran tickets', amount: 475, paidBy: 'u2', category: 'Activity', splitBetween: ['u0', 'u1', 'u2', 'u4'], settled: false },
      { id: 'e4', title: 'Airport taxi', amount: 60, paidBy: 'u0', category: 'Transport', splitBetween: ['u0', 'u2'], settled: true },
    ],
  },
  {
    id: 't2',
    name: 'Tokyo Foodies',
    destination: 'Tokyo, Japan',
    start: 'Sep 04',
    end: 'Sep 14',
    cover: COVERS[1],
    currency: 'JPY',
    inviteCode: 'PAXO-TKY9',
    members: [ME, m(2, 'Alex', 'member', false, 45, 55), m(3, 'Mia', 'member', true, 55, 48)],
    itinerary: [
      { id: 'i7', day: 1, title: 'Land at Narita', category: 'Flight', start: '15:10', location: 'NRT' },
      { id: 'i8', day: 1, title: 'Ramen crawl', category: 'Food', start: '20:00', location: 'Shinjuku', cost: 30 },
    ],
    meetups: [],
    expenses: [
      { id: 'e5', title: 'JR Passes', amount: 870, paidBy: 'u0', category: 'Transport', splitBetween: ['u0', 'u2', 'u3'], settled: false },
    ],
  },
];

export const initialContacts: TrustedContact[] = [
  { id: 'c1', name: 'Mom', phone: '+1 555 0142', relationship: 'Family' },
  { id: 'c2', name: 'Sarah K.', phone: '+1 555 0199', relationship: 'Friend' },
];

export const CATEGORY_COLORS: Record<string, string> = {
  Flight: '#4A90E2',
  Hotel: '#7C5CFF',
  Food: '#FF6B6B',
  Activity: '#22B07D',
  Transport: '#F5A623',
  Meetup: '#1A4D7C',
  'Free time': '#94A3B8',
  Stay: '#7C5CFF',
  Shopping: '#EC4899',
  Other: '#94A3B8',
};

// Compute simplified balances: who owes whom
export interface Balance {
  from: string;
  to: string;
  amount: number;
}

export function computeBalances(trip: Trip): { net: Record<string, number>; settlements: Balance[] } {
  const net: Record<string, number> = {};
  trip.members.forEach((mm) => (net[mm.id] = 0));
  trip.expenses.forEach((exp) => {
    if (exp.settled) return;
    const share = exp.amount / exp.splitBetween.length;
    net[exp.paidBy] = (net[exp.paidBy] || 0) + exp.amount;
    exp.splitBetween.forEach((uid) => {
      net[uid] = (net[uid] || 0) - share;
    });
  });
  // greedy settlement
  const debtors = Object.entries(net).filter(([, v]) => v < -0.01).map(([k, v]) => ({ k, v }));
  const creditors = Object.entries(net).filter(([, v]) => v > 0.01).map(([k, v]) => ({ k, v }));
  const settlements: Balance[] = [];
  debtors.sort((a, b) => a.v - b.v);
  creditors.sort((a, b) => b.v - a.v);
  let i = 0,
    j = 0;
  const d = debtors.map((x) => ({ ...x }));
  const c = creditors.map((x) => ({ ...x }));
  while (i < d.length && j < c.length) {
    const amt = Math.min(-d[i].v, c[j].v);
    if (amt > 0.01) settlements.push({ from: d[i].k, to: c[j].k, amount: Math.round(amt * 100) / 100 });
    d[i].v += amt;
    c[j].v -= amt;
    if (Math.abs(d[i].v) < 0.01) i++;
    if (Math.abs(c[j].v) < 0.01) j++;
  }
  return { net, settlements };
}

export function memberName(trip: Trip, id: string): string {
  return trip.members.find((mm) => mm.id === id)?.name || 'Someone';
}
