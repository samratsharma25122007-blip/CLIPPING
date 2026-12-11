import { useEffect, useState } from 'react';
import { Check, X, RotateCcw, MessageSquare, Plus, Inbox, Users, CheckSquare, Square, Trash2 } from 'lucide-react';
import { useStore, subsForCreator, campaignById, myCampaigns } from '../../store/store';
import { VerificationReport, VerifyBadge, StageBadge } from '../../components/Clips';
import { TierBadge } from '../clipper/Leaderboard';
import { clipperOf } from './Overview';
import { Avatar, Button, Empty, PageHead, Segmented, cx } from '../../components/ui';
import { fmtDate, ago, compact } from '../../lib/format';

function specChecklist(c, v) {
  const r = Object.fromEntries(v.checks.map((x) => [x.key, x.result]));
  const sp = c.specs;
  return [
    [`Aspect ratio ${sp.aspect}, ${sp.duration}`, r.format === 'pass'],
    [`Editing style: ${sp.style}`, r.spec === 'pass'],
    sp.subtitles?.on && [`Subtitles: ${sp.subtitles.font}, ${sp.subtitles.position}`, r.subtitles === 'pass'],
    sp.branding.logo && [`Logo: ${sp.branding.logo}`, r.logo === 'pass'],
    sp.branding.hashtags && [`Caption hashtags: ${sp.branding.hashtags}`, false],
    sp.restrictions.noAlter && [`Unaltered: ${sp.restrictions.noAlter}`, false],
    [`No prohibited language${sp.restrictions.words ? ` (${sp.restrictions.words})` : ''}`, r.language === 'pass'],
  ].filter(Boolean);
}

