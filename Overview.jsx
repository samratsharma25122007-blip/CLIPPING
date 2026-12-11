import { PlusCircle, IndianRupee, Eye, Film, FolderOpen, Inbox, Wallet, ArrowRight, ChevronRight } from 'lucide-react';
import { useStore, myCampaigns, subsForCreator, campaignById } from '../../store/store';
import { CampaignStatus } from '../../components/CampaignCard';
import { StageBadge, VerifyBadge } from '../../components/Clips';
import { CLIPPERS } from '../../data/seed';
import { Avatar, Button, PageHead, Progress, Stat, Empty } from '../../components/ui';
import { inr, compact, ago, pct } from '../../lib/format';
import { remainingBudget } from '../../lib/economics';

export const verifiedViewsOf = (c) => (c.spent / c.cpm) * 1000;
export const publishedCount = (s, c) => (c.clipsBase || 0) + s.submissions.filter((x) => x.campaignId === c.id && ['published', 'verification_pending', 'verified'].includes(x.publish)).length;
export const clipperOf = (s, id) => (id === s.me.clipper ? s.clipperProfile : CLIPPERS[id]);

export default function Overview() {
  const { s, go } = useStore();
  const camps = myCampaigns(s).filter((c) => c.status !== 'draft');
  const drafts = myCampaigns(s).filter((c) => c.status === 'draft');
  const subs = subsForCreator(s);
  const pending = subs.filter((x) => x.review === 'pending' && x.verification.status !== 'needs_revision');
  const live = camps.filter((c) => ['active', 'paused'].includes(c.status));
  const activity = s.notifications.filter((n) => n.role === 'creator').slice(0, 5);
  return (
    <div className="space-y-6">
      <PageHead title="Welcome back, GamerX" sub="Your campaigns, clips waiting for you and how your budget is working." actions={<Button icon={PlusCircle} onClick={() => go('create')}>Create campaign</Button>} />
      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3">
        <Stat label="Total spending" value={inr(camps.reduce((t, c) => t + c.spent, 0))} icon={IndianRupee} />
        <Stat label="Verified views" value={compact(camps.reduce((t, c) => t + verifiedViewsOf(c), 0))} icon={Eye} />
        <Stat label="Clips published" value={camps.reduce((t, c) => t + publishedCount(s, c), 0)} icon={Film} />
        <Stat label="Active campaigns" value={camps.filter((c) => c.status === 'active').length} icon={FolderOpen} tone="green" />
        <Stat label="Pending approvals" value={pending.length} icon={Inbox} tone="amber" />
        <Stat label="Remaining budget" value={inr(live.reduce((t, c) => t + remainingBudget(c), 0))} icon={Wallet} />
      </div>
      <div className="grid lg:grid-cols-[1.3fr_1fr] gap-5">
        <div className="card p-5 min-w-0">
          <div className="flex items-center justify-between mb-3"><div className="font-semibold">Clips waiting for your review</div><Button size="sm" variant="ghost" iconRight={ArrowRight} onClick={() => go('review')}>Review all</Button></div>
          {pending.length ? pending.slice(0, 4).map((x) => { const cl = clipperOf(s, x.clipperId); return (
            <button key={x.id} onClick={() => go('review', { id: x.id })} className="w-full flex items-center gap-3 p-2.5 rounded-xl hover:bg-white/5 text-left">
              <img src={x.thumb} alt="" className="w-20 h-12 rounded-lg object-cover" />
              <div className="flex-1 min-w-0"><div className="font-medium text-sm truncate">{x.fileName}</div><div className="text-xs text-muted flex items-center gap-1.5"><Avatar src={cl.avatar} size={16} />{cl.name} · {ago(x.createdAt)}</div></div>
              <span className="hidden sm:inline-flex"><VerifyBadge status={x.verification.status} /></span><ChevronRight size={16} className="text-muted" />
            </button>); }) : <Empty icon={Inbox} title="No clips waiting" sub="New submissions show up here as soon as they pass automated checks." />}
        </div>
        <div className="card p-5 min-w-0">
          <div className="font-semibold mb-3">Recent activity</div>
          <div className="space-y-1">{activity.map((n) => <button key={n.id} onClick={() => n.link && go(n.link.page, n.link.id ? { id: n.link.id } : {})} className="w-full text-left flex gap-3 p-2 rounded-lg hover:bg-white/5"><span className="w-2 h-2 rounded-full bg-sky mt-2 shrink-0" /><span className="text-sm"><span className="block">{n.text}</span><span className="text-xs text-muted">{ago(n.at)}</span></span></button>)}</div>
        </div>
      </div>
      <div className="card p-5">
        <div className="flex items-center justify-between mb-2"><div className="font-semibold">Campaign performance</div><Button size="sm" variant="ghost" iconRight={ArrowRight} onClick={() => go('campaigns')}>All campaigns</Button></div>
        <div className="divide-y divide-line/60">
          {[...drafts, ...camps].map((c) => (
            <button key={c.id} onClick={() => go(c.status === 'draft' ? 'create' : 'campaign', { id: c.id })} className="w-full py-3 grid grid-cols-[auto_1fr] md:grid-cols-[auto_1.4fr_1fr_auto] gap-4 items-center text-left hover:bg-white/[.02]">
              <img src={c.thumb} alt="" className="w-20 h-12 rounded-lg object-cover" />
              <div className="min-w-0"><div className="font-medium truncate flex items-center gap-2">{c.title}</div><div className="text-xs text-muted mt-0.5 flex items-center gap-2"><CampaignStatus status={c.status} />{inr(c.cpm)} CPM · {compact(c.views)} views</div></div>
              <div className="hidden md:block"><div className="flex justify-between text-xs text-muted mb-1"><span>{inr(c.spent + c.pending)} of {inr(c.budget)}</span><span>{Math.round(pct(c.spent + c.pending, c.budget))}%</span></div><Progress value={pct(c.spent + c.pending, c.budget)} /></div>
              <ChevronRight size={16} className="hidden md:block text-muted" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
