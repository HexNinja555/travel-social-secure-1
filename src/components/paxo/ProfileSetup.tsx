import React, { useState } from 'react';
import { Button, Field, input, Avatar } from './ui';
import { profileService, Profile } from '@/lib/services/profileService';
import { AVATARS } from '@/lib/paxoData';
import { AlertCircle, Bell, MapPin } from 'lucide-react';

const ProfileSetup: React.FC<{ userId: string; initial: Profile | null; onDone: (p: Profile) => void }> = ({ userId, initial, onDone }) => {
  const [name, setName] = useState(initial?.full_name || '');
  const [username, setUsername] = useState(initial?.username || '');
  const [phone, setPhone] = useState(initial?.phone || '');
  const [country, setCountry] = useState(initial?.home_country || '');
  const [avatar, setAvatar] = useState(initial?.avatar_url || AVATARS[0]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const save = async () => {
    setError('');
    if (!name.trim()) return setError('Please add your name.');
    if (!username.trim()) return setError('Pick a username.');
    setLoading(true);
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const p = await profileService.complete(userId, {
      full_name: name.trim(),
      username: username.trim().replace(/\s+/g, '').toLowerCase(),
      phone: phone || null,
      home_country: country || null,
      avatar_url: avatar,
      timezone: tz,
    });
    setLoading(false);
    if (!p) return setError('Could not save profile — that username may be taken.');
    onDone(p);
  };

  return (
    <div className="h-full flex flex-col bg-[#F8F9FA] overflow-y-auto no-scrollbar">
      <div className="bg-gradient-to-b from-[#1A4D7C] to-[#4A90E2] px-6 pt-10 pb-8 text-white">
        <h1 className="text-2xl font-extrabold">Set up your profile</h1>
        <p className="text-white/80 text-[14px] mt-1">A few details so your crew knows it's you.</p>
      </div>

      <div className="px-6 -mt-5">
        <div className="bg-white rounded-3xl p-5 shadow-xl">
          <div className="flex justify-center mb-4"><Avatar src={avatar} size={84} ring /></div>
          <p className="text-center text-[12px] font-semibold text-slate-500 mb-2">Choose an avatar</p>
          <div className="flex justify-center gap-2 mb-5">
            {AVATARS.map((a) => (
              <button key={a} onClick={() => setAvatar(a)} className={`rounded-full p-0.5 ${avatar === a ? 'ring-2 ring-[#1A4D7C]' : 'ring-1 ring-slate-200'}`}>
                <Avatar src={a} size={40} />
              </button>
            ))}
          </div>

          <Field label="Full name"><input className={input} value={name} onChange={(e) => setName(e.target.value)} placeholder="Alex Rivera" /></Field>
          <Field label="Username">
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-[15px]">@</span>
              <input className={`${input} pl-7`} value={username} onChange={(e) => setUsername(e.target.value)} placeholder="alexrivera" />
            </div>
          </Field>
          <Field label="Phone (optional)"><input className={input} value={phone} onChange={(e) => setPhone(e.target.value)} type="tel" placeholder="+1 555 0100" /></Field>
          <Field label="Home country (optional)"><input className={input} value={country} onChange={(e) => setCountry(e.target.value)} placeholder="United States" /></Field>

          {error && <div className="flex items-start gap-2 bg-red-50 text-[#E5484D] text-[13px] rounded-xl p-3 mb-3"><AlertCircle size={16} className="mt-0.5 shrink-0" />{error}</div>}

          <div className="rounded-2xl bg-slate-50 border border-slate-100 p-3 mb-4">
            <p className="text-[12.5px] font-semibold text-slate-700 mb-1.5">We'll ask permission for</p>
            <div className="flex gap-4 text-[12px] text-slate-500">
              <span className="flex items-center gap-1.5"><Bell size={14} className="text-[#4A90E2]" />Notifications</span>
              <span className="flex items-center gap-1.5"><MapPin size={14} className="text-[#FF6B6B]" />Location (group map)</span>
            </div>
          </div>

          <Button onClick={save} disabled={loading} className="w-full">{loading ? 'Saving…' : 'Start exploring'}</Button>
        </div>
        <div className="h-8" />
      </div>
    </div>
  );
};

export default ProfileSetup;
