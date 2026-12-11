import { FolderOpen, Upload, Compass } from 'lucide-react';
import { useStore, campaignById, mySubs } from '../../store/store';
import { CampaignStatus, creatorOf } from '../../components/CampaignCard';
import { Avatar, Button, Empty, PageHead, Progress } from '../../components/ui';
import { inr, daysLeft, pct } from '../../lib/format';

export default function MyCampaigns() {
  const { s, go } = useStore();
  const list = s.clipperProfile.joined.map((id) => campaignById(s, id)).filter(Boolean);
  const subs = mySubs(s);
  return (
    <div>
      <PageHead title="My campaigns" sub="Campaigns you've joined. Open one to download footage and submit clips." actions={<Button variant="secondary" icon={Compass} onClick={() => go('marketplace')}>Find more</Button>} />
      {list.length ? <div className="grid md:grid-cols-2 gap-4">{list.map((c) => {
        const cs = subs.filter((x) => x.campaignId === c.id); const earned = cs.reduce((t, x) => t + x.earned + x.pendingEarn, 0);
        const dl = c.footage.filter((f) => s.clipperProfile.downloads[f.id]).length;
        return (
          <button key={c.id} onClick={() => go('campaign', { id: c.id })} className="card p-4 text-left hover:border-accent/60 transition flex gap-4">
            <img src={c.thumb} alt="" className="w-28 h-20 rounded-xl object-cover shrink-0" />
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2"><Avatar src={creatorOf(c).avatar} size={20} /><span className="text-xs text-muted truncate">{creatorOf(c).display}</span><CampaignStatus status={c.status} /></div>
              <div className="font-semibold mt-1 truncate">{c.title}</div>
              <div className="text-xs text-muted mt-1">{inr(c.cpm)} CPM · {cs.length} clips · {dl}/{c.footage.length} files downloaded{c.status === 'active' ? ` · ${daysLeft(c.deadline)}d left` : ''}</div>
              <div className="mt-2 flex items-center gap-3"><Progress value={pct(earned, c.maxPerClipper)} className="flex-1" /><span className="text-xs whitespace-nowrap">{inr(earned)} / {inr(c.maxPerClipper)}</span></div>
            </div>
          </button>
        );
      })}</div> : <Empty icon={FolderOpen} title="You haven't joined any campaigns" action={<Button onClick={() => go('marketplace')}>Explore campaigns</Button>} />}
    </div>
  );
}
