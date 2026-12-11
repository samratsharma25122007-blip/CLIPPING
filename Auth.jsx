import { useState } from 'react';
import { Clapperboard, Scissors, ArrowRight, Check, ArrowLeft } from 'lucide-react';
import { useStore } from '../store/store';
import { Logo } from '../components/Layout';
import { Button, Field, Segmented, SimNote, cx } from '../components/ui';
import { DEMO_ACCOUNTS } from '../config/platform';

export function Auth() {
  const { s, go, do: act } = useStore();
  const [mode, setMode] = useState(s.route.mode || 'signup');
  const [email, setEmail] = useState('');
  const [pw, setPw] = useState('');
  const [name, setName] = useState('');
  const [err, setErr] = useState('');
  const submit = (e) => {
    e.preventDefault();
    if (!/\S+@\S+\.\S+/.test(email)) return setErr('Enter a valid email address.');
    const acc = DEMO_ACCOUNTS.find((a) => a.email === email.trim().toLowerCase() && a.password === pw);
    if (acc) return act('login', { role: acc.role });
    if (mode === 'login') return setErr('Wrong email or password. Use one of the demo accounts below.');
    if (pw.length < 6) return setErr('Password must be at least 6 characters.');
    go('role', { role: s.route.role });
  };
  return (
    <div className="min-h-screen grid place-items-center px-4 py-10" style={{ background: 'radial-gradient(700px 400px at 50% 0%, rgba(37,99,235,.22), transparent 60%)' }}>
      <div className="w-full max-w-md">
        <div className="flex items-center justify-between mb-8"><Logo onClick={() => go('landing')} /><button onClick={() => go('landing')} className="text-sm text-muted hover:text-white inline-flex items-center gap-1"><ArrowLeft size={15} />Back</button></div>
        <div className="card p-6 sm:p-8">
          <Segmented options={[['signup', 'Sign up'], ['login', 'Log in']]} value={mode} onChange={setMode} className="w-full [&>button]:flex-1" />
          <h1 className="text-2xl font-bold mt-6">{mode === 'signup' ? 'Create your account' : 'Welcome back'}</h1>
          <form onSubmit={submit} className="mt-5 space-y-4" noValidate>
            {mode === 'signup' && <Field label="Full name"><input className="field" value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" /></Field>}
            <Field label="Email"><input className="field" type="email" value={email} onChange={(e) => { setEmail(e.target.value); setErr(''); }} placeholder="you@example.com" /></Field>
            <Field label="Password"><input className="field" type="password" value={pw} onChange={(e) => { setPw(e.target.value); setErr(''); }} placeholder="At least 6 characters" /></Field>
            {err && <p className="text-sm text-red-300">{err}</p>}
            <Button className="w-full" size="lg" type="submit" iconRight={ArrowRight}>{mode === 'signup' ? 'Create account' : 'Log in'}</Button>
          </form>
          <div className="mt-5 rounded-xl border border-accent/40 bg-accent/5 p-3">
            <div className="text-xs font-semibold text-sky mb-2">Demo accounts · tap to fill</div>
            {DEMO_ACCOUNTS.map((a) => (
              <button key={a.email} type="button" onClick={() => { setMode('login'); setEmail(a.email); setPw(a.password); setErr(''); }} className="w-full text-left rounded-lg px-2 py-1.5 hover:bg-white/5 text-sm flex flex-wrap justify-between gap-x-3">
                <span className="font-medium">{a.label}</span><span className="text-muted font-mono text-xs self-center">{a.email} / {a.password}</span>
              </button>
            ))}
          </div>
          <div className="my-5 flex items-center gap-3 text-xs text-muted"><span className="h-px flex-1 bg-line" />or skip straight to the demo<span className="h-px flex-1 bg-line" /></div>
          <div className="grid grid-cols-2 gap-2">
            <Button variant="secondary" icon={Clapperboard} onClick={() => go('role', { role: 'creator' })}>Demo creator</Button>
            <Button variant="secondary" icon={Scissors} onClick={() => go('role', { role: 'clipper' })}>Demo clipper</Button>
          </div>
          <SimNote className="mt-5">Authentication is simulated. Demo accounts sign straight in; signing up with any other email also works. Nothing leaves your browser.</SimNote>
        </div>
      </div>
    </div>
  );
}

export function RoleSelect() {
  const { s, do: act } = useStore();
  const [role, setRole] = useState(s.route.role || 'creator');
  const opts = [
    ['creator', Clapperboard, 'I\'m a Creator', 'Launch campaigns, upload footage, set CPM and pay clippers for verified views.', ['Campaign wizard', 'Clip approvals', 'Wallet and refunds']],
    ['clipper', Scissors, 'I\'m a Clipper', 'Find campaigns, edit footage, publish on your pages and earn per 1,000 views.', ['Campaign marketplace', 'Clip submissions', 'Earnings and payouts']],
  ];
  return (
    <div className="min-h-screen grid place-items-center px-4 py-10">
      <div className="w-full max-w-3xl">
        <div className="flex justify-center mb-8"><Logo onClick={() => {}} /></div>
        <h1 className="text-3xl font-bold text-center">How will you use Reelay?</h1>
        <p className="text-muted text-center mt-2">You can switch roles any time in this demo using the switcher in the top bar.</p>
        <div className="grid sm:grid-cols-2 gap-4 mt-8">
          {opts.map(([k, I, t, d, f]) => (
            <button key={k} onClick={() => setRole(k)} className={cx('card p-6 text-left transition relative', role === k ? 'border-accent ring-1 ring-accent bg-accent/5' : 'hover:border-slate-500')}>
              {role === k && <span className="absolute top-4 right-4 w-6 h-6 rounded-full bg-accent grid place-items-center"><Check size={14} /></span>}
              <span className="w-12 h-12 rounded-2xl bg-accent/15 text-sky grid place-items-center"><I size={22} /></span>
              <div className="font-display text-xl font-bold mt-4">{t}</div>
              <p className="text-sm text-muted mt-1.5">{d}</p>
              <ul className="mt-4 space-y-1.5 text-sm">{f.map((x) => <li key={x} className="flex items-center gap-2"><Check size={14} className="text-sky" />{x}</li>)}</ul>
            </button>
          ))}
        </div>
        <div className="flex justify-center mt-8"><Button size="lg" iconRight={ArrowRight} onClick={() => act('login', { role })}>Continue as {role === 'creator' ? 'creator (GamerX)' : 'clipper (Arjun Mehta)'}</Button></div>
      </div>
    </div>
  );
}
