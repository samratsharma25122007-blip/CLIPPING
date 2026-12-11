import { useState } from 'react';
import { ArrowLeft, Download, Check, Clock, Eye, Users, Pause, Play, Square, Pencil, Upload, Folder, Link2, Lock, Ban, Type, Hash, Film, Image as ImageIcon, FileText, Loader2, IndianRupee, Inbox } from 'lucide-react';
import { useStore, campaignById, eligibility } from '../../store/store';
import { creatorOf, CampaignStatus } from '../../components/CampaignCard';
import { Avatar, Badge, Button, Empty, Modal, Platforms, Progress, SimNote, Segmented, cx } from '../../components/ui';
import { UploadClipModal, StageBadge } from '../../components/Clips';
import { JoinModal } from '../clipper/Marketplace';
import { inr, compact, daysLeft, fmtDate, pct, num } from '../../lib/format';
import { remainingBudget, closureSettlement } from '../../lib/economics';
import { PLATFORM } from '../../config/platform';

const Row = ({ k, v }) => v ? <div className="flex gap-4 py-2 border-b border-line/60 last:border-0 text-sm"><span className="w-40 shrink-0 text-muted">{k}</span><span className="min-w-0 break-words">{v}</span></div> : null;

export function SpecSheet({ c }) {
  const sp = c.specs;
  const block = (t, I, rows) => <div className="card p-5"><div className="flex items-center gap-2 font-semibold mb-2"><I size={16} className="text-sky" />{t}</div>{rows}</div>;
  return (
    <div className="grid md:grid-cols-2 gap-4">
      {block('Video specifications', Film, <><Row k="Duration" v={sp.duration} /><Row k="Aspect ratio" v={sp.aspect} /><Row k="Resolution" v={sp.resolution} /><Row k="Editing style" v={sp.style} /></>)}
      {block('Subtitles', Type, sp.subtitles?.on ? <><Row k="Required" v="Yes" /><Row k="Font" v={sp.subtitles.font} /><Row k="Colour" v={<span className="inline-flex items-center gap-2"><span className="w-4 h-4 rounded border border-line" style={{ background: sp.subtitles.color }} />{sp.subtitles.color}</span>} /><Row k="Position" v={sp.subtitles.position} /><Row k="Animation" v={sp.subtitles.animation} /></> : <p className="text-sm text-muted">Subtitles are optional.</p>)}
      {block('Branding', Hash, <><Row k="Required logo" v={sp.branding.logo || '—'} /><Row k="Watermark" v={sp.branding.watermark} /><Row k="Required text" v={sp.branding.text} /><Row k="Hashtags" v={sp.branding.hashtags} /><Row k="Account tags" v={sp.branding.tags} /></>)}
      {block('Restrictions', Ban, <><Row k="Prohibited words" v={sp.restrictions.words || '—'} /><Row k="Prohibited topics" v={sp.restrictions.topics} /><Row k="Restricted styles" v={sp.restrictions.styles} /><Row k="Do not alter" v={sp.restrictions.noAlter} /></>)}
      {block('References', Link2, <div className="space-y-2 text-sm">{sp.references.links.map((l) => <a key={l} href={l} target="_blank" rel="noreferrer" className="block text-sky hover:underline truncate">{l}</a>)}{sp.references.files.map((f) => <div key={f.name} className="flex items-center gap-2"><ImageIcon size={14} className="text-muted" />{f.name}</div>)}{!sp.references.links.length && !sp.references.files.length && <p className="text-muted">No references added.</p>}</div>)}
      {block('Additional instructions', FileText, <p className="text-sm whitespace-pre-wrap text-slate-200">{sp.instructions || 'None.'}</p>)}
    </div>
  );
}

function Footage({ c, canDownload }) {
  const { s, do: act, toast } = useStore();
  const [busy, setBusy] = useState(null);
  const folders = [...new Set(c.footage.map((f) => f.folder))];
  const dl = (f) => { setBusy(f.id); setTimeout(() => { setBusy(null); act('download', { footageId: f.id }); toast(`Downloaded ${f.name} (simulated)`); }, 1100); };
  return (
    <div className="space-y-5">
      {folders.map((fo) => (
        <div key={fo}>
          <div className="flex items-center gap-2 text-sm font-semibold mb-3"><Folder size={16} className="text-sky" />{fo}</div>
          <div className="grid sm:grid-cols-2 gap-3">
            {c.footage.filter((f) => f.folder === fo).map((f) => {
              const got = s.clipperProfile.downloads[f.id];
              return (
                <div key={f.id} className="card p-3 flex gap-3 items-center">
                  <img src={f.thumb} alt="" className="w-24 h-14 rounded-lg object-cover shrink-0" />
                  <div className="min-w-0 flex-1"><div className="text-sm font-medium truncate">{f.name}</div><div className="text-xs text-muted truncate">{f.size}{f.desc ? ' · ' + f.desc : ''}</div></div>
                  {canDownload ? <Button size="sm" variant={got ? 'success' : 'secondary'} icon={busy === f.id ? Loader2 : got ? Check : Download} disabled={busy === f.id} onClick={() => dl(f)} className={busy === f.id ? '[&>svg]:animate-spin' : ''}>{got ? 'Saved' : 'Download'}</Button> : <Lock size={16} className="text-muted shrink-0" />}
                </div>
              );
            })}
          </div>
        </div>
      ))}
      {canDownload && <SimNote>Downloads are simulated in this demo. In production, footage is served from cloud storage with signed links.</SimNote>}
    </div>
  );
}

