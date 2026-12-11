import { useMemo, useState } from 'react';
import { Search, SlidersHorizontal, Wallet, Clock, Eye, FolderOpen, CheckCircle2, IndianRupee, X, ShieldCheck, Check, Lock } from 'lucide-react';
import { useStore, eligibility, mySubs, campaignById } from '../../store/store';
import { CampaignCard, creatorOf } from '../../components/CampaignCard';
import { Button, Chips, Empty, Modal, Toggle, cx, Avatar } from '../../components/ui';
import { CATEGORIES, PLATFORMS, LANGUAGES, COUNTRIES, CREATOR_TYPES } from '../../config/platform';
import { inr, compact } from '../../lib/format';
import { remainingBudget } from '../../lib/economics';

export function ClipperMetrics() {
  const { s } = useStore();
  const w = s.wallets.clipper; const subs = mySubs(s);
  const pending = subs.reduce((t, x) => t + x.pendingEarn, 0);
  const views = subs.reduce((t, x) => t + (x.views?.verified || 0), 0);
  const joined = s.clipperProfile.joined.map((id) => campaignById(s, id)).filter(Boolean);
  const m = [['Total earnings', inr(w.totalEarned), IndianRupee], ['Available', inr(w.available), Wallet], ['Pending', inr(pending), Clock], ['Verified views', compact(views), Eye], ['Active campaigns', joined.filter((c) => c.status === 'active').length, FolderOpen], ['Completed', joined.filter((c) => c.status === 'ended').length, CheckCircle2]];
  return (
    <div className="grid grid-cols-3 xl:grid-cols-6 gap-2 sm:gap-3">
      {m.map(([l, v, I]) => <div key={l} className="card px-3 py-2.5 sm:px-4 sm:py-3"><div className="flex items-center gap-1.5 text-[11px] sm:text-xs text-muted"><I size={13} className="hidden sm:block shrink-0" /><span className="truncate">{l}</span></div><div className="font-display font-bold text-base sm:text-xl mt-0.5 sm:mt-1 whitespace-nowrap">{v}</div></div>)}
    </div>
  );
}

export function JoinModal({ c, onClose }) {
  const { s, do: act, go, toast } = useStore();
  const [ok, setOk] = useState(false);
  if (!c) return null;
  const el = eligibility(c, s.clipperProfile);
  const cr = creatorOf(c);
  const join = () => { act('join', { id: c.id }); toast(`Joined "${c.title}". Source footage is unlocked.`); onClose(); go('campaign', { id: c.id, tab: 'footage' }); };
  const pr = c.prefs;
  const reqs = [[`Platform: ${pr.platforms.join(' or ')}`, true], [`Country: ${pr.country}`, true], [`Language: ${pr.language}`, true], [`Min. ${compact(pr.minFollowers)} followers`, true], [`Tier: ${pr.minTier[0].toUpperCase() + pr.minTier.slice(1)} or above`, true]];
  return (
    <Modal open onClose={onClose} title="Join campaign" footer={<><Button variant="ghost" onClick={onClose}>Cancel</Button><Button disabled={!el.eligible || !ok} onClick={join} icon={CheckCircle2}>Join now</Button></>}>
      <div className="flex items-center gap-3"><Avatar src={cr.avatar} size={44} /><div><div className="font-bold">{c.title}</div><div className="text-sm text-muted">{cr.display} · {inr(c.cpm)} CPM · up to {inr(c.maxPerClipper)} per clipper</div></div></div>
      <div className={cx('mt-5 rounded-xl p-3 text-sm flex gap-2 border', el.eligible ? 'bg-emerald-500/10 border-emerald-500/30' : 'bg-red-500/10 border-red-500/30')}>
        {el.eligible ? <ShieldCheck size={18} className="text-emerald-300 shrink-0" /> : <Lock size={18} className="text-red-300 shrink-0" />}
        <span>{el.eligible ? 'You match the creator\'s clipper preferences, so you can join instantly. No approval needed.' : `Not eligible: ${el.reasons.join(', ')}.`}</span>
      </div>
      <div className="mt-4 text-sm"><div className="font-semibold mb-2">Creator preferences</div><ul className="space-y-1.5">{reqs.map(([r]) => <li key={r} className="flex items-center gap-2 text-muted"><Check size={14} className="text-sky" />{r}</li>)}</ul></div>
      <div className="mt-4 text-sm"><div className="font-semibold mb-2">You'll get access to</div><p className="text-muted">Source footage ({c.footage.length} files), editing instructions, reference videos and campaign rules.</p></div>
      <label className="mt-5 flex items-start gap-3 text-sm cursor-pointer"><input type="checkbox" checked={ok} onChange={(e) => setOk(e.target.checked)} className="mt-1 w-4 h-4 accent-[#2563EB]" /><span>I'll follow the campaign rules and only post original edits. Fake or bought views lead to removal and forfeited earnings.</span></label>
    </Modal>
  );
}

const SORTS = [['cpm', 'Highest CPM'], ['budget', 'Most budget left'], ['ending', 'Ending soon'], ['new', 'Newest']];

