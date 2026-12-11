import { useEffect, useRef, useState } from 'react';
import { Upload, Film, CheckCircle2, AlertTriangle, XCircle, Loader2, ShieldCheck, Sparkles, Clock, Eye, BadgeCheck, Send, Hourglass, Ban } from 'lucide-react';
import { useStore, campaignById } from '../store/store';
import { runVerification, VERIFY_LABEL } from '../lib/verification';
import { videoFrame, thumb } from '../lib/art';
import { Badge, Button, Field, Modal, SimNote, cx } from './ui';

export function VerificationReport({ v, compact }) {
  const I = { pass: CheckCircle2, warn: AlertTriangle, fail: XCircle };
  const col = { pass: 'text-emerald-300', warn: 'text-amber-300', fail: 'text-red-300' };
  return (
    <div className="space-y-2">
      {v.checks.map((c) => { const Ic = I[c.result]; return (
        <div key={c.key} className="flex gap-3 rounded-xl bg-bg/60 border border-line px-3 py-2.5">
          <Ic size={18} className={cx('shrink-0 mt-0.5', col[c.result])} />
          <div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-x-2 text-sm font-medium">{c.label}<span className="text-[11px] text-muted font-normal">via {c.tech} (simulated)</span></div>{!compact && <div className="text-xs text-muted mt-0.5">{c.detail}</div>}</div>
        </div>
      ); })}
    </div>
  );
}

export const VerifyBadge = ({ status }) => {
  const m = { passed: ['green', CheckCircle2], needs_revision: ['red', XCircle], manual_review: ['amber', AlertTriangle] }[status];
  return <Badge tone={m[0]} icon={m[1]}>{VERIFY_LABEL[status]}</Badge>;
};

/** Derived pipeline stage for a submission. */
export function stageOf(x) {
  if (x.verification.status === 'needs_revision' && x.review === 'pending') return ['Auto-check: needs revision', 'red', XCircle];
  if (x.review === 'pending') return [x.verification.status === 'manual_review' ? 'Manual review by creator' : 'Awaiting creator review', 'amber', Hourglass];
  if (x.review === 'rejected') return ['Rejected', 'red', Ban];
  if (x.review === 'revision') return ['Revision requested', 'amber', AlertTriangle];
  return {
    awaiting: ['Approved · Awaiting publication', 'blue', Send],
    published: ['Published', 'blue', Eye],
    verification_pending: ['Views: verification pending', 'violet', Clock],
    verified: ['Views verified', 'green', BadgeCheck],
    rejected: ['Post rejected', 'red', Ban],
  }[x.publish];
}
export const StageBadge = ({ x }) => { const [l, t, I] = stageOf(x); return <Badge tone={t} icon={I}>{l}</Badge>; };

const STEPS = ['Submitted', 'Auto-checked', 'Approved', 'Published', 'Views verified'];
export function Pipeline({ x }) {
  let n = 2;
  if (x.review === 'approved') n = 3;
  if (['published', 'verification_pending'].includes(x.publish)) n = 4;
  if (x.publish === 'verified') n = 5;
  const bad = x.review === 'rejected' || x.review === 'revision' || (x.verification.status === 'needs_revision' && x.review === 'pending');
  return (
    <div className="flex items-center gap-1.5">
      {STEPS.map((s, i) => (
        <div key={s} className="flex-1 min-w-0">
          <div className={cx('h-1.5 rounded-full', i < n ? 'bg-sky' : i === n && bad ? 'bg-red-400' : 'bg-line')} />
          <div className={cx('mt-1.5 text-[11px] truncate hidden sm:block', i < n ? 'text-white' : 'text-muted')}>{s}</div>
        </div>
      ))}
    </div>
  );
}

