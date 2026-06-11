import React, { useState } from 'react';
import { Button, Field, input } from './ui';
import { COVERS, MAP_BG } from '@/lib/paxoData';
import { authService } from '@/lib/services/authService';
import { Users, MapPin, Receipt, ShieldCheck, ChevronRight, ChevronLeft, MailCheck, AlertCircle } from 'lucide-react';

const slides = [
  { img: COVERS[0], icon: Users, title: 'Plan group trips together', text: 'Shared itineraries, invites and a single place to coordinate every adventure.' },
  { img: MAP_BG, icon: MapPin, title: 'See your group in real time', text: 'Live location on a map with full privacy controls. Pause or hide anytime.' },
  { img: COVERS[1], icon: Receipt, title: 'Split expenses, stress-free', text: 'Track who paid, split fairly and see exactly who owes whom.' },
  { img: COVERS[2], icon: ShieldCheck, title: 'Stay safe, even solo', text: 'Solo Safety Mode with check-in timers, trusted contacts and emergency SOS.' },
];

type Mode = 'carousel' | 'signup' | 'login' | 'forgot';

const Onboarding: React.FC = () => {
  const [step, setStep] = useState(0);
  const [mode, setMode] = useState<Mode>('carousel');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [name, setName] = useState('');
  const [sms, setSms] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const subscribeCrm = async () => {
    try {
      await fetch('https://famous.ai/api/crm/6a2b08f80c7ae2abd0f497ca/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, name: name || undefined, phone: phone || undefined, sms_opt_in: sms, source: 'onboarding', tags: ['paxo-signup', 'travel'] }),
      });
    } catch {}
  };

  const submit = async () => {
    setError('');
    setNotice('');
    if (!email) { setError('Enter your email.'); return; }
    setLoading(true);
    if (mode === 'forgot') {
      const r = await authService.resetPassword(email);
      setLoading(false);
      if (!r.ok) return setError(r.error || 'Could not send reset email.');
      setNotice('Password reset link sent — check your inbox.');
      return;
    }
    if (!password || password.length < 6) { setLoading(false); setError('Password must be at least 6 characters.'); return; }
    if (mode === 'signup') {
      const r = await authService.signUp(email, password, name);
      if (r.ok) await subscribeCrm();
      setLoading(false);
      if (!r.ok) return setError(r.error || 'Sign up failed.');
      if (r.needsConfirmation) { setNotice('Account created! Check your email to confirm, then sign in.'); setMode('login'); return; }
      // session established -> auth listener in PaxoApp will advance the app
    } else {
      const r = await authService.signIn(email, password);
      setLoading(false);
      if (!r.ok) return setError(r.error || 'Could not sign in.');
    }
  };

  const google = async () => {
    setError('');
    const r = await authService.signInWithGoogle();
    if (!r.ok) setError(r.error || 'Google sign-in failed.');
  };

  if (mode !== 'carousel') {
    const isSignup = mode === 'signup';
    const isForgot = mode === 'forgot';
    return (
      <div className="h-full flex flex-col px-6 pt-10 pb-8 bg-gradient-to-b from-[#1A4D7C] to-[#4A90E2] overflow-y-auto no-scrollbar">
        <button onClick={() => { setMode('carousel'); setError(''); setNotice(''); }} className="text-white/90 flex items-center gap-1 text-[14px] font-semibold mb-4 w-fit"><ChevronLeft size={18} />Back</button>
        <div className="text-white mb-5">
          <h1 className="text-2xl font-extrabold">{isForgot ? 'Reset password' : isSignup ? 'Create your account' : 'Welcome back'}</h1>
          <p className="text-white/80 text-[14px] mt-1">{isForgot ? "We'll email you a secure reset link." : isSignup ? 'Join thousands of travelers coordinating better.' : 'Sign in to continue your journey.'}</p>
        </div>
        <div className="bg-white rounded-3xl p-5 shadow-2xl">
          {isSignup && <Field label="Full name"><input className={input} value={name} onChange={(e) => setName(e.target.value)} placeholder="Alex Rivera" /></Field>}
          <Field label="Email"><input className={input} value={email} onChange={(e) => setEmail(e.target.value)} type="email" placeholder="you@email.com" autoComplete="email" /></Field>
          {!isForgot && <Field label="Password"><input className={input} value={password} onChange={(e) => setPassword(e.target.value)} type="password" placeholder="••••••••" autoComplete={isSignup ? 'new-password' : 'current-password'} /></Field>}
          {isSignup && (
            <>
              <Field label="Phone number (optional)"><input className={input} value={phone} onChange={(e) => setPhone(e.target.value)} type="tel" placeholder="+1 555 0100" /></Field>
              <label className="flex items-start gap-2.5 mb-4 cursor-pointer">
                <input type="checkbox" checked={sms} onChange={(e) => setSms(e.target.checked)} className="mt-0.5 w-4 h-4 accent-[#1A4D7C]" />
                <span className="text-[12px] text-slate-500 leading-snug">Text me trip &amp; safety updates. Msg &amp; data rates may apply. Reply STOP to unsubscribe.</span>
              </label>
            </>
          )}
          {!isSignup && !isForgot && (
            <button onClick={() => { setMode('forgot'); setError(''); setNotice(''); }} className="text-[13px] font-semibold text-[#1A4D7C] -mt-1 mb-3">Forgot password?</button>
          )}

          {error && <div className="flex items-start gap-2 bg-red-50 text-[#E5484D] text-[13px] rounded-xl p-3 mb-3"><AlertCircle size={16} className="mt-0.5 shrink-0" />{error}</div>}
          {notice && <div className="flex items-start gap-2 bg-emerald-50 text-emerald-700 text-[13px] rounded-xl p-3 mb-3"><MailCheck size={16} className="mt-0.5 shrink-0" />{notice}</div>}

          <Button onClick={submit} disabled={loading} className="w-full mb-3">{loading ? 'Please wait…' : isForgot ? 'Send reset link' : isSignup ? 'Create account' : 'Sign in'}</Button>

          {!isForgot && (
            <button onClick={google} className="w-full flex items-center justify-center gap-2 rounded-2xl border border-slate-200 py-3.5 font-semibold text-[14px] text-slate-700 active:bg-slate-50">
              <svg width="18" height="18" viewBox="0 0 48 48"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.4 29.3 35 24 35c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34.6 5.1 29.6 3 24 3 12.4 3 3 12.4 3 24s9.4 21 21 21 21-9.4 21-21c0-1.2-.1-2.3-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 16 19 13 24 13c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34.6 5.1 29.6 3 24 3 16 3 9.1 7.6 6.3 14.7z"/><path fill="#4CAF50" d="M24 45c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 36.2 26.7 37 24 37c-5.3 0-9.7-2.6-11.3-7l-6.5 5C9.1 42.3 16 45 24 45z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.1-4.1 5.5l6.2 5.2C40.9 36.3 45 31 45 24c0-1.2-.1-2.3-.4-3.5z"/></svg>
              Continue with Google
            </button>
          )}

          {!isForgot && (
            <p className="text-center text-[13px] text-slate-500 mt-5">
              {isSignup ? 'Already have an account?' : 'New to Paxo?'}{' '}
              <button onClick={() => { setMode(isSignup ? 'login' : 'signup'); setError(''); setNotice(''); }} className="font-bold text-[#1A4D7C]">{isSignup ? 'Sign in' : 'Sign up'}</button>
            </p>
          )}
        </div>
      </div>
    );
  }

  const s = slides[step];
  const Icon = s.icon;
  return (
    <div className="h-full flex flex-col">
      <div className="relative flex-1">
        <img src={s.img} className="absolute inset-0 w-full h-full object-cover" alt="" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0f2c47] via-[#0f2c47]/40 to-[#0f2c47]/10" />
        <button onClick={() => setMode('signup')} className="absolute top-6 right-5 text-white/90 text-[14px] font-semibold">Skip</button>
        <div className="absolute top-7 left-5 flex items-center gap-2">
          <span className="w-9 h-9 rounded-2xl bg-white flex items-center justify-center"><MapPin size={18} className="text-[#1A4D7C]" /></span>
          <span className="text-white font-extrabold text-lg tracking-tight">Paxo</span>
        </div>
        <div className="absolute bottom-8 inset-x-0 px-7 text-white">
          <span className="inline-flex w-14 h-14 rounded-2xl bg-white/15 backdrop-blur items-center justify-center mb-4"><Icon size={26} /></span>
          <h1 className="text-3xl font-extrabold leading-tight">{s.title}</h1>
          <p className="text-white/85 text-[15px] mt-2 leading-relaxed">{s.text}</p>
        </div>
      </div>
      <div className="px-7 py-6 bg-white">
        <div className="flex justify-center gap-2 mb-5">
          {slides.map((_, i) => <span key={i} className={`h-1.5 rounded-full transition-all ${i === step ? 'w-6 bg-[#1A4D7C]' : 'w-1.5 bg-slate-300'}`} />)}
        </div>
        <Button onClick={() => (step < slides.length - 1 ? setStep(step + 1) : setMode('signup'))} className="w-full">
          {step < slides.length - 1 ? 'Continue' : 'Get started'}<ChevronRight size={18} />
        </Button>
        {step === slides.length - 1 && (
          <button onClick={() => setMode('login')} className="w-full text-center text-[13px] text-slate-500 mt-3">Already have an account? <span className="font-bold text-[#1A4D7C]">Sign in</span></button>
        )}
      </div>
    </div>
  );
};

export default Onboarding;
