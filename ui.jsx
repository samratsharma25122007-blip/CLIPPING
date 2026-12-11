import { useEffect } from 'react';
import { X, CheckCircle2, AlertTriangle, Info } from 'lucide-react';
import { useStore } from '../store/store';

export const cx = (...a) => a.filter(Boolean).join(' ');

export function Button({ variant = 'primary', size = 'md', icon: Icon, iconRight: IconR, className, children, ...p }) {
  const v = {
    primary: 'bg-accent hover:bg-blue-500 text-white shadow-[0_6px_20px_-8px_rgba(37,99,235,.8)]',
    secondary: 'bg-panel hover:bg-slate-700 text-white border border-line',
    ghost: 'hover:bg-white/5 text-muted hover:text-white',
    danger: 'bg-red-500/10 hover:bg-red-500/20 text-red-300 border border-red-500/30',
    success: 'bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border border-emerald-500/30',
    outline: 'border border-accent/60 text-sky hover:bg-accent/10',
  }[variant];
  const s = { sm: 'h-9 px-3 text-sm gap-1.5', md: 'h-11 px-4 text-sm gap-2', lg: 'h-12 px-6 text-base gap-2' }[size];
  return (
    <button className={cx('inline-flex items-center justify-center rounded-xl font-semibold transition disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap', v, s, className)} {...p}>
      {Icon && <Icon size={size === 'sm' ? 15 : 17} />}{children}{IconR && <IconR size={16} />}
    </button>
  );
}

const TONES = {
  blue: 'bg-accent/15 text-sky border-accent/30', green: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  amber: 'bg-amber-500/15 text-amber-300 border-amber-500/30', red: 'bg-red-500/15 text-red-300 border-red-500/30',
  slate: 'bg-white/5 text-muted border-line', violet: 'bg-violet-500/15 text-violet-300 border-violet-500/30',
};
export function Badge({ tone = 'slate', icon: Icon, children, className }) {
  return <span className={cx('chip border whitespace-nowrap', TONES[tone], className)}>{Icon && <Icon size={12} />}{children}</span>;
}

export const Avatar = ({ src, size = 40, ring, className }) => (
  <img src={src} alt="" width={size} height={size} style={{ width: size, height: size }} className={cx('rounded-full object-cover shrink-0 bg-panel', ring && 'ring-2 ring-accent ring-offset-2 ring-offset-bg', className)} />
);

export function Stat({ label, value, icon: Icon, sub, tone = 'blue' }) {
  return (
    <div className="card p-4 sm:p-5 animate-rise">
      <div className="flex items-center justify-between text-muted text-sm">
        <span>{label}</span>
        {Icon && <span className={cx('grid place-items-center w-8 h-8 rounded-lg', tone === 'green' ? 'bg-emerald-500/10 text-emerald-300' : tone === 'amber' ? 'bg-amber-500/10 text-amber-300' : 'bg-accent/10 text-sky')}><Icon size={16} /></span>}
      </div>
      <div className="mt-2 text-2xl font-display font-bold whitespace-nowrap">{value}</div>
      {sub && <div className="mt-1 text-xs text-muted">{sub}</div>}
    </div>
  );
}

export function Progress({ value, tone = 'blue', className }) {
  const c = tone === 'green' ? 'bg-emerald-400' : tone === 'amber' ? 'bg-amber-400' : 'bg-gradient-to-r from-accent to-sky';
  return <div className={cx('h-2 rounded-full bg-bg overflow-hidden', className)}><div className={cx('h-full rounded-full transition-all duration-500', c)} style={{ width: `${Math.max(0, Math.min(100, value))}%` }} /></div>;
}

