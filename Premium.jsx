import { Crown, BadgeCheck, Sprout, Check, Lock, Sparkles } from 'lucide-react';
import { useStore } from '../../store/store';
import { Button, PageHead, Progress, SimNote, cx } from '../../components/ui';

const TIERS = [
  ['beginner', 'Beginner', Sprout, 'Everyone starts here.', ['New users', 'Access to open campaigns'], []],
  ['verified', 'Verified', BadgeCheck, 'Prove who you are and that your pages are real.', ['Access to more campaigns', 'Verified badge'], ['Identity verification', 'Social account verification', 'Good campaign history']],
  ['premium', 'Premium Clipper', Crown, 'Earned through performance. It can\'t be bought.', ['Exclusive campaigns', 'Early access to new campaigns', '1.5× individual earning caps where budgets allow', 'Priority recommendations', 'Premium profile badge', 'Faster support'], ['High content approval rate', 'Consistent publishing', 'Genuine views', 'No copyright violations', 'Strong completion record']],
];

export default function Premium() {
  const { s, do: act, toast } = useStore();
  const tier = s.clipperProfile.tier;
  const rank = { beginner: 0, verified: 1, premium: 2 }[tier];
  const un = s.clipperProfile.premiumUnlocked || tier === 'premium';
  const reqs = [['Content approval rate', un ? 96 : 88, 90, '%'], ['Publishing consistency (weeks active)', un ? 8 : 5, 8, ' wks'], ['Genuine view ratio', un ? 97 : 95, 95, '%'], ['Copyright violations', 0, 0, ''], ['Campaigns completed', un ? 10 : 7, 10, '']];
  const met = reqs.filter(([, v, t, , ], i) => (i === 3 ? v <= t : v >= t)).length;
  return (
    <div className="space-y-6">
      <PageHead title="Premium status" sub="Three levels. Move up by doing great work, not by paying." />
      <div className="card p-6 grid md:grid-cols-[auto_1fr] gap-6 items-center" style={{ background: 'linear-gradient(120deg, rgba(37,99,235,.18), transparent 60%), #1E293B' }}>
        <div className="w-20 h-20 rounded-2xl bg-accent grid place-items-center">{rank === 2 ? <Crown size={36} /> : <BadgeCheck size={36} />}</div>
        <div>
          <div className="text-sm text-muted">Your current level</div>
          <div className="font-display text-3xl font-extrabold">{TIERS[rank][1]}</div>
          {rank < 2 ? <>
            <div className="flex justify-between text-sm mt-3 mb-1.5"><span>Progress to Premium</span><span className="text-muted">{met} of {reqs.length} requirements met</span></div>
            <Progress value={(met / reqs.length) * 100} />
          </> : <p className="text-muted mt-1">You have access to exclusive campaigns, early access and higher earning caps.</p>}
        </div>
      </div>
      {rank < 2 && <div className="card p-5">
        <div className="font-semibold mb-4">Premium requirements</div>
        <div className="grid md:grid-cols-2 gap-x-8 gap-y-5">{reqs.map(([l, v, t, u], i) => { const ok = i === 3 ? v <= t : v >= t; return (
          <div key={l}><div className="flex justify-between text-sm mb-1.5"><span className="flex items-center gap-2">{ok ? <Check size={15} className="text-emerald-300" /> : <span className="w-[15px]" />}{l}</span><span className="text-muted">{v}{u} / {i === 3 ? 'max ' : ''}{t}{u}</span></div><Progress value={i === 3 ? 100 : (v / t) * 100} tone={ok ? 'green' : 'blue'} /></div>
        ); })}</div>
        <div className="mt-5 flex flex-wrap items-center gap-3"><Button variant="outline" icon={Sparkles} onClick={() => { act('unlockPremium'); toast('Premium unlocked! (demo)'); }}>Demo: simulate meeting requirements</Button><span className="text-xs text-muted">Shows the unlock moment and notification.</span></div>
      </div>}
      <div className="grid lg:grid-cols-3 gap-4">{TIERS.map(([k, l, I, d, benefits, req], i) => (
        <div key={k} className={cx('card p-5 flex flex-col', i === rank && 'border-accent ring-1 ring-accent')}>
          <div className="flex items-center justify-between"><span className={cx('w-11 h-11 rounded-xl grid place-items-center', i === 2 ? 'bg-amber-500/15 text-amber-300' : 'bg-accent/15 text-sky')}><I size={20} /></span>{i === rank ? <span className="text-xs text-sky font-semibold">Current</span> : i > rank ? <Lock size={15} className="text-muted" /> : <Check size={16} className="text-emerald-300" />}</div>
          <div className="font-display text-xl font-bold mt-3">{l}</div><p className="text-sm text-muted mt-1">{d}</p>
          {req.length > 0 && <><div className="text-xs text-muted mt-4 mb-1.5">Requirements</div><ul className="space-y-1 text-sm">{req.map((r) => <li key={r} className="flex gap-2"><span className="text-muted">•</span>{r}</li>)}</ul></>}
          <div className="text-xs text-muted mt-4 mb-1.5">Benefits</div><ul className="space-y-1.5 text-sm">{benefits.map((b) => <li key={b} className="flex gap-2"><Check size={14} className="text-sky shrink-0 mt-0.5" />{b}</li>)}</ul>
        </div>
      ))}</div>
      <SimNote>Tier rules are illustrative. In production, the requirements would be computed from real submission, publishing and view-verification history.</SimNote>
    </div>
  );
}
