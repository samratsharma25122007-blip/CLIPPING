import { useState } from 'react';
import { Link2, CheckCircle2, ShieldCheck, Clock, Plug } from 'lucide-react';
import { useStore } from '../../store/store';
import { CREATORS } from '../../data/seed';
import { TierBadge } from '../clipper/Leaderboard';
import { Avatar, Badge, Button, Chips, Field, Modal, PageHead, PlatformIcon, SimNote, Toggle } from '../../components/ui';
import { LANGUAGES, PAGE_NICHES, PLATFORMS, COUNTRIES } from '../../config/platform';
import { num } from '../../lib/format';

function Social({ social, onSave }) {
  const [open, setOpen] = useState(null);
  const [h, setH] = useState('');
  return (
    <div className="card p-5">
      <div className="font-semibold">Connected social accounts</div>
      <p className="text-sm text-muted mt-1">Used to verify page ownership and pull view counts automatically.</p>
      <div className="mt-4 space-y-3">{PLATFORMS.map((p) => { const a = social[p] || {}; return (
        <div key={p} className="flex items-center gap-3 rounded-xl bg-bg/60 border border-line p-3">
          <span className="w-10 h-10 rounded-xl bg-white/5 grid place-items-center"><PlatformIcon p={p} size={20} /></span>
          <div className="flex-1 min-w-0"><div className="font-medium">{p}</div><div className="text-xs text-muted truncate">{a.connected ? `${a.handle} · connected (demo)` : 'Not connected'}</div></div>
          {a.connected ? <Button size="sm" variant="ghost" onClick={() => onSave({ ...social, [p]: { connected: false, handle: '' } })}>Disconnect</Button> : <Button size="sm" icon={Plug} onClick={() => { setOpen(p); setH(''); }}>Connect</Button>}
        </div>); })}</div>
      <Badge tone="violet" className="mt-4">Instagram Graph API and YouTube Data API: future integration</Badge>
      <Modal open={!!open} onClose={() => setOpen(null)} title={`Connect ${open}`} footer={<><Button variant="ghost" onClick={() => setOpen(null)}>Cancel</Button><Button disabled={!h.trim()} onClick={() => { onSave({ ...social, [open]: { connected: true, handle: h.startsWith('@') || open === 'YouTube' ? h : '@' + h } }); setOpen(null); }}>Connect (simulated)</Button></>}>
        <p className="text-sm text-muted">In production you'd sign in with {open} and grant read access to post insights. For the demo, just enter your handle.</p>
        <Field label={`${open} handle or channel`} className="mt-4"><input className="field" value={h} onChange={(e) => setH(e.target.value)} placeholder={open === 'YouTube' ? 'Channel name' : '@yourpage'} /></Field>
        <SimNote className="mt-4">No real {open} connection is made.</SimNote>
      </Modal>
    </div>
  );
}

export default function Profile() {
  const { s, do: act, toast } = useStore();
  const role = s.session.role;
  if (role === 'creator') {
    const c = CREATORS.cr_me; const p = s.creatorProfile;
    return (
      <div className="space-y-5 max-w-4xl">
        <PageHead title="Profile and settings" />
        <div className="card p-5 flex flex-wrap items-center gap-4"><Avatar src={c.avatar} size={72} /><div className="flex-1"><div className="font-display text-2xl font-bold">{c.display}</div><div className="text-muted text-sm">{c.name} · @{c.handle} · {c.type} · {c.followers} followers</div><p className="text-sm mt-1">{c.bio}</p></div><Badge tone="green" icon={ShieldCheck}>Verified creator</Badge></div>
        <Social social={p.social} onSave={(v) => { act('updateCreator', { patch: { social: v } }); toast('Social accounts updated'); }} />
        <div className="card p-5 space-y-4"><div className="font-semibold">Notification settings</div>
          {[['submissions', 'New clip submissions'], ['budget', 'Budget alerts (50% used, campaign ended)'], ['weekly', 'Weekly performance email']].map(([k, l]) => <Toggle key={k} on={p.notify[k]} onChange={(v) => act('updateCreator', { patch: { notify: { ...p.notify, [k]: v } } })} label={l} />)}
        </div>
      </div>
    );
  }
  const p = s.clipperProfile;
  const set = (k, v) => act('updateClipper', { patch: { [k]: v } });
  return (
    <div className="space-y-5 max-w-4xl">
      <PageHead title="Profile and settings" sub="Your profile decides which campaigns you're eligible for." />
      <div className="card p-5 flex flex-wrap items-center gap-4"><Avatar src={p.avatar} size={72} /><div className="flex-1"><div className="font-display text-2xl font-bold">{p.name}</div><div className="text-muted text-sm">@{p.handle} · {num(p.followers)} followers · {num(p.avgViews)} avg views · {p.engagement}% engagement</div></div><TierBadge tier={p.tier} /></div>
      <div className="grid md:grid-cols-2 gap-5">
        <div className="card p-5 space-y-4"><div className="font-semibold">Page details</div>
          <div><span className="label">Platforms</span><Chips options={PLATFORMS} value={p.platforms} onChange={(v) => set('platforms', v)} /></div>
          <div><span className="label">Page types</span><Chips options={PAGE_NICHES} value={p.niches} onChange={(v) => set('niches', v)} /></div>
          <div><span className="label">Languages</span><Chips options={LANGUAGES} value={p.languages} onChange={(v) => set('languages', v)} /></div>
          <div className="grid grid-cols-2 gap-3"><Field label="Country"><select className="field" value={p.country} onChange={(e) => set('country', e.target.value)}>{COUNTRIES.filter((c) => c !== 'Any').map((c) => <option key={c}>{c}</option>)}</select></Field><Field label="Followers"><input type="number" className="field" value={p.followers} onChange={(e) => set('followers', +e.target.value)} /></Field></div>
          <p className="text-xs text-muted">Changes update marketplace eligibility immediately. In production, these would come from connected accounts, not self-reported numbers.</p>
        </div>
        <div className="space-y-5">
          <Social social={p.social} onSave={(v) => { set('social', v); toast('Social accounts updated'); }} />
          <div className="card p-5"><div className="font-semibold mb-3">Verification</div>
            {[['Identity verification (KYC)', true], ['Social account ownership', p.social.Instagram?.connected], ['Good campaign history', true]].map(([l, ok]) => <div key={l} className="flex items-center gap-2 text-sm py-1.5">{ok ? <CheckCircle2 size={16} className="text-emerald-300" /> : <Clock size={16} className="text-amber-300" />}{l}<span className="ml-auto text-xs text-muted">{ok ? 'Done' : 'Pending'}</span></div>)}
          </div>
        </div>
      </div>
    </div>
  );
}