export function Modal({ open, onClose, title, children, wide, footer }) {
  useEffect(() => {
    if (!open) return;
    const k = (e) => e.key === 'Escape' && onClose?.();
    window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-6 bg-black/60 backdrop-blur-sm" onMouseDown={(e) => e.target === e.currentTarget && onClose?.()}>
      <div role="dialog" aria-modal="true" className={cx('card w-full max-h-[92vh] flex flex-col animate-rise rounded-b-none sm:rounded-2xl', wide ? 'sm:max-w-3xl' : 'sm:max-w-lg')}>
        <div className="flex items-center justify-between px-5 py-4 border-b border-line">
          <h3 className="text-lg font-bold">{title}</h3>
          <button onClick={onClose} className="p-2 -mr-2 rounded-lg text-muted hover:text-white hover:bg-white/5" aria-label="Close"><X size={18} /></button>
        </div>
        <div className="p-5 overflow-y-auto">{children}</div>
        {footer && <div className="px-5 py-4 border-t border-line flex flex-wrap justify-end gap-2">{footer}</div>}
      </div>
    </div>
  );
}

export function Toggle({ on, onChange, label }) {
  return (
    <button type="button" onClick={() => onChange(!on)} className="flex items-center gap-3 text-sm" aria-pressed={on}>
      <span className={cx('w-11 h-6 rounded-full relative transition', on ? 'bg-accent' : 'bg-line')}>
        <span className={cx('absolute top-0.5 w-5 h-5 rounded-full bg-white transition-all', on ? 'left-[22px]' : 'left-0.5')} />
      </span>
      {label && <span>{label}</span>}
    </button>
  );
}

export function Segmented({ options, value, onChange, className }) {
  return (
    <div className={cx('inline-flex max-w-full overflow-x-auto p-1 rounded-xl bg-bg border border-line', className)}>
      {options.map((o) => {
        const [v, l] = Array.isArray(o) ? o : [o, o];
        return <button key={v} type="button" onClick={() => onChange(v)} className={cx('px-3 h-8 rounded-lg text-sm font-medium transition whitespace-nowrap', value === v ? 'bg-accent text-white' : 'text-muted hover:text-white')}>{l}</button>;
      })}
    </div>
  );
}

export function Chips({ options, value = [], onChange, single }) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((o) => {
        const on = single ? value === o : value.includes(o);
        return <button key={o} type="button" onClick={() => onChange(single ? o : on ? value.filter((x) => x !== o) : [...value, o])}
          className={cx('px-3 h-9 rounded-xl border text-sm transition', on ? 'bg-accent/15 border-accent text-white' : 'border-line text-muted hover:text-white hover:border-slate-500')}>{o}</button>;
      })}
    </div>
  );
}

export const Field = ({ label, hint, children, className }) => (
  <label className={cx('block', className)}><span className="label">{label}</span>{children}{hint && <span className="block mt-1 text-xs text-muted">{hint}</span>}</label>
);

export const PageHead = ({ title, sub, actions }) => (
  <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
    <div><h1 className="text-2xl sm:text-3xl font-bold">{title}</h1>{sub && <p className="text-muted mt-1">{sub}</p>}</div>
    {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
  </div>
);

export const Empty = ({ icon: Icon, title, sub, action }) => (
  <div className="card p-10 text-center">
    {Icon && <div className="mx-auto w-12 h-12 grid place-items-center rounded-2xl bg-accent/10 text-sky mb-3"><Icon size={22} /></div>}
    <div className="font-semibold">{title}</div>{sub && <p className="text-muted text-sm mt-1 max-w-sm mx-auto">{sub}</p>}
    {action && <div className="mt-4">{action}</div>}
  </div>
);

/** Simple platform glyphs (not official logos). */
export function PlatformIcon({ p, size = 14 }) {
  if (p === 'YouTube') return <svg width={size} height={size} viewBox="0 0 24 24" aria-label="YouTube"><rect x="2" y="5" width="20" height="14" rx="4" fill="currentColor" opacity=".9" /><path d="M10 9l5 3-5 3z" fill="#111827" /></svg>;
  return <svg width={size} height={size} viewBox="0 0 24 24" aria-label="Instagram" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r="1" fill="currentColor" /></svg>;
}
export const Platforms = ({ list }) => (
  <span className="inline-flex items-center gap-1.5 text-muted">{list.map((p) => <span key={p} title={p} className="inline-flex items-center gap-1"><PlatformIcon p={p} /></span>)}</span>
);

function Toast({ t }) {
  const { do: act } = useStore();
  useEffect(() => { const x = setTimeout(() => act('dropToast', { id: t.id }), 3000); return () => clearTimeout(x); }, [t.id, act]);
  const I = t.tone === 'warn' ? AlertTriangle : t.tone === 'info' ? Info : CheckCircle2;
  return <div className="card px-4 py-3 flex items-center gap-3 shadow-2xl animate-rise border-accent/40"><I size={18} className={t.tone === 'warn' ? 'text-amber-300' : 'text-sky'} /><span className="text-sm">{t.text}</span></div>;
}
export function Toasts() {
  const { s } = useStore();
  return (
    <div className="fixed z-[60] top-20 sm:top-auto sm:bottom-4 left-1/2 -translate-x-1/2 flex flex-col gap-2 w-[min(92vw,420px)] pointer-events-none">
      {s.toasts.slice(-3).map((t) => <Toast key={t.id} t={t} />)}
    </div>
  );
}

export const SimNote = ({ children, className }) => (
  <div className={cx('flex gap-2 text-xs text-muted bg-bg/60 border border-dashed border-line rounded-xl px-3 py-2', className)}><Info size={14} className="shrink-0 mt-0.5 text-sky" /><span>{children}</span></div>
);
