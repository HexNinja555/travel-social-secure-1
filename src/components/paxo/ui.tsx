import React from 'react';
import { X } from 'lucide-react';
import { usePaxo } from './store';

export const Avatar: React.FC<{ src: string; size?: number; ring?: boolean; online?: boolean }> = ({ src, size = 40, ring, online }) => (
  <span className="relative inline-block shrink-0" style={{ width: size, height: size }}>
    <img
      src={src}
      alt=""
      className={`w-full h-full rounded-full object-cover ${ring ? 'ring-2 ring-white' : ''}`}
      style={{ boxShadow: ring ? '0 0 0 2px white' : undefined }}
    />
    {online && (
      <span className="absolute bottom-0 right-0 block w-3 h-3 rounded-full bg-emerald-500 border-2 border-white" />
    )}
  </span>
);

export const AvatarStack: React.FC<{ srcs: string[]; max?: number; size?: number }> = ({ srcs, max = 4, size = 30 }) => {
  const shown = srcs.slice(0, max);
  const extra = srcs.length - shown.length;
  return (
    <div className="flex items-center">
      {shown.map((s, i) => (
        <span key={i} style={{ marginLeft: i === 0 ? 0 : -10 }} className="rounded-full ring-2 ring-white">
          <Avatar src={s} size={size} />
        </span>
      ))}
      {extra > 0 && (
        <span
          style={{ marginLeft: -10, width: size, height: size }}
          className="rounded-full bg-slate-200 ring-2 ring-white flex items-center justify-center text-[11px] font-bold text-slate-600"
        >
          +{extra}
        </span>
      )}
    </div>
  );
};

export const Pill: React.FC<{ color?: string; children: React.ReactNode; className?: string }> = ({ color, children, className = '' }) => (
  <span
    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold ${className}`}
    style={{ background: color ? color + '1A' : '#EEF2F7', color: color || '#475569' }}
  >
    {children}
  </span>
);

export const Button: React.FC<
  React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'ghost' | 'danger' | 'soft' | 'success' }
> = ({ variant = 'primary', className = '', children, ...rest }) => {
  const styles: Record<string, string> = {
    primary: 'bg-[#1A4D7C] text-white shadow-lg shadow-[#1A4D7C]/20 active:scale-[0.98]',
    success: 'bg-emerald-500 text-white active:scale-[0.98]',
    danger: 'bg-[#E5484D] text-white shadow-lg shadow-red-500/20 active:scale-[0.98]',
    ghost: 'bg-transparent text-[#1A4D7C] active:bg-slate-100',
    soft: 'bg-white text-[#1A4D7C] border border-slate-200 active:scale-[0.98]',
  };
  return (
    <button
      className={`inline-flex items-center justify-center gap-2 rounded-2xl px-5 py-3.5 text-[15px] font-semibold transition-all ${styles[variant]} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
};

export const Sheet: React.FC<{ open: boolean; onClose: () => void; title?: string; children: React.ReactNode }> = ({
  open,
  onClose,
  title,
  children,
}) => {
  if (!open) return null;
  return (
    <div className="absolute inset-0 z-50 flex items-end" onClick={onClose}>
      <div className="absolute inset-0 bg-black/40 animate-[fadeIn_.2s_ease]" />
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full bg-white rounded-t-3xl max-h-[88%] overflow-y-auto shadow-2xl animate-[sheetUp_.28s_cubic-bezier(.16,1,.3,1)]"
      >
        <div className="sticky top-0 bg-white pt-3 pb-2 px-5 rounded-t-3xl z-10">
          <div className="mx-auto w-10 h-1.5 rounded-full bg-slate-300 mb-3" />
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold text-slate-900">{title}</h3>
            <button onClick={onClose} className="p-1.5 rounded-full bg-slate-100 active:bg-slate-200">
              <X size={18} className="text-slate-600" />
            </button>
          </div>
        </div>
        <div className="px-5 pb-8">{children}</div>
      </div>
    </div>
  );
};

export const Field: React.FC<{ label: string; children: React.ReactNode }> = ({ label, children }) => (
  <label className="block mb-3.5">
    <span className="block text-[13px] font-semibold text-slate-600 mb-1.5">{label}</span>
    {children}
  </label>
);

export const input =
  'w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-[15px] text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#4A90E2] focus:bg-white';

export const Toasts: React.FC = () => {
  const { toasts } = usePaxo();
  const colors: Record<string, string> = {
    success: 'bg-emerald-600',
    danger: 'bg-[#E5484D]',
    info: 'bg-slate-900',
  };
  return (
    <div className="absolute top-4 inset-x-0 z-[60] flex flex-col items-center gap-2 px-4 pointer-events-none">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`${colors[t.kind]} text-white text-[13.5px] font-medium px-4 py-3 rounded-2xl shadow-xl max-w-full animate-[sheetUp_.25s_ease]`}
        >
          {t.msg}
        </div>
      ))}
    </div>
  );
};

export const SectionTitle: React.FC<{ children: React.ReactNode; action?: React.ReactNode }> = ({ children, action }) => (
  <div className="flex items-center justify-between mb-3">
    <h2 className="text-[17px] font-bold text-slate-900">{children}</h2>
    {action}
  </div>
);
