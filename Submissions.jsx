import { useState } from 'react';
import { Upload, Download, Send, Eye, BadgeCheck, Loader2, MessageSquare, Film, Check, Link2 } from 'lucide-react';
import { useStore, mySubs, campaignById } from '../../store/store';
import { UploadClipModal, StageBadge, Pipeline, VerificationReport, VerifyBadge } from '../../components/Clips';
import { Badge, Button, Empty, Field, Modal, PageHead, PlatformIcon, Segmented, SimNote, cx } from '../../components/ui';
import { inr, num, fmtDate, compact } from '../../lib/format';
import { earningsFor } from '../../lib/economics';

const validUrl = (u, p) => p === 'Instagram' ? /^https?:\/\/(www\.)?instagram\.com\/(reel|p)\/[\w-]+/i.test(u) : /^https?:\/\/(www\.)?(youtube\.com\/(shorts\/|watch\?v=)|youtu\.be\/)[\w-]+/i.test(u);

function UrlForm({ x }) {
  const { s, do: act, toast } = useStore();
  const c = campaignById(s, x.campaignId);
  const [p, setP] = useState(c.platforms[0]);
  const [url, setUrl] = useState('');
  const [err, setErr] = useState('');
  const connected = s.clipperProfile.social[p]?.connected;
  const submit = () => {
    if (!validUrl(url.trim(), p)) return setErr(p === 'Instagram' ? 'Paste a public Instagram reel or post link, e.g. https://instagram.com/reel/abc123' : 'Paste a public YouTube Shorts or video link, e.g. https://youtube.com/shorts/abc123');
    act('submitUrl', { id: x.id, url: url.trim(), platform: p }); toast('Post URL submitted. View tracking has started.');
  };
  const fill = () => setUrl(p === 'Instagram' ? `https://instagram.com/reel/demo${Math.random().toString(36).slice(2, 8)}` : `https://youtube.com/shorts/demo${Math.random().toString(36).slice(2, 8)}`);
  return (
    <div className="rounded-xl border border-accent/40 bg-accent/5 p-4 space-y-3">
      <div className="font-semibold text-sm">Step 2 · Submit your public post URL</div>
      <div className="flex flex-wrap gap-2">{c.platforms.map((x2) => <button key={x2} onClick={() => { setP(x2); setErr(''); }} className={cx('h-9 px-3 rounded-xl border text-sm inline-flex items-center gap-2', p === x2 ? 'border-accent bg-accent/15' : 'border-line text-muted')}><PlatformIcon p={x2} />{x2}</button>)}</div>
      <div className="flex flex-col sm:flex-row gap-2"><input className="field" placeholder={p === 'Instagram' ? 'https://instagram.com/reel/…' : 'https://youtube.com/shorts/…'} value={url} onChange={(e) => { setUrl(e.target.value); setErr(''); }} /><Button variant="secondary" size="md" onClick={fill}>Fill demo URL</Button><Button icon={Send} onClick={submit}>Submit</Button></div>
      {err && <p className="text-sm text-red-300">{err}</p>}
      <p className="text-xs text-muted">{connected ? `Posting from ${s.clipperProfile.social[p].handle} (connected).` : `Your ${p} account isn't connected yet. Connect it in Profile so views can be tracked.`}</p>
    </div>
  );
}