function EndModal({ c, onClose }) {
  const { do: act, toast } = useStore();
  const st = closureSettlement(c);
  return (
    <Modal open onClose={onClose} title="End campaign" footer={<><Button variant="ghost" onClick={onClose}>Keep running</Button><Button variant="danger" icon={Square} onClick={() => { act('endCampaign', { id: c.id }); toast(`Campaign ended. ${inr(st.refund)} refunded to your wallet.`); onClose(); }}>End and refund</Button></>}>
      <p className="text-sm text-muted">Clippers can no longer join or submit. Unused budget is refunded with the fee charged on it.</p>
      <div className="mt-4 rounded-xl bg-bg/60 border border-line divide-y divide-line text-sm">
        {[['Campaign budget', inr(c.budget)], ['Paid to clippers (verified)', inr(c.spent)], ['Reserved for pending earnings', inr(st.reserved)], ['Unused budget refunded', inr(st.unused)], [`Fee refunded (${PLATFORM.campaignFeeRate * 100}% of unused)`, inr(st.feeRefund)]].map(([k, v]) => <div key={k} className="flex justify-between px-4 py-2.5"><span className="text-muted">{k}</span><span>{v}</span></div>)}
        <div className="flex justify-between px-4 py-3 font-bold"><span>Refund to wallet</span><span className="text-emerald-300">{inr(st.refund)}</span></div>
      </div>
    </Modal>
  );
}

