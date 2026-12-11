import { useState } from 'react';
import { Eye, BadgeCheck, Clock, AlertTriangle, XCircle, IndianRupee, Film, Gauge } from 'lucide-react';
import { useStore, myCampaigns, campaignById } from '../../store/store';
import { AreaChart, BarRows, StackBar } from '../../components/Charts';
import { clipperOf, verifiedViewsOf, publishedCount } from './Overview';
import { Avatar, PageHead, SimNote, Stat, PlatformIcon, cx } from '../../components/ui';
import { seedViewSeries } from '../../data/seed';
import { inr, compact, fmtShort, num, DAY } from '../../lib/format';

export default function Analytics() {
  const { s } = useStore();
  const camps = myCampaigns(s).filter((c) => c.status !== 'draft');
  const [id, setId] = useState('all');
  const sel = id === 'all' ? camps : camps.filter((c) => c.id === id);
  const ids = new Set(sel.map((c) => c.id));
  const subs = s.submissions.filter((x) => ids.has(x.campaignId) && x.views);
  const total = sel.reduce((t, c) => t + c.views, 0);
  const verified = sel.reduce((t, c) => t + verifiedViewsOf(c), 0);
  const pendingV = subs.reduce((t, x) => t + x.views.pending, 0);
  const suspicious = Math.round(total * 0.035), rejected = Math.round(total * 0.012);
  const spend = sel.reduce((t, c) => t + c.spent, 0);
  const clips = sel.reduce((t, c) => t + publishedCount(s, c), 0);
  const base = seedViewSeries(); const scale = total / base.reduce((a, b) => a + b, 0);
  const series = base.map((v, i) => ({ label: fmtShort(Date.now() - (base.length - 1 - i) * DAY), value: v * scale }));
  const ig = Math.round(verified * 0.62);
  return (
    <div className="space-y-6">
      <PageHead title="Analytics" sub="How your campaigns are being distributed and what you're paying for." actions={<select className="field !w-auto" value={id} onChange={(e) => setId(e.target.value)} aria-label="Campaign"><option value="all">All campaigns</option>{camps.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}</select>} />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <Stat label="Total views" value={compact(total)} icon={Eye} />
        <Stat label="Verified views" value={compact(verified)} icon={BadgeCheck} tone="green" sub="Paid views" />
        <Stat label="Pending views" value={compact(pendingV)} icon={Clock} tone="amber" />
        <Stat label="Total spend" value={inr(spend)} icon={IndianRupee} />
        <Stat label="Suspicious views" value={compact(suspicious)} icon={AlertTriangle} tone="amber" sub="Excluded from payouts" />
        <Stat label="Rejected views" value={compact(rejected)} icon={XCircle} sub="Bots, farms, policy" />
        <Stat label="Clips published" value={clips} icon={Film} />
        <Stat label="Effective CPM" value={inr(verified ? spend / (verified / 1000) : 0)} icon={Gauge} sub="Spend per 1K verified" />
      </div>
      <div className="grid lg:grid-cols-3 gap-4">
        <div className="card p-5 lg:col-span-2"><div className="font-semibold">Views over the last 14 days</div><div className="mt-4"><AreaChart data={series} /></div></div>
        <div className="card p-5"><div className="font-semibold mb-4">Performance by platform</div>
          <BarRows rows={[{ label: 'Instagram Reels', value: ig, display: compact(ig) + ' verified', color: '#2563EB' }, { label: 'YouTube Shorts', value: verified - ig, display: compact(verified - ig) + ' verified', color: '#60A5FA' }]} />
          <div className="font-semibold mt-6 mb-3">View quality</div>
          <StackBar parts={[{ label: 'Verified', value: verified, color: '#2563EB' }, { label: 'Pending', value: pendingV, color: '#60A5FA' }, { label: 'Suspicious', value: suspicious, color: '#F59E0B' }, { label: 'Rejected', value: rejected, color: '#EF4444' }]} />
        </div>
      </div>
      <div className="card overflow-x-auto">
        <div className="px-5 pt-5 font-semibold">Top clips and earnings per clip</div>
        <table className="w-full text-sm mt-3 min-w-[640px]"><thead><tr className="text-left text-muted border-b border-line"><th className="px-5 py-3">Clip</th><th className="px-5 py-3">Platform</th><th className="px-5 py-3 text-right">Total views</th><th className="px-5 py-3 text-right">Verified</th><th className="px-5 py-3 text-right">CPM</th><th className="px-5 py-3 text-right">Paid to clipper</th></tr></thead>
          <tbody>{subs.sort((a, b) => b.views.total - a.views.total).map((x) => { const c = campaignById(s, x.campaignId); const cl = clipperOf(s, x.clipperId); return <tr key={x.id} className="border-b border-line/60 last:border-0"><td className="px-5 py-3"><div className="flex items-center gap-3"><img src={x.thumb} alt="" className="w-14 h-9 rounded object-cover" /><div className="min-w-0"><div className="font-medium truncate max-w-[220px]">{x.fileName}</div><div className="text-xs text-muted flex items-center gap-1"><Avatar src={cl.avatar} size={14} />{cl.name}</div></div></div></td><td className="px-5 py-3"><span className="inline-flex items-center gap-1.5"><PlatformIcon p={x.platform} />{x.platform}</span></td><td className="px-5 py-3 text-right">{num(x.views.total)}</td><td className="px-5 py-3 text-right">{num(x.views.verified)}{x.views.pending ? <span className="block text-xs text-amber-300">{num(x.views.pending)} pending</span> : null}</td><td className="px-5 py-3 text-right">{inr(c.cpm)}</td><td className="px-5 py-3 text-right font-semibold whitespace-nowrap">{inr(x.earned || x.pendingEarn)}{x.pendingEarn ? <span className="block text-xs text-amber-300">pending</span> : null}</td></tr>; })}</tbody></table>
        {!subs.length && <p className="p-6 text-center text-muted">No published clips with views yet.</p>}
      </div>
      <SimNote>All analytics are simulated. Instagram and YouTube account analytics are planned integrations. Screenshots and manually entered counts are never treated as verified views.</SimNote>
    </div>
  );
}