/** Upload → simulated verification → result. */
export function UploadClipModal({ open, onClose, campaignId, revisionOf }) {
  const { s, do: act, go, toast } = useStore();
  const joined = s.campaigns.filter((c) => s.clipperProfile.joined.includes(c.id) && c.status === 'active');
  const [cid, setCid] = useState(campaignId || joined[0]?.id || '');
  const [file, setFile] = useState(null);
  const [name, setName] = useState('');
  const [notes, setNotes] = useState('');
  const [outcome, setOutcome] = useState('passed');
  const [phase, setPhase] = useState('form');
  const [tick, setTick] = useState(0);
  const [result, setResult] = useState(null);
  const [err, setErr] = useState('');
  const inp = useRef();

  useEffect(() => { if (open) { setPhase('form'); setTick(0); setResult(null); setFile(null); setName(''); setNotes(revisionOf ? 'Revised version addressing creator comments.' : ''); setErr(''); setCid(campaignId || joined[0]?.id || ''); } }, [open]); // eslint-disable-line

  const pick = async (f) => {
    if (!f) return;
    setName(f.name); setFile({ name: f.name, size: f.size, preview: URL.createObjectURL(f), frame: null });
    const fr = await videoFrame(f);
    setFile((x) => x && { ...x, frame: fr?.frame || null, duration: fr?.duration });
  };
  const sample = () => { setName('gamerx_clutch_edit_final.mp4'); setFile({ name: 'sample', sample: true, frame: thumb('sample-clip-' + Date.now(), 'Gaming') }); };

  const start = () => {
    if (!cid) return setErr('Join a campaign first, then upload a clip for it.');
    if (!file) return setErr('Choose a video file or use the sample clip.');
    if (!name.trim()) return setErr('Give the clip a file name.');
    setPhase('verifying'); setTick(0);
  };
  useEffect(() => {
    if (phase !== 'verifying') return;
    if (tick >= 6) {
      const c = campaignById(s, cid);
      const v = runVerification({ ...c.specs, subtitles: c.specs.subtitles?.on, logo: c.specs.branding?.logo }, outcome);
      setResult(v);
      act('submitClip', { sub: { campaignId: cid, fileName: name.trim(), notes, verification: v, thumb: file.frame || thumb(name, c.category), preview: file.preview || null, duration: file.duration ? `0:${String(Math.round(file.duration)).padStart(2, '0')}` : '0:41', revisionOf: revisionOf || null } });
      setPhase('done');
      return;
    }
    const t = setTimeout(() => setTick(tick + 1), 550);
    return () => clearTimeout(t);
  }, [phase, tick]); // eslint-disable-line

  const c = campaignById(s, cid);
  const checks = ['Duration and resolution · FFmpeg', 'Duplicate clips · Perceptual hashing', 'Required subtitles · OCR', 'Required logo · Image recognition', 'Prohibited language · AI moderation', 'Campaign specifications · AI video analysis'];

  return (
    <Modal open={open} onClose={phase === 'verifying' ? undefined : onClose} title={phase === 'form' ? (revisionOf ? 'Upload revised clip' : 'Upload finished clip') : phase === 'verifying' ? 'Running automated checks' : 'Verification result'} wide
      footer={phase === 'form' ? <><Button variant="ghost" onClick={onClose}>Cancel</Button><Button icon={ShieldCheck} onClick={start}>Submit and verify</Button></>
        : phase === 'done' ? <><Button variant="secondary" onClick={onClose}>Close</Button><Button onClick={() => { onClose(); go('submissions'); }}>View my submissions</Button></> : null}>
      {phase === 'form' && (
        <div className="grid md:grid-cols-[1fr_1.1fr] gap-5">
          <div>
            <div onClick={() => inp.current?.click()} onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); pick(e.dataTransfer.files[0]); }}
              className="aspect-[9/12] rounded-2xl border-2 border-dashed border-line hover:border-accent bg-bg/60 grid place-items-center cursor-pointer overflow-hidden relative">
              {file?.preview ? <video src={file.preview} className="w-full h-full object-contain bg-black" controls muted playsInline />
                : file?.frame ? <img src={file.frame} alt="" className="w-full h-full object-cover" />
                  : <div className="text-center px-4"><Upload className="mx-auto text-sky" /><div className="font-semibold mt-2">Drop your edited video</div><div className="text-xs text-muted mt-1">MP4 or MOV, edited in CapCut, Premiere Pro or any editor</div></div>}
            </div>
            <input ref={inp} type="file" accept="video/*" className="hidden" onChange={(e) => pick(e.target.files[0])} />
            <div className="flex gap-2 mt-3"><Button size="sm" variant="secondary" className="flex-1" icon={Upload} onClick={() => inp.current?.click()}>Choose file</Button><Button size="sm" variant="outline" className="flex-1" icon={Film} onClick={sample}>Use sample clip</Button></div>
          </div>
          <div className="space-y-4">
            <Field label="Campaign">
              <select className="field" value={cid} onChange={(e) => setCid(e.target.value)}>
                {!joined.length && <option value="">No joined campaigns</option>}
                {joined.map((x) => <option key={x.id} value={x.id}>{x.title}</option>)}
              </select>
            </Field>
            <Field label="File name"><input className="field" value={name} onChange={(e) => setName(e.target.value)} placeholder="my_clip_final.mp4" /></Field>
            <Field label="Submission notes" hint="Which source moment you used, anything the creator should know."><textarea className="field min-h-[88px]" value={notes} onChange={(e) => setNotes(e.target.value)} /></Field>
            {c && <div className="text-xs text-muted rounded-xl bg-bg/60 border border-line p-3">Spec: <b className="text-white">{c.specs.aspect}</b> · {c.specs.duration} · {c.specs.resolution} · {c.specs.style}{c.specs.subtitles?.on ? ' · subtitles required' : ''}</div>}
            <Field label="Demo control: simulated outcome" hint="Lets you show each result during a presentation.">
              <select className="field" value={outcome} onChange={(e) => setOutcome(e.target.value)}>
                <option value="passed">Passed</option><option value="manual_review">Manual review required</option><option value="needs_revision">Needs revision</option><option value="auto">Random</option>
              </select>
            </Field>
            {err && <p className="text-sm text-red-300">{err}</p>}
          </div>
        </div>
      )}
      {phase === 'verifying' && (
        <div className="space-y-2">
          {checks.map((l, i) => (
            <div key={l} className="flex items-center gap-3 rounded-xl bg-bg/60 border border-line px-3 py-3 text-sm">
              {i < tick ? <CheckCircle2 size={18} className="text-sky" /> : i === tick ? <Loader2 size={18} className="animate-spin text-sky" /> : <span className="w-[18px] h-[18px] rounded-full border border-line" />}
              <span className={i <= tick ? 'text-white' : 'text-muted'}>{l}</span>
            </div>
          ))}
          <SimNote className="mt-3">These checks are simulated for the demo. No AI, OCR or FFmpeg processing actually runs on your file.</SimNote>
        </div>
      )}
      {phase === 'done' && result && (
        <div>
          <div className={cx('rounded-2xl p-4 mb-4 flex gap-3 items-start border', result.status === 'passed' ? 'bg-emerald-500/10 border-emerald-500/30' : result.status === 'manual_review' ? 'bg-amber-500/10 border-amber-500/30' : 'bg-red-500/10 border-red-500/30')}>
            {result.status === 'passed' ? <Sparkles className="text-emerald-300 shrink-0" /> : result.status === 'manual_review' ? <AlertTriangle className="text-amber-300 shrink-0" /> : <XCircle className="text-red-300 shrink-0" />}
            <div><div className="font-bold">{VERIFY_LABEL[result.status]}</div><div className="text-sm text-muted mt-0.5">{{ passed: 'All automated checks passed. The clip has been sent to the creator for approval.', manual_review: 'Some checks were inconclusive. The creator will review it manually before approval.', needs_revision: 'The clip does not meet the campaign spec yet. Fix the issues below and upload a revised version.' }[result.status]}</div></div>
          </div>
          <VerificationReport v={result} />
        </div>
      )}
    </Modal>
  );
}