function Detail({ x }) {
  const { s, do: act, toast } = useStore();
  const c = campaignById(s, x.campaignId);
  const cl = clipperOf(s, x.clipperId);
  const [checks, setChecks] = useState([]);
  const [comments, setComments] = useState([]);
  const [t, setT] = useState('00:14');
  const [txt, setTxt] = useState('');
  useEffect(() => { setChecks(specChecklist(c, x.verification)); setComments([]); setTxt(''); }, [x.id]); // eslint-disable-line
  const add = () => { if (!txt.trim()) return; setComments([...comments, { t: /^\d{1,2}:\d{2}$/.test(t) ? t.padStart(5, '0') : '', text: txt.trim() }]); setTxt(''); };
  const decide = (decision) => {
    if (decision !== 'approved' && !comments.length && !txt.trim()) return toast('Add at least one comment so the clipper knows what to change.', 'warn');
    const all = txt.trim() ? [...comments, { t, text: txt.trim() }] : comments;
    act('review', { id: x.id, decision, comments: all });
    window.scrollTo({ top: 0, behavior: 'smooth' });
    toast({ approved: 'Clip approved. The clipper can now publish it.', rejected: 'Clip rejected.', revision: 'Revision requested.' }[decision], decision === 'approved' ? 'ok' : 'info');
  };
  const open = x.review === 'pending';
  return (
    <div className="card p-5 space-y-5 animate-rise">
      <div className="grid md:grid-cols-[minmax(0,240px)_1fr] gap-5">
        <div className="aspect-[9/14] rounded-xl overflow-hidden bg-black">{x.preview ? <video src={x.preview} poster={x.thumb} controls className="w-full h-full object-contain" /> : <img src={x.thumb} alt="" className="w-full h-full object-cover" />}</div>
        <div className="space-y-4 min-w-0">
          <div><div className="font-display text-xl font-bold break-words">{x.fileName}</div><div className="text-sm text-muted">{c.title} · submitted {fmtDate(x.createdAt)} · {x.duration}</div></div>
          <div className="flex items-center gap-3 rounded-xl bg-bg/60 border border-line p-3"><Avatar src={cl.avatar} size={44} /><div className="flex-1 min-w-0"><div className="font-semibold">{cl.name}</div><div className="text-xs text-muted">@{cl.handle} · {compact(cl.followers)} followers</div></div><TierBadge tier={cl.tier} /></div>
          {x.notes && <p className="text-sm"><span className="text-muted">Clipper notes: </span>{x.notes}</p>}
          <div className="flex flex-wrap gap-2 items-center"><VerifyBadge status={x.verification.status} /><StageBadge x={x} /></div>
        </div>
      </div>
      <div className="grid lg:grid-cols-2 gap-5">
        <div><div className="font-semibold mb-2 text-sm">Automated verification report <span className="text-muted font-normal">(simulated)</span></div><VerificationReport v={x.verification} compact={false} /></div>
        <div>
          <div className="font-semibold mb-2 text-sm">Editing specification checklist</div>
          <div className="space-y-1.5">{checks.map(([l, ok], i) => <button key={l} disabled={!open} onClick={() => setChecks(checks.map((c2, j) => (j === i ? [c2[0], !c2[1]] : c2)))} className="w-full flex gap-2.5 items-start text-left text-sm rounded-lg px-2 py-1.5 hover:bg-white/5">{ok ? <CheckSquare size={17} className="text-sky shrink-0" /> : <Square size={17} className="text-muted shrink-0" />}<span className={ok ? '' : 'text-muted'}>{l}</span></button>)}</div>
          <div className="font-semibold mt-5 mb-2 text-sm flex items-center gap-2"><MessageSquare size={15} className="text-sky" />Comments with timestamps</div>
          {[...x.comments, ...comments].map((cm, i) => <div key={i} className="flex gap-3 text-sm py-1.5 items-start"><span className="font-mono text-sky shrink-0">{cm.t || '—'}</span><span className="flex-1">{cm.text}</span>{i >= x.comments.length && <button onClick={() => setComments(comments.filter((_, j) => j !== i - x.comments.length))} className="text-muted hover:text-red-300" aria-label="Remove comment"><Trash2 size={14} /></button>}</div>)}
          {open && <div className="flex gap-2 mt-2"><input className="field !w-20 font-mono text-center" value={t} onChange={(e) => setT(e.target.value)} aria-label="Timestamp" /><input className="field" placeholder="e.g. Please increase subtitle size" value={txt} onChange={(e) => setTxt(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && add()} /><Button variant="secondary" icon={Plus} onClick={add} aria-label="Add comment" /></div>}
        </div>
      </div>
      {open ? <div className="flex flex-wrap gap-2 pt-4 border-t border-line"><Button variant="success" icon={Check} onClick={() => decide('approved')}>Approve</Button><Button variant="secondary" icon={RotateCcw} onClick={() => decide('revision')}>Request revision</Button><Button variant="danger" icon={X} onClick={() => decide('rejected')}>Reject</Button><span className="text-xs text-muted self-center ml-auto">Only approved clips can be published.</span></div>
        : <div className="pt-4 border-t border-line text-sm text-muted">Decision recorded {x.reviewedAt ? ago(x.reviewedAt) : ''}. {x.review === 'approved' && 'The clipper has been notified to publish.'}</div>}
    </div>
  );
}

export default function Review() {
  const { s, go } = useStore();
  const [f, setF] = useState('pending');
  const [camp, setCamp] = useState(s.route.campaign || 'all');
  const all = subsForCreator(s).filter((x) => !(x.verification.status === 'needs_revision' && x.review === 'pending'));
  const flt = { pending: (x) => x.review === 'pending', approved: (x) => x.review === 'approved', other: (x) => ['rejected', 'revision'].includes(x.review), all: () => true }[f];
  const list = all.filter(flt).filter((x) => camp === 'all' || x.campaignId === camp);
  const [sel, setSel] = useState(s.route.id || null);
  const cur = list.find((x) => x.id === sel) || list[0];
  return (
    <div>
      <PageHead title="Submitted clips" sub="Review clips that passed automated checks. Approve, reject or ask for changes." />
      <div className="flex flex-wrap gap-3 mb-5">
        <Segmented options={[['pending', `Pending (${all.filter((x) => x.review === 'pending').length})`], ['approved', 'Approved'], ['other', 'Rejected / revision'], ['all', 'All']]} value={f} onChange={setF} />
        <select className="field !w-auto h-10" value={camp} onChange={(e) => setCamp(e.target.value)} aria-label="Campaign"><option value="all">All campaigns</option>{myCampaigns(s).filter((c) => c.status !== 'draft').map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}</select>
      </div>
      {list.length ? (
        <div className="grid lg:grid-cols-[320px_1fr] gap-5 items-start">
          <div className="space-y-2">{list.map((x) => { const cl = clipperOf(s, x.clipperId); return (
            <button key={x.id} onClick={() => setSel(x.id)} className={cx('w-full card p-3 flex gap-3 text-left transition', cur?.id === x.id ? 'border-accent ring-1 ring-accent' : 'hover:border-slate-500')}>
              <img src={x.thumb} alt="" className="w-16 h-16 rounded-lg object-cover shrink-0" />
              <div className="min-w-0 flex-1"><div className="text-sm font-semibold truncate">{x.fileName}</div><div className="text-xs text-muted flex items-center gap-1.5 mt-0.5"><Avatar src={cl.avatar} size={16} />{cl.name}</div><div className="mt-1.5"><VerifyBadge status={x.verification.status} /></div></div>
            </button>); })}</div>
          {cur && <Detail x={cur} />}
        </div>
      ) : <Empty icon={Inbox} title="No clips in this view" sub="When clippers submit clips that pass automated checks, they show up here." action={f !== 'all' && <Button variant="secondary" onClick={() => setF('all')}>Show all clips</Button>} />}
    </div>
  );
}
