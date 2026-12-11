import { Crown, Clock, Eye, Lock, Sparkles, ArrowRight, CheckCircle2 } from 'lucide-react';
import { CREATORS } from '../data/seed';
import { inr, compact, daysLeft, pct } from '../lib/format';
import { remainingBudget } from '../lib/economics';
import { Avatar, Badge, Button, Platforms, Progress, cx } from './ui';

export const creatorOf = (c) => CREATORS[c.creatorId] || CREATORS.cr_me;

export function CampaignCard({ c, elig, joined, onOpen, onJoin }) {
  const cr = creatorOf(c);
  const rem = remainingBudget(c);
  const used = pct(c.budget - rem, c.budget);
  return (
    <article className="card overflow-hidden group hover:border-accent/60 hover:-translate-y-0.5 transition duration-200 flex flex-col animate-rise">
      <button onClick={onOpen} className="relative aspect-[16/8] overflow-hidden text-left">
        <img src={c.thumb} alt="" className="w-full h-full object-cover group-hover:scale-[1.03] transition duration-500" />
        <div className="absolute inset-0 bg-gradient-to-t from-panel via-panel/10 to-transparent" />
        <div className="absolute top-3 left-3 flex gap-1.5 flex-wrap">
          <Badge tone="slate" className="!bg-bg/85 backdrop-blur">{c.category}</Badge>
          {c.premiumOnly && <Badge tone="amber" icon={Crown} className="!bg-bg/85 backdrop-blur">Premium</Badge>}
          {elig?.recommended && !joined && <Badge tone="blue" icon={Sparkles} className="!bg-bg/85 backdrop-blur">For you</Badge>}
        </div>
        <div className="absolute top-3 right-3 rounded-xl bg-bg/85 backdrop-blur px-2.5 py-1.5 text-right border border-line">
          <div className="text-[11px] text-muted leading-none">CPM</div>
          <div className="font-display font-extrabold text-lg leading-tight text-white">{inr(c.cpm)}</div>
        </div>
      </button>
      <div className="p-4 flex flex-col gap-3 flex-1">
        <div className="flex items-center gap-2.5 -mt-9 relative">
          <Avatar src={cr.avatar} size={40} className="ring-4 ring-panel" />
          <div className="min-w-0 pt-5"><div className="text-sm font-semibold truncate">{cr.display}</div><div className="text-xs text-muted truncate">@{cr.handle}</div></div>
        </div>
        <button onClick={onOpen} className="text-left font-display font-bold text-[17px] leading-snug hover:text-sky">{c.title}</button>
        <div>
          <div className="flex justify-between text-xs mb-1.5"><span className="text-muted">{inr(rem)} left of {inr(c.budget)}</span><span className="text-muted">{Math.round(used)}% used</span></div>
          <Progress value={used} />
        </div>
        <div className="grid grid-cols-3 gap-2 text-xs">
          <div className="rounded-lg bg-bg/60 px-2 py-2"><div className="text-muted">Views</div><div className="font-semibold text-sm flex items-center gap-1"><Eye size={12} />{compact(c.views)}</div></div>
          <div className="rounded-lg bg-bg/60 px-2 py-2"><div className="text-muted">Max / clipper</div><div className="font-semibold text-sm">{inr(c.maxPerClipper)}</div></div>
          <div className="rounded-lg bg-bg/60 px-2 py-2"><div className="text-muted">Ends in</div><div className="font-semibold text-sm flex items-center gap-1"><Clock size={12} />{daysLeft(c.deadline)}d</div></div>
        </div>
        <div className="flex items-center justify-between text-xs text-muted"><Platforms list={c.platforms} /><span>{c.language} · {c.country}</span></div>
        <div className="mt-auto pt-1">
          {joined ? <Button variant="success" className="w-full" icon={CheckCircle2} onClick={onOpen}>Joined · Open workspace</Button>
            : elig && !elig.eligible ? <Button variant="secondary" className="w-full" icon={Lock} onClick={onOpen} title={elig.reasons.join(', ')}>{elig.reasons[0]}</Button>
              : <Button className="w-full" iconRight={ArrowRight} onClick={onJoin}>Join Campaign</Button>}
        </div>
      </div>
    </article>
  );
}

export const STATUS_TONE = { active: 'green', paused: 'amber', ended: 'slate', draft: 'violet' };
export const CampaignStatus = ({ status }) => <Badge tone={STATUS_TONE[status]} className="capitalize">{status === 'active' ? 'Live' : status}</Badge>;

export function MiniCampaignRow({ c, right, onClick }) {
  return (
    <button onClick={onClick} className={cx('w-full flex items-center gap-3 p-3 rounded-xl hover:bg-white/5 text-left')}>
      <img src={c.thumb} alt="" className="w-16 h-10 rounded-lg object-cover shrink-0" />
      <div className="min-w-0 flex-1"><div className="font-semibold text-sm truncate">{c.title}</div><div className="text-xs text-muted">{inr(c.cpm)} CPM · {compact(c.views)} views</div></div>
      {right}
    </button>
  );
}
