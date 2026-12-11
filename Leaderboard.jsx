import { useState } from 'react';
import { Trophy, Crown, BadgeCheck } from 'lucide-react';
import { useStore, mySubs } from '../../store/store';
import { LEADERBOARD, CLIPPERS } from '../../data/seed';
import { Avatar, Badge, PageHead, Segmented, cx } from '../../components/ui';
import { inr, compact } from '../../lib/format';

export const TierBadge = ({ tier }) => tier === 'premium' ? <Badge tone="amber" icon={Crown}>Premium</Badge> : tier === 'verified' ? <Badge tone="blue" icon={BadgeCheck}>Verified</Badge> : <Badge>Beginner</Badge>;

export default function Leaderboard() {
  const { s } = useStore();
  const [p, setP] = useState(2);
  const mine = mySubs(s);
  const liveViews = mine.reduce((t, x) => t + (x.views?.verified || 0), 0);
  const rows = LEADERBOARD.map(([id, ...periods]) => {
    const c = CLIPPERS[id]; let [v, n, e] = periods[p];
    if (id === 'cl_me') { if (p === 2) { v = liveViews / 1000; e = s.wallets.clipper.totalEarned; n = s.clipperProfile.joined.length; } return { ...c, tier: s.clipperProfile.tier, v: v * 1000, n, e, me: true }; }
    return { ...c, v: v * 1000, n, e };
  }).sort((a, b) => b.v - a.v);
  const medal = ['#FACC15', '#CBD5E1', '#F59E0B'];
  return (
    <div>
      <PageHead title="Leaderboard" sub="Top clippers by verified views. Sample profiles and data." actions={<Segmented options={[[0, 'Weekly'], [1, 'Monthly'], [2, 'All time']]} value={p} onChange={setP} />} />
      <div className="grid sm:grid-cols-3 gap-4 mb-6">{rows.slice(0, 3).map((r, i) => (
        <div key={r.id} className={cx('card p-5 text-center relative', i === 0 && 'border-accent/60 sm:-translate-y-2')}>
          <Trophy size={20} className="absolute top-4 right-4" style={{ color: medal[i] }} />
          <Avatar src={r.avatar} size={64} className="mx-auto" ring={i === 0} />
          <div className="font-bold mt-3">{r.name}</div><div className="text-xs text-muted">@{r.handle}</div>
          <div className="mt-2 flex justify-center"><TierBadge tier={r.tier} /></div>
          <div className="font-display text-2xl font-extrabold mt-3">{compact(r.v)}</div><div className="text-xs text-muted">verified views · {inr(r.e)}</div>
        </div>
      ))}</div>
      <div className="card overflow-x-auto">
        <table className="w-full text-sm min-w-[560px]">
          <thead><tr className="text-left text-muted border-b border-line"><th className="px-4 py-3 w-12">#</th><th className="px-4 py-3">Clipper</th><th className="px-4 py-3">Status</th><th className="px-4 py-3 text-right">Verified views</th><th className="px-4 py-3 text-right">Campaigns</th><th className="px-4 py-3 text-right">Earnings</th></tr></thead>
          <tbody>{rows.map((r, i) => (
            <tr key={r.id} className={cx('border-b border-line/60 last:border-0', r.me && 'bg-accent/10')}>
              <td className="px-4 py-3 font-bold text-muted">{i + 1}</td>
              <td className="px-4 py-3"><div className="flex items-center gap-3"><Avatar src={r.avatar} size={32} /><div><div className="font-medium">{r.name}{r.me && <span className="text-sky"> (you)</span>}</div><div className="text-xs text-muted">@{r.handle}</div></div></div></td>
              <td className="px-4 py-3"><TierBadge tier={r.tier} /></td>
              <td className="px-4 py-3 text-right font-semibold">{compact(r.v)}</td>
              <td className="px-4 py-3 text-right">{r.n}</td>
              <td className="px-4 py-3 text-right whitespace-nowrap">{inr(r.e)}</td>
            </tr>
          ))}</tbody>
        </table>
      </div>
    </div>
  );
}