export default function CampaignDetail() {
  const { s, go, do: act, toast } = useStore();
  const c = campaignById(s, s.route.id);
  const role = s.session.role;
  const [tab, setTab] = useState(s.route.tab || (role === 'creator' ? 'overview' : 'footage'));
  const [join, setJoin] = useState(false);
  const [upload, setUpload] = useState(false);
  const [end, setEnd] = useState(false);
  if (!c) return <Empty title="Campaign not found" action={<Button onClick={() => go(role === 'creator' ? 'campaigns' : 'marketplace')}>Back</Button>} />;
  const cr = creatorOf(c);
  const mine = role === 'creator' && c.creatorId === s.me.creator;
  const joined = s.clipperProfile.joined.includes(c.id);
  const el = eligibility(c, s.clipperProfile);
  const rem = remainingBudget(c);
  const subs = s.submissions.filter((x) => x.campaignId === c.id);
  const mySubs = subs.filter((x) => x.clipperId === s.me.clipper);
  const earned = mySubs.reduce((t, x) => t + x.earned + x.pendingEarn, 0);
  const downloaded = c.footage.filter((f) => s.clipperProfile.downloads[f.id]).length;

  const tabs = role === 'clipper'
    ? [['footage', 'Source footage'], ['guidelines', 'Editing guidelines'], ['rules', 'Rules'], ['clips', `My clips (${mySubs.length})`]]
    : [['overview', 'Overview'], ['guidelines', 'Editing specs'], ['footage', 'Footage'], ['prefs', 'Clipper preferences']];

  return (
    <div className="space-y-6">
      <button onClick={() => go(role === 'creator' ? 'campaigns' : 'marketplace')} className="text-sm text-muted hover:text-white inline-flex items-center gap-1.5"><ArrowLeft size={15} />{role === 'creator' ? 'My campaigns' : 'Marketplace'}</button>
      <div className="card overflow-hidden">
        <div className="relative h-40 sm:h-52"><img src={c.thumb} alt="" className="w-full h-full object-cover" /><div className="absolute inset-0 bg-gradient-to-t from-panel to-transparent" /></div>
        <div className="px-5 sm:px-7 pb-6 -mt-14 relative">
          <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-end gap-4">
            <Avatar src={cr.avatar} size={76} className="ring-4 ring-panel" />
            <div className="flex-1 min-w-0 pb-1">
              <div className="flex flex-wrap gap-2 mb-1.5"><CampaignStatus status={c.status} /><Badge>{c.category}</Badge>{c.premiumOnly && <Badge tone="amber">Premium only</Badge>}</div>
              <h1 className="text-2xl sm:text-3xl font-bold">{c.title}</h1>
              <div className="text-sm text-muted mt-0.5">{cr.display} · @{cr.handle} · {cr.type}</div>
            </div>
            <div className="flex flex-wrap gap-2">
              {role === 'clipper' && !joined && c.status === 'active' && <Button disabled={!el.eligible} icon={el.eligible ? undefined : Lock} onClick={() => setJoin(true)}>{el.eligible ? 'Join Campaign' : el.reasons[0]}</Button>}
              {role === 'clipper' && joined && c.status === 'active' && <Button icon={Upload} onClick={() => setUpload(true)}>Upload clip</Button>}
              {mine && c.status === 'draft' && <Button icon={Pencil} onClick={() => go('create', { id: c.id })}>Continue editing</Button>}
              {mine && c.status === 'active' && <Button variant="secondary" icon={Pause} onClick={() => { act('setStatus', { id: c.id, status: 'paused' }); toast('Campaign paused. Clippers can\'t join or submit until you resume.', 'info'); }}>Pause</Button>}
              {mine && c.status === 'paused' && <Button icon={Play} onClick={() => { act('setStatus', { id: c.id, status: 'active' }); toast('Campaign resumed.'); }}>Resume</Button>}
              {mine && ['active', 'paused'].includes(c.status) && <Button variant="danger" icon={Square} onClick={() => setEnd(true)}>End</Button>}
              {mine && <Button variant="secondary" icon={Inbox} onClick={() => go('review', { campaign: c.id })}>Clips ({subs.length})</Button>}
            </div>
          </div>
          <p className="text-slate-300 mt-4 max-w-3xl">{c.description}</p>
          <div className="mt-5 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {[['CPM', inr(c.cpm)], ['Total budget', inr(c.budget)], ['Remaining', inr(rem)], ['Max per clipper', inr(c.maxPerClipper)], ['Views generated', compact(c.views)], ['Deadline', c.status === 'draft' ? `${c.durationDays} days` : c.status === 'ended' ? 'Ended' : `${daysLeft(c.deadline)} days left`]].map(([k, v]) => <div key={k} className="rounded-xl bg-bg/60 border border-line px-3 py-2.5"><div className="text-xs text-muted">{k}</div><div className="font-display font-bold mt-0.5 whitespace-nowrap">{v}</div></div>)}
          </div>
          <div className="mt-4"><div className="flex justify-between text-xs text-muted mb-1.5"><span>{inr(c.spent)} paid · {inr(c.pending)} pending verification</span><span>{Math.round(pct(c.budget - rem, c.budget))}% of budget used</span></div><Progress value={pct(c.budget - rem, c.budget)} /></div>
          <div className="mt-3 flex flex-wrap gap-4 text-sm text-muted"><span className="inline-flex items-center gap-1.5"><Platforms list={c.platforms} />{c.platforms.join(' · ')}</span><span>{c.language} · {c.country}</span><span className="inline-flex items-center gap-1.5"><Users size={14} />{c.participants.length} clippers</span>{c.status !== 'draft' && <span className="inline-flex items-center gap-1.5"><Clock size={14} />Ends {fmtDate(c.deadline)}</span>}</div>
        </div>
      </div>

      {role === 'clipper' && joined && (
        <div className="card p-4 flex flex-wrap gap-x-8 gap-y-3 items-center text-sm">
          <span className="font-semibold">Your progress</span>
          <span className="text-muted">Footage downloaded <b className="text-white">{downloaded}/{c.footage.length}</b></span>
          <span className="text-muted">Clips submitted <b className="text-white">{mySubs.length}</b></span>
          <span className="text-muted flex-1 min-w-[200px]">Earned <b className="text-white">{inr(earned)}</b> of {inr(c.maxPerClipper * (s.clipperProfile.tier === 'premium' ? 1.5 : 1))} cap<Progress value={pct(earned, c.maxPerClipper)} className="mt-1.5" /></span>
        </div>
      )}

      <div className="overflow-x-auto"><Segmented options={tabs} value={tab} onChange={setTab} /></div>

      {tab === 'footage' && <Footage c={c} canDownload={(role === 'clipper' && joined) || mine} />}
      {tab === 'guidelines' && (role === 'creator' || joined ? <SpecSheet c={c} /> : <Empty icon={Lock} title="Join to unlock the full brief" sub="Editing instructions, references and branding rules open up as soon as you join." action={el.eligible && <Button onClick={() => setJoin(true)}>Join Campaign</Button>} />)}
      {tab === 'rules' && (
        <div className="card p-5 text-sm space-y-3 max-w-3xl">
          {['Only original edits of the provided footage. Re-uploads of other clippers\' clips are rejected.', 'Post only from your own connected Instagram or YouTube account.', 'Keep each approved post live for at least 30 days.', 'Bought, botted or incentivised views are excluded and can lead to removal.', 'Views count only once verified through tracking. Screenshots are never accepted as proof.', `Earnings stop at ${inr(c.maxPerClipper)} per clipper or when the campaign budget runs out, whichever comes first.`, c.specs.restrictions.words && `Do not use: ${c.specs.restrictions.words}.`].filter(Boolean).map((r, i) => <div key={i} className="flex gap-3"><Check size={16} className="text-sky shrink-0 mt-0.5" />{r}</div>)}
        </div>
      )}
      {tab === 'clips' && (mySubs.length ? (
        <div className="space-y-3">{mySubs.map((x) => <button key={x.id} onClick={() => go('submissions', { id: x.id })} className="card p-3 w-full flex items-center gap-3 text-left hover:border-accent/60"><img src={x.thumb} alt="" className="w-20 h-12 rounded-lg object-cover" /><div className="flex-1 min-w-0"><div className="font-medium truncate">{x.fileName}</div><div className="text-xs text-muted">{fmtDate(x.createdAt)}</div></div><StageBadge x={x} /></button>)}</div>
      ) : <Empty icon={Upload} title="No clips submitted yet" sub="Download the footage, edit it in your favourite app, then upload the finished clip here." action={joined && c.status === 'active' && <Button icon={Upload} onClick={() => setUpload(true)}>Upload clip</Button>} />)}
      {tab === 'overview' && (
        <div className="grid lg:grid-cols-3 gap-4">
          <div className="card p-5"><div className="font-semibold mb-3">Funding</div>
            {[['Campaign budget (payout pool)', inr(c.budget)], [`Platform fee (${PLATFORM.campaignFeeRate * 100}%)`, inr(c.fee)], ['Paid to clippers', inr(c.spent)], ['Pending verification', inr(c.pending)], ['Remaining', inr(rem)], c.refunded ? ['Refunded at closure', inr(c.refunded)] : null].filter(Boolean).map(([k, v]) => <div key={k} className="flex justify-between py-2 border-b border-line/60 last:border-0 text-sm"><span className="text-muted">{k}</span><span className="font-medium">{v}</span></div>)}
            {c.paymentRef && <div className="text-xs text-muted mt-3">Payment ref {c.paymentRef} (simulated)</div>}
          </div>
          <div className="card p-5"><div className="font-semibold mb-3">Clips</div>
            {[['Submitted', subs.length], ['Awaiting review', subs.filter((x) => x.review === 'pending' && x.verification.status !== 'needs_revision').length], ['Approved', subs.filter((x) => x.review === 'approved').length], ['Published', subs.filter((x) => ['published', 'verification_pending', 'verified'].includes(x.publish)).length], ['Rejected', subs.filter((x) => x.review === 'rejected').length]].map(([k, v]) => <div key={k} className="flex justify-between py-2 border-b border-line/60 last:border-0 text-sm"><span className="text-muted">{k}</span><span className="font-medium">{v}</span></div>)}
          </div>
          <div className="card p-5"><div className="font-semibold mb-3">Economics</div>
            {[['Effective cost per 1K views', inr(c.views ? (c.spent + c.pending) / (c.views / 1000) : c.cpm)], ['Max eligible views', compact((c.budget / c.cpm) * 1000)], ['Objective', c.objective], ['Duration', `${c.durationDays} days`]].map(([k, v]) => <div key={k} className="flex justify-between gap-3 py-2 border-b border-line/60 last:border-0 text-sm"><span className="text-muted">{k}</span><span className="font-medium text-right">{v}</span></div>)}
          </div>
        </div>
      )}
      {tab === 'prefs' && (
        <div className="card p-5 max-w-2xl"><p className="text-sm text-muted mb-3">Every clipper who matches these preferences can join instantly. You don't approve participants individually.</p>
          <Row k="Platforms" v={c.prefs.platforms.join(', ')} /><Row k="Page types" v={c.prefs.niches.join(', ') || 'Any'} /><Row k="Country" v={c.prefs.country} /><Row k="Language" v={c.prefs.language} /><Row k="Min. account size" v={num(c.prefs.minFollowers) + ' followers'} /><Row k="Min. average views" v={c.prefs.minAvgViews ? num(c.prefs.minAvgViews) : 'Any'} /><Row k="Engagement" v={c.prefs.engagement} /><Row k="Reputation tier" v={c.prefs.minTier[0].toUpperCase() + c.prefs.minTier.slice(1) + ' and above'} />
        </div>
      )}
      {join && <JoinModal c={c} onClose={() => { setJoin(false); setTab('footage'); }} />}
      <UploadClipModal open={upload} onClose={() => setUpload(false)} campaignId={c.id} />
      {end && <EndModal c={c} onClose={() => setEnd(false)} />}
    </div>
  );
}