function SubCard({ x, focus }) {
  const { s, do: act, toast } = useStore();
  const c = campaignById(s, x.campaignId);
  const [open, setOpen] = useState(focus);
  const [busy, setBusy] = useState('');
  const [reup, setReup] = useState(false);
  const [views, setViews] = useState(20000);
  const [got, setGot] = useState(false);
  const run = (k, fn, ms = 1200) => { setBusy(k); setTimeout(() => { setBusy(''); fn(); }, ms); };
  return (
    <div className={cx('card overflow-hidden', focus && 'border-accent/60')}>
      <button onClick={() => setOpen(!open)} className="w-full p-4 flex gap-4 items-center text-left">
        <img src={x.thumb} alt="" className="w-24 h-14 sm:w-28 sm:h-16 rounded-lg object-cover shrink-0" />
        <div className="min-w-0 flex-1">
          <div className="font-semibold truncate">{x.fileName}</div>
          <div className="text-xs text-muted truncate">{c.title} · {fmtDate(x.createdAt)}</div>
          <div className="mt-2"><Pipeline x={x} /></div>
        </div>
        <div className="hidden md:flex flex-col items-end gap-1.5 shrink-0"><StageBadge x={x} />{(x.earned > 0 || x.pendingEarn > 0) && <span className="text-sm font-semibold">{inr(x.earned || x.pendingEarn)}{x.pendingEarn ? ' pending' : ''}</span>}</div>
      </button>
      {open && (
        <div className="border-t border-line p-4 sm:p-5 grid lg:grid-cols-[1fr_1.2fr] gap-5 animate-rise">
          <div className="space-y-3">
            <div className="md:hidden"><StageBadge x={x} /></div>
            <div className="aspect-video rounded-xl overflow-hidden bg-black">{x.preview ? <video src={x.preview} poster={x.thumb} controls className="w-full h-full object-contain" onError={(e) => { e.currentTarget.outerHTML = ''; }} /> : <img src={x.thumb} alt="" className="w-full h-full object-cover" />}</div>
            {x.notes && <p className="text-sm text-muted"><b className="text-white">Notes:</b> {x.notes}</p>}
            <div className="flex items-center gap-2 text-sm"><span className="text-muted">Automated verification:</span><VerifyBadge status={x.verification.status} /></div>
            <details className="text-sm"><summary className="cursor-pointer text-sky">Show verification report</summary><div className="mt-3"><VerificationReport v={x.verification} /></div></details>
          </div>
          <div className="space-y-4">
            {x.comments.length > 0 && (
              <div className="rounded-xl bg-bg/60 border border-line p-4"><div className="font-semibold text-sm flex items-center gap-2 mb-2"><MessageSquare size={15} className="text-sky" />Creator feedback</div>
                {x.comments.map((cm, i) => <div key={i} className="text-sm py-1.5 flex gap-3"><span className="font-mono text-sky shrink-0">{cm.t || '—'}</span><span>{cm.text}</span></div>)}</div>
            )}
            {x.verification.status === 'needs_revision' && x.review === 'pending' && <><p className="text-sm text-muted">This clip didn't pass the automated checks and was not sent to the creator. Fix the issues and upload a revised version.</p><Button icon={Upload} onClick={() => setReup(true)}>Upload revised clip</Button></>}
            {x.review === 'pending' && x.verification.status !== 'needs_revision' && <p className="text-sm text-muted">Waiting for the creator to review your clip. You'll get a notification when they decide.</p>}
            {x.review === 'revision' && <Button icon={Upload} onClick={() => setReup(true)}>Upload revised clip</Button>}
            {x.review === 'rejected' && <p className="text-sm text-muted">The creator rejected this clip. You can still submit new clips to this campaign.</p>}
            {x.review === 'approved' && x.publish === 'awaiting' && (
              <>
                <div className="rounded-xl border border-line p-4"><div className="font-semibold text-sm mb-2">Step 1 · Download the approved video and post it</div>
                  <Button variant="secondary" icon={busy === 'dl' ? Loader2 : got ? Check : Download} onClick={() => run('dl', () => { setGot(true); toast('Approved video downloaded (simulated)'); }, 900)}>{got ? 'Downloaded' : 'Download approved video'}</Button>
                  <p className="text-xs text-muted mt-2">Publish it on your own page with the required caption, hashtags and tags.</p></div>
                <UrlForm x={x} />
              </>
            )}
            {x.publish === 'published' && (
              <div className="rounded-xl border border-line p-4 space-y-3">
                <div className="flex items-center gap-2 text-sm"><PlatformIcon p={x.platform} /><a href={x.url} target="_blank" rel="noreferrer" className="text-sky truncate hover:underline">{x.url}</a></div>
                <div className="font-semibold text-sm">Simulate social analytics</div>
                <Field label="Views the post receives (demo)"><input type="range" min="2000" max="150000" step="1000" value={views} onChange={(e) => setViews(+e.target.value)} className="w-full accent-[#2563EB]" /></Field>
                <div className="text-sm text-muted">{num(views)} views ≈ {num(views * 0.95)} eligible × {inr(c.cpm)} CPM = <b className="text-white">{inr(earningsFor(views * 0.95, c.cpm))}</b> (before caps)</div>
                <Button icon={busy === 'views' ? Loader2 : Eye} disabled={!!busy} onClick={() => run('views', () => { act('simulateViews', { id: x.id, views }); toast('Views recorded. Verification is pending.', 'info'); })}>Simulate views</Button>
                <SimNote>Instagram and YouTube APIs are future integrations. In production, views are pulled from the connected account, never from screenshots or typed-in numbers.</SimNote>
              </div>
            )}
            {x.views && (
              <div className="rounded-xl border border-line p-4">
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-sm">
                  {[['Total views', x.views.total], ['Verified', x.views.verified], ['Pending', x.views.pending], ['Suspicious', x.views.suspicious], ['Rejected', x.views.rejected]].map(([k, v]) => <div key={k}><div className="text-xs text-muted">{k}</div><div className="font-bold">{num(v)}</div></div>)}
                  <div><div className="text-xs text-muted">{x.publish === 'verified' ? 'Earned' : 'Pending earnings'}</div><div className="font-bold text-emerald-300">{inr(x.earned || x.pendingEarn)}</div></div>
                </div>
                {x.publish === 'verification_pending' && <div className="mt-4 space-y-2"><p className="text-xs text-muted">Pending views are checked for bots, view farms and policy violations before earnings are released.</p><Button icon={busy === 'ver' ? Loader2 : BadgeCheck} disabled={!!busy} onClick={() => run('ver', () => { act('verifyViews', { id: x.id }); toast('Views verified. Earnings added to your available balance.'); }, 1600)}>Run view verification</Button></div>}
                {x.publish === 'verified' && <p className="text-xs text-muted mt-3">{num(x.views.verified)} / 1,000 × {inr(c.cpm)} = {inr(earningsFor(x.views.verified, c.cpm))}{earningsFor(x.views.verified, c.cpm) > x.earned + 1 ? `, capped at ${inr(x.earned)} by the per-clipper cap or remaining budget` : ''}.</p>}
              </div>
            )}
          </div>
        </div>
      )}
      <UploadClipModal open={reup} onClose={() => setReup(false)} campaignId={x.campaignId} revisionOf={x.id} />
    </div>
  );
}

export default function Submissions() {
  const { s } = useStore();
  const [up, setUp] = useState(false);
  const [f, setF] = useState('all');
  const all = mySubs(s);
  const groups = { all: () => true, review: (x) => x.review === 'pending' || x.review === 'revision', publish: (x) => x.review === 'approved' && ['awaiting', 'published'].includes(x.publish), views: (x) => ['verification_pending', 'verified'].includes(x.publish) };
  const list = all.filter(groups[f]);
  return (
    <div>
      <PageHead title="My submissions" sub="Track every clip from upload to verified views." actions={<Button icon={Upload} onClick={() => setUp(true)}>Upload clip</Button>} />
      <Segmented options={[['all', `All (${all.length})`], ['review', 'In review'], ['publish', 'To publish'], ['views', 'Views & earnings']]} value={f} onChange={setF} className="mb-5 max-w-full overflow-x-auto" />
      {list.length ? <div className="space-y-3">{list.map((x) => <SubCard key={x.id} x={x} focus={s.route.id === x.id} />)}</div>
        : <Empty icon={Film} title="Nothing here yet" sub="Join a campaign, edit the footage and upload your clip to start earning." />}
      <UploadClipModal open={up} onClose={() => setUp(false)} />
    </div>
  );
}
