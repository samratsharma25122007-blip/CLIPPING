import { useState } from 'react';
import { PlusCircle, Pause, Play, Pencil, Trash2, Eye, FolderOpen } from 'lucide-react';
import { useStore, myCampaigns, subsForCreator } from '../../store/store';
import { CampaignStatus } from '../../components/CampaignCard';
import { Button, Empty, PageHead, Progress, Segmented } from '../../components/ui';
import { inr, compact, daysLeft, pct } from '../../lib/format';
import { remainingBudget } from '../../lib/economics';

export default function CreatorCampaigns() {
  const { s, go, do: act, toast } = useStore();
  const [f, setF] = useState('all');
  const all = myCampaigns(s);
  const list = all.filter((c) => f === 'all' || c.status === f);
  const subs = subsForCreator(s);
  return (
    <div>
      <PageHead title="My campaigns" sub="Pause, resume or end a campaign at any time. Drafts can be edited before launch." actions={<Button icon={PlusCircle} onClick={() => go('create')}>Create campaign</Button>} />
      <Segmented className="mb-5" options={[['all', 'All'], ['active', 'Live'], ['paused', 'Paused'], ['draft', 'Drafts'], ['ended', 'Ended']]} value={f} onChange={setF} />
      {list.length ? <div className="grid md:grid-cols-2 gap-4">{list.map((c) => {
        const pendingN = subs.filter((x) => x.campaignId === c.id && x.review === 'pending' && x.verification.status !== 'needs_revision').length;
        return (
          <div key={c.id} className="card overflow-hidden flex flex-col">
            <button onClick={() => go(c.status === 'draft' ? 'create' : 'campaign', { id: c.id })} className="flex gap-4 p-4 text-left">
              <img src={c.thumb} alt="" className="w-28 h-20 rounded-xl object-cover shrink-0" />
              <div className="flex-1 min-w-0"><div className="flex gap-2 items-center"><CampaignStatus status={c.status} />{pendingN > 0 && <span className="text-xs text-amber-300">{pendingN} to review</span>}</div><div className="font-semibold mt-1.5 truncate">{c.title || 'Untitled draft'}</div><div className="text-xs text-muted mt-1">{inr(c.cpm)} CPM · {inr(c.budget)} budget · {c.status === 'active' ? `${daysLeft(c.deadline)}d left` : c.status === 'draft' ? `${c.durationDays} days` : ''}</div></div>
            </button>
            {c.status !== 'draft' && <div className="px-4"><div className="flex justify-between text-xs text-muted mb-1"><span>{inr(remainingBudget(c))} remaining</span><span>{compact(c.views)} views</span></div><Progress value={pct(c.spent + c.pending, c.budget)} /></div>}
            <div className="flex flex-wrap gap-2 p-4 mt-auto">
              {c.status === 'draft' ? <><Button size="sm" icon={Pencil} onClick={() => go('create', { id: c.id })}>Edit draft</Button><Button size="sm" variant="ghost" icon={Trash2} onClick={() => { act('deleteDraft', { id: c.id }); toast('Draft deleted', 'info'); }}>Delete</Button></>
                : <><Button size="sm" variant="secondary" icon={Eye} onClick={() => go('campaign', { id: c.id })}>Manage</Button>
                  {c.status === 'active' && <Button size="sm" variant="ghost" icon={Pause} onClick={() => { act('setStatus', { id: c.id, status: 'paused' }); toast('Campaign paused', 'info'); }}>Pause</Button>}
                  {c.status === 'paused' && <Button size="sm" variant="ghost" icon={Play} onClick={() => { act('setStatus', { id: c.id, status: 'active' }); toast('Campaign resumed'); }}>Resume</Button>}</>}
            </div>
          </div>
        );
      })}</div> : <Empty icon={FolderOpen} title="No campaigns here" action={<Button onClick={() => go('create')}>Create campaign</Button>} />}
    </div>
  );
}