export default function Marketplace() {
  const { s, go, do: act } = useStore();
  const p = s.clipperProfile;
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('All');
  const [f, setF] = useState({ minCpm: 0, platform: 'Any', minBudget: 0, language: 'Any', country: 'Any', ctype: 'Any', premium: false, all: false });
  const [sort, setSort] = useState('cpm');
  const [showF, setShowF] = useState(false);
  const [joinC, setJoinC] = useState(null);
  const set = (k, v) => setF((x) => ({ ...x, [k]: v }));

  const list = useMemo(() => {
    let r = s.campaigns.filter((c) => c.status === 'active').map((c) => ({ c, el: eligibility(c, p) }));
    if (!f.all) r = r.filter(({ el }) => el.eligible || el.reasons.every((x) => x.includes('Premium')));
    if (q) { const t = q.toLowerCase(); r = r.filter(({ c }) => (c.title + creatorOf(c).display + c.category + creatorOf(c).handle).toLowerCase().includes(t)); }
    if (cat !== 'All') r = r.filter(({ c }) => c.category === cat);
    if (f.minCpm) r = r.filter(({ c }) => c.cpm >= f.minCpm);
    if (f.platform !== 'Any') r = r.filter(({ c }) => c.platforms.includes(f.platform));
    if (f.minBudget) r = r.filter(({ c }) => remainingBudget(c) >= f.minBudget);
    if (f.language !== 'Any') r = r.filter(({ c }) => c.language === f.language);
    if (f.country !== 'Any') r = r.filter(({ c }) => c.country === f.country);
    if (f.ctype !== 'Any') r = r.filter(({ c }) => c.creatorType === f.ctype);
    if (f.premium) r = r.filter(({ c }) => c.premiumOnly);
    const key = { cpm: ({ c }) => -c.cpm, budget: ({ c }) => -remainingBudget(c), ending: ({ c }) => c.deadline, new: ({ c }) => -c.createdAt }[sort];
    return r.sort((a, b) => (b.el.recommended - a.el.recommended) || (key(a) - key(b)));
  }, [s.campaigns, p, q, cat, f, sort]);

  const active = [f.minCpm, f.platform !== 'Any', f.minBudget, f.language !== 'Any', f.country !== 'Any', f.ctype !== 'Any', f.premium, f.all].filter(Boolean).length;
  const sel = (k, opts, label) => (
    <label className="block"><span className="label">{label}</span>
      <select className="field" value={f[k]} onChange={(e) => set(k, isNaN(+e.target.value) || e.target.value === '' ? e.target.value : +e.target.value)}>{opts.map((o) => Array.isArray(o) ? <option key={o[0]} value={o[0]}>{o[1]}</option> : <option key={o}>{o}</option>)}</select>
    </label>
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div><h1 className="text-2xl sm:text-3xl font-bold">Explore campaigns</h1><p className="text-muted mt-1">Join any campaign you're eligible for. Earn per 1,000 verified views.</p></div>
      </div>
      <ClipperMetrics />
      <div className="flex flex-col lg:flex-row gap-3">
        <div className="relative flex-1"><Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" /><input className="field pl-10 h-11" placeholder="Search creators, campaigns or categories" value={q} onChange={(e) => setQ(e.target.value)} /></div>
        <div className="flex gap-2">
          <select className="field h-11 w-auto" value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort">{SORTS.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>
          <Button variant={showF ? 'primary' : 'secondary'} icon={SlidersHorizontal} onClick={() => setShowF(!showF)}>Filters{active ? ` · ${active}` : ''}</Button>
        </div>
      </div>
      <div className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1">
        {['All', ...CATEGORIES].map((x) => <button key={x} onClick={() => setCat(x)} className={cx('h-9 px-4 rounded-full text-sm font-medium border whitespace-nowrap transition', cat === x ? 'bg-white text-bg border-white' : 'border-line text-muted hover:text-white')}>{x}</button>)}
      </div>
      {showF && (
        <div className="card p-5 animate-rise">
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {sel('minCpm', [[0, 'Any CPM'], [40, '₹40+'], [50, '₹50+'], [60, '₹60+'], [75, '₹75+']], 'CPM')}
            {sel('platform', ['Any', ...PLATFORMS], 'Platform')}
            {sel('minBudget', [[0, 'Any amount'], [10000, '₹10,000+'], [25000, '₹25,000+'], [50000, '₹50,000+']], 'Remaining budget')}
            {sel('language', ['Any', ...LANGUAGES], 'Language')}
            {sel('country', ['Any', ...COUNTRIES.filter((c) => c !== 'Any')], 'Country')}
            {sel('ctype', ['Any', ...CREATOR_TYPES], 'Creator type')}
            <div className="flex flex-col justify-end gap-3 sm:col-span-2"><Toggle on={f.premium} onChange={(v) => set('premium', v)} label="Premium-only campaigns" /><Toggle on={f.all} onChange={(v) => set('all', v)} label="Also show campaigns I'm not eligible for" /></div>
          </div>
          <div className="mt-4 flex justify-end"><Button size="sm" variant="ghost" icon={X} onClick={() => { setF({ minCpm: 0, platform: 'Any', minBudget: 0, language: 'Any', country: 'Any', ctype: 'Any', premium: false, all: false }); setCat('All'); setQ(''); }}>Clear all</Button></div>
        </div>
      )}
      <div className="text-sm text-muted">{list.length} campaign{list.length === 1 ? '' : 's'} · showing campaigns that match your profile first</div>
      {list.length ? (
        <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-5">
          {list.map(({ c, el }) => <CampaignCard key={c.id} c={c} elig={el} joined={p.joined.includes(c.id)} onOpen={() => go('campaign', { id: c.id })} onJoin={() => setJoinC(c)} />)}
        </div>
      ) : <Empty icon={Search} title="No campaigns match these filters" sub="Try clearing a filter or switching on campaigns you're not eligible for yet." />}
      {joinC && <JoinModal c={joinC} onClose={() => setJoinC(null)} />}
    </div>
  );
}
