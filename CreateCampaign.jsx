import { useEffect, useRef, useState } from 'react';
import { Check, ChevronLeft, ChevronRight, Upload, Film, Folder, FolderPlus, Trash2, Sparkles, Type, Hash, Ban, Link2, FileText, Monitor, CreditCard, Smartphone, Landmark, Wallet, Loader2, CheckCircle2, Users, Calculator, Pencil, Info, Scissors, Image as ImageIcon } from 'lucide-react';
import { useStore, campaignById } from '../../store/store';
import { Button, Chips, Field, SimNote, Toggle, cx, Badge } from '../../components/ui';
import { CATEGORIES, PLATFORMS, LANGUAGES, COUNTRIES, PAGE_NICHES, EDIT_STYLES, OBJECTIVES, PLATFORM, CREATOR_TYPES } from '../../config/platform';
import { campaignEconomics, fundingBreakdown } from '../../lib/economics';
import { inr, num, compact, uid } from '../../lib/format';
import { thumb, videoFrame } from '../../lib/art';

const STEPS = ['Campaign info', 'Source footage', 'Editing specs', 'Clipper preferences', 'Budget and CPM', 'Review and fund'];

const blank = () => ({
  id: uid('c'), creatorId: 'cr_me', status: 'draft', title: '', description: '', objective: OBJECTIVES[0], category: 'Gaming', creatorType: 'Streamer', durationDays: 30, platforms: ['Instagram', 'YouTube'],
  language: 'Hinglish', country: 'India', budget: 15000, cpm: 50, maxPerClipper: 3000, spent: 0, pending: 0, views: 0, participants: [], premiumOnly: false, footage: [], createdAt: Date.now(), deadline: Date.now(),
  specs: { duration: '30–45 seconds', aspect: '9:16', resolution: '1080 × 1920', style: 'Gaming highlights', subtitles: { on: true, font: 'Montserrat Bold', color: '#FFFFFF', position: 'Lower third', animation: 'Word-by-word pop' }, branding: { logo: '', watermark: '', text: '', hashtags: '', tags: '' }, restrictions: { words: '', topics: '', styles: '', noAlter: '' }, references: { links: [], files: [] }, instructions: '' },
  prefs: { platforms: ['Instagram', 'YouTube'], niches: ['Gaming pages'], country: 'India', language: 'Any', minFollowers: 1000, minAvgViews: 0, engagement: 'Any', minTier: 'beginner' },
});

const SAMPLE = {
  title: 'Valorant Night Stream Clips', description: 'Clip the funniest comms, clutch rounds and chat reactions from my Friday night Valorant streams. New VODs every week.', objective: 'Grow followers', category: 'Gaming',
};

export default function CreateCampaign() {
  const { s, do: act, go, toast } = useStore();
  const editing = s.route.id && campaignById(s, s.route.id);
  const [d, setD] = useState(() => (editing && editing.status === 'draft' ? structuredClone(editing) : blank()));
  const [step, setStep] = useState(editing?.wizStep || 0);
  const [err, setErr] = useState('');
  const [paid, setPaid] = useState(false);
  const top = useRef();
  const set = (k, v) => setD((x) => ({ ...x, [k]: v }));
  const setIn = (path, v) => setD((x) => { const n = structuredClone(x); let o = n; const ks = path.split('.'); ks.slice(0, -1).forEach((k) => (o = o[k])); o[ks.at(-1)] = v; return n; });

  useEffect(() => { setErr(''); }, [d]);
  useEffect(() => { top.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, [step]);

  const validate = () => {
    if (step === 0) { if (!d.title.trim()) return 'Add a campaign name.'; if (!d.platforms.length) return 'Choose at least one target platform.'; }
    if (step === 1 && !d.footage.length) return 'Upload at least one video, or add the sample footage.';
    if (step === 1 && d.footage.some((f) => f.progress < 100)) return 'Wait for uploads to finish.';
    if (step === 3 && !d.prefs.platforms.length) return 'Pick at least one platform for clippers.';
    if (step === 4) {
      if (d.cpm < PLATFORM.minCpm) return `CPM must be at least ${inr(PLATFORM.minCpm)}.`;
      if (d.budget < 1000) return 'Set a campaign budget of at least ₹1,000.';
      if (d.maxPerClipper <= 0) return 'Set a maximum earning per clipper.';
      if (d.maxPerClipper > d.budget) return 'The per-clipper cap cannot be larger than the total budget.';
    }
    return '';
  };
  const journeyFor = (i) => [['campaignStarted'], ['footage'], ['specs'], [], ['budget'], []][i];
  const next = () => {
    const e = validate(); if (e) return setErr(e);
    setErr(''); const n = { ...d, wizStep: step + 1, premiumOnly: d.prefs.minTier === 'premium', country: d.prefs.country === 'Any' ? 'India' : d.prefs.country };
    act('saveDraft', { campaign: n, journey: journeyFor(step) }); setStep(step + 1);
  };
  const back = () => { setErr(''); setStep(step - 1); };
  const fillSample = () => setD((x) => ({ ...x, ...SAMPLE, specs: { ...x.specs, branding: { logo: 'GamerX logo (top-right)', watermark: '@gamerx', text: 'Full stream on YouTube /gamerx', hashtags: '#gamerx #valorant #gaming', tags: '@gamerx' }, restrictions: { words: 'Slurs, abusive language', topics: 'Politics, religion', styles: 'AI voiceovers', noAlter: 'Sponsor segment at the start' }, instructions: 'Hook in the first 2 seconds. Keep my facecam visible. End with "Follow for daily Valorant clips".' } }));

  if (paid) return <Success c={campaignById(s, d.id)} />;

  return (
    <div ref={top} className="scroll-mt-24">
      <div className="flex flex-wrap items-end justify-between gap-3 mb-6">
        <div><h1 className="text-2xl sm:text-3xl font-bold">{editing ? 'Edit campaign draft' : 'Create a campaign'}</h1><p className="text-muted mt-1">Drafts save as you go. Nothing goes live until you pay.</p></div>
        {step === 0 && <Button variant="outline" size="sm" icon={Sparkles} onClick={fillSample}>Fill with sample data</Button>}
      </div>
      <ol className="flex gap-2 overflow-x-auto pb-2 mb-6">
        {STEPS.map((l, i) => (
          <li key={l} className="flex-1 min-w-[120px]">
            <button disabled={i > step} onClick={() => setStep(i)} className="w-full text-left disabled:cursor-default">
              <div className={cx('h-1.5 rounded-full', i <= step ? 'bg-accent' : 'bg-line')} />
              <div className={cx('mt-2 text-xs font-medium flex items-center gap-1.5', i === step ? 'text-white' : i < step ? 'text-sky' : 'text-muted')}>{i < step ? <Check size={13} /> : <span>{i + 1}.</span>}{l}</div>
            </button>
          </li>
        ))}
      </ol>
      <div className="card p-5 sm:p-7 animate-rise" key={step}>
        {step === 0 && <StepInfo d={d} set={set} />}
        {step === 1 && <StepFootage d={d} setD={setD} />}
        {step === 2 && <StepSpecs d={d} setIn={setIn} />}
        {step === 3 && <StepPrefs d={d} setIn={setIn} />}
        {step === 4 && <StepBudget d={d} set={set} />}
        {step === 5 && <StepReview d={d} goStep={setStep} onPaid={() => setPaid(true)} />}
        {err && <p className="mt-5 text-sm text-red-300">{err}</p>}
        {step < 5 && <div className="mt-7 pt-5 border-t border-line flex justify-between gap-3">
          <Button variant="ghost" icon={ChevronLeft} disabled={step === 0} onClick={back}>Back</Button>
          <div className="flex gap-2"><Button variant="secondary" className="hidden sm:inline-flex" onClick={() => { act('saveDraft', { campaign: { ...d, wizStep: step } }); toast('Draft saved'); go('campaigns'); }}>Save draft</Button><Button iconRight={ChevronRight} onClick={next}>{step === 4 ? 'Review campaign' : 'Continue'}</Button></div>
        </div>}
        {step === 5 && <div className="mt-6"><Button variant="ghost" icon={ChevronLeft} onClick={back}>Back</Button></div>}
      </div>
    </div>
  );
}

const H = ({ icon: I, title, sub }) => <div className="mb-5"><div className="flex items-center gap-2 text-lg font-bold">{I && <I size={18} className="text-sky" />}{title}</div>{sub && <p className="text-sm text-muted mt-1">{sub}</p>}</div>;

function StepInfo({ d, set }) {
  return (
    <div className="space-y-5">
      <H title="Campaign information" sub="Tell clippers what this campaign is about." />
      <Field label="Campaign name"><input className="field" value={d.title} onChange={(e) => set('title', e.target.value)} placeholder="e.g. Valorant Night Stream Clips" /></Field>
      <Field label="Campaign description"><textarea className="field min-h-[96px]" value={d.description} onChange={(e) => set('description', e.target.value)} placeholder="What footage you're sharing and what kind of clips you want." /></Field>
      <div className="grid sm:grid-cols-2 gap-4">
        <Field label="Campaign objective"><select className="field" value={d.objective} onChange={(e) => set('objective', e.target.value)}>{OBJECTIVES.map((o) => <option key={o}>{o}</option>)}</select></Field>
        <Field label="Creator type"><select className="field" value={d.creatorType} onChange={(e) => set('creatorType', e.target.value)}>{CREATOR_TYPES.map((o) => <option key={o}>{o}</option>)}</select></Field>
        <Field label="Campaign duration"><select className="field" value={d.durationDays} onChange={(e) => set('durationDays', +e.target.value)}>{[7, 14, 21, 30, 45, 60].map((n) => <option key={n} value={n}>{n} days</option>)}</select></Field>
        <Field label="Content language"><select className="field" value={d.language} onChange={(e) => set('language', e.target.value)}>{LANGUAGES.map((o) => <option key={o}>{o}</option>)}</select></Field>
      </div>
      <div><span className="label">Creator category</span><Chips single options={CATEGORIES} value={d.category} onChange={(v) => set('category', v)} /></div>
      <div><span className="label">Target platforms</span><Chips options={PLATFORMS} value={d.platforms} onChange={(v) => set('platforms', v)} /></div>
    </div>
  );
}

function StepFootage({ d, setD }) {
  const inp = useRef();
  const [folder, setFolder] = useState(d.footage.at(-1)?.folder || 'Main footage');
  const [newF, setNewF] = useState('');
  const folders = [...new Set(['Main footage', ...d.footage.map((f) => f.folder), folder])];
  const simulate = (id) => {
    const t = setInterval(() => setD((x) => {
      const f = x.footage.find((y) => y.id === id); if (!f) { clearInterval(t); return x; }
      const p = Math.min(100, f.progress + 12 + Math.random() * 18); if (p >= 100) clearInterval(t);
      return { ...x, footage: x.footage.map((y) => (y.id === id ? { ...y, progress: p } : y)) };
    }), 180);
  };
  const add = async (files) => {
    for (const file of files) {
      const id = uid('f'); const isVid = file.type.startsWith('video');
      const mb = file.size / 1048576;
      setD((x) => ({ ...x, footage: [...x.footage, { id, name: file.name, size: mb > 1024 ? (mb / 1024).toFixed(1) + ' GB' : Math.max(1, Math.round(mb)) + ' MB', desc: '', folder, progress: 0, thumb: thumb(file.name, d.category), kind: isVid ? 'video' : 'file' }] }));
      simulate(id);
      if (isVid) videoFrame(file).then((r) => r && setD((x) => ({ ...x, footage: x.footage.map((y) => (y.id === id ? { ...y, thumb: r.frame } : y)) })));
    }
  };
  const sample = () => {
    const names = [['valorant_friday_vod_part1.mp4', '2.4 GB', 'Rounds 1–12, includes 1v3 clutch at 00:48:10'], ['valorant_friday_vod_part2.mp4', '2.1 GB', 'Rounds 13–24, chat goes wild at 01:31:00'], ['facecam_reactions.mp4', '860 MB', 'Facecam-only track for reaction edits'], ['brand_kit_logo_pack.zip', '12 MB', 'Logos and watermark PNGs']];
    names.forEach(([n, sz, desc], i) => { const id = uid('f'); setD((x) => ({ ...x, footage: [...x.footage, { id, name: n, size: sz, desc, folder: i === 3 ? 'Brand assets' : folder, progress: 0, thumb: thumb(n, i === 3 ? 'Other' : 'Gaming'), kind: i === 3 ? 'file' : 'video' }] })); simulate(id); });
  };
  const upd = (id, k, v) => setD((x) => ({ ...x, footage: x.footage.map((f) => (f.id === id ? { ...f, [k]: v } : f)) }));
  return (
    <div>
      <H title="Upload source footage" sub="Add original videos and any downloadable material clippers need. Organise it into folders." />
      <div className="flex flex-wrap items-end gap-3 mb-4">
        <Field label="Upload into folder" className="w-56"><select className="field" value={folder} onChange={(e) => setFolder(e.target.value)}>{folders.map((f) => <option key={f}>{f}</option>)}</select></Field>
        <div className="flex gap-2"><input className="field w-44" placeholder="New folder name" value={newF} onChange={(e) => setNewF(e.target.value)} /><Button variant="secondary" icon={FolderPlus} onClick={() => { if (newF.trim()) { setFolder(newF.trim()); setNewF(''); } }}>Add</Button></div>
      </div>
      <div onClick={() => inp.current.click()} onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); add([...e.dataTransfer.files]); }} className="rounded-2xl border-2 border-dashed border-line hover:border-accent bg-bg/50 p-8 text-center cursor-pointer transition">
        <Upload className="mx-auto text-sky" /><div className="font-semibold mt-2">Drop videos or source files here</div><div className="text-sm text-muted mt-1">Multiple files supported · MP4, MOV, ZIP, PNG</div>
      </div>
      <input ref={inp} type="file" multiple className="hidden" accept="video/*,image/*,.zip" onChange={(e) => add([...e.target.files])} />
      <div className="flex flex-wrap gap-2 mt-3"><Button variant="outline" size="sm" icon={Film} onClick={sample}>Add sample footage</Button><span className="text-xs text-muted self-center">Uploads are simulated and stay in your browser.</span></div>
      {d.footage.length > 0 && <div className="mt-6 space-y-5">{[...new Set(d.footage.map((f) => f.folder))].map((fo) => (
        <div key={fo}><div className="flex items-center gap-2 text-sm font-semibold mb-2"><Folder size={15} className="text-sky" />{fo}</div>
          <div className="space-y-2">{d.footage.filter((f) => f.folder === fo).map((f) => (
            <div key={f.id} className="flex flex-col sm:flex-row gap-3 sm:items-center rounded-xl bg-bg/60 border border-line p-3">
              <div className="relative w-full sm:w-28 aspect-video sm:h-16 sm:aspect-auto rounded-lg overflow-hidden shrink-0"><img src={f.thumb} alt="" className="w-full h-full object-cover" />{f.progress < 100 && <div className="absolute inset-0 bg-black/60 grid place-items-center text-xs font-semibold">{Math.round(f.progress)}%</div>}</div>
              <div className="flex-1 min-w-0 space-y-1.5">
                <div className="flex items-center gap-2"><span className="text-sm font-medium truncate">{f.name}</span><span className="text-xs text-muted shrink-0">{f.size}</span>{f.progress >= 100 && <Check size={14} className="text-emerald-300 shrink-0" />}</div>
                {f.progress < 100 ? <div className="h-1.5 rounded-full bg-line overflow-hidden"><div className="h-full bg-accent transition-all" style={{ width: f.progress + '%' }} /></div>
                  : <input className="field !py-1.5 text-sm" placeholder="Describe this footage (timestamps, key moments)" value={f.desc} onChange={(e) => upd(f.id, 'desc', e.target.value)} />}
              </div>
              <button onClick={() => setD((x) => ({ ...x, footage: x.footage.filter((y) => y.id !== f.id) }))} className="p-2 text-muted hover:text-red-300 self-end sm:self-center" aria-label="Remove"><Trash2 size={16} /></button>
            </div>
          ))}</div></div>
      ))}</div>}
    </div>
  );
}

const Sec = ({ icon: I, title, children }) => <section className="rounded-2xl border border-line bg-bg/40 p-5"><div className="flex items-center gap-2 font-semibold mb-4"><span className="w-8 h-8 rounded-lg bg-accent/15 text-sky grid place-items-center"><I size={16} /></span>{title}</div>{children}</section>;

function StepSpecs({ d, setIn }) {
  const sp = d.specs;
  const [link, setLink] = useState('');
  const refInp = useRef();
  return (
    <div className="space-y-4">
      <H title="Editing specifications" sub="Everything clippers must follow. Automated checks and your review use these rules." />
      <Sec icon={Monitor} title="Video specifications">
        <div className="grid sm:grid-cols-3 gap-4">
          <Field label="Preferred duration"><select className="field" value={sp.duration} onChange={(e) => setIn('specs.duration', e.target.value)}>{['15–20 seconds', '20–30 seconds', '30–45 seconds', '45–60 seconds', '60–90 seconds'].map((o) => <option key={o}>{o}</option>)}</select></Field>
          <div><span className="label">Aspect ratio</span><div className="flex gap-2">{[['9:16', 'w-4 h-6'], ['1:1', 'w-5 h-5'], ['16:9', 'w-7 h-4']].map(([a, sz]) => <button key={a} type="button" onClick={() => setIn('specs.aspect', a)} className={cx('flex-1 h-11 rounded-xl border flex items-center justify-center gap-2 text-sm', sp.aspect === a ? 'border-accent bg-accent/15' : 'border-line text-muted')}><span className={cx('border-2 rounded-sm', sz, sp.aspect === a ? 'border-sky' : 'border-muted')} />{a}</button>)}</div></div>
          <Field label="Preferred resolution"><select className="field" value={sp.resolution} onChange={(e) => setIn('specs.resolution', e.target.value)}>{['1080 × 1920', '720 × 1280', '1080 × 1080', '1920 × 1080', '4K (2160 × 3840)'].map((o) => <option key={o}>{o}</option>)}</select></Field>
        </div>
      </Sec>
      <Sec icon={Scissors} title="Editing style"><Chips single options={EDIT_STYLES} value={sp.style} onChange={(v) => setIn('specs.style', v)} /></Sec>
      <Sec icon={Type} title="Subtitles">
        <Toggle on={sp.subtitles.on} onChange={(v) => setIn('specs.subtitles.on', v)} label="Subtitles required" />
        {sp.subtitles.on && <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-4">
          <Field label="Font"><select className="field" value={sp.subtitles.font} onChange={(e) => setIn('specs.subtitles.font', e.target.value)}>{['Montserrat Bold', 'Poppins Black', 'Inter Bold', 'Bebas Neue', 'Komika Axis'].map((o) => <option key={o}>{o}</option>)}</select></Field>
          <Field label="Colour"><div className="flex gap-2"><input type="color" className="h-11 w-14 rounded-xl bg-bg border border-line p-1" value={sp.subtitles.color} onChange={(e) => setIn('specs.subtitles.color', e.target.value)} /><input className="field" value={sp.subtitles.color} onChange={(e) => setIn('specs.subtitles.color', e.target.value)} /></div></Field>
          <Field label="Position"><select className="field" value={sp.subtitles.position} onChange={(e) => setIn('specs.subtitles.position', e.target.value)}>{['Lower third', 'Centre', 'Top'].map((o) => <option key={o}>{o}</option>)}</select></Field>
          <Field label="Animation"><select className="field" value={sp.subtitles.animation} onChange={(e) => setIn('specs.subtitles.animation', e.target.value)}>{['Word-by-word pop', 'Karaoke highlight', 'Fade in', 'None'].map((o) => <option key={o}>{o}</option>)}</select></Field>
          <div className="sm:col-span-2 lg:col-span-4 rounded-xl bg-black aspect-[16/5] sm:aspect-[16/3] grid relative overflow-hidden" style={{ backgroundImage: `url("${thumb('preview', d.category)}")`, backgroundSize: 'cover' }}>
            <span className={cx('absolute left-1/2 -translate-x-1/2 px-3 py-1 font-extrabold text-lg sm:text-2xl [text-shadow:0_2px_6px_#000]', sp.subtitles.position === 'Top' ? 'top-3' : sp.subtitles.position === 'Centre' ? 'top-1/2 -translate-y-1/2' : 'bottom-3')} style={{ color: sp.subtitles.color }}>THIS CLUTCH WAS INSANE</span>
            <span className="absolute top-2 left-2 text-[11px] bg-black/60 rounded px-1.5">Preview</span>
          </div>
        </div>}
      </Sec>
      <Sec icon={Hash} title="Branding">
        <div className="grid sm:grid-cols-2 gap-4">
          {[['logo', 'Required logo', 'e.g. GamerX logo, top-right'], ['watermark', 'Watermark', '@yourhandle'], ['text', 'Required text', 'e.g. Full stream on YouTube'], ['hashtags', 'Required hashtags', '#yourname #gaming'], ['tags', 'Required account tags', '@yourhandle']].map(([k, l, ph]) => <Field key={k} label={l}><input className="field" placeholder={ph} value={sp.branding[k]} onChange={(e) => setIn(`specs.branding.${k}`, e.target.value)} /></Field>)}
        </div>
      </Sec>
      <Sec icon={Ban} title="Restrictions">
        <div className="grid sm:grid-cols-2 gap-4">
          {[['words', 'Prohibited words'], ['topics', 'Prohibited topics'], ['styles', 'Restricted editing styles'], ['noAlter', 'Content that must not be altered']].map(([k, l]) => <Field key={k} label={l}><input className="field" value={sp.restrictions[k]} onChange={(e) => setIn(`specs.restrictions.${k}`, e.target.value)} /></Field>)}
        </div>
      </Sec>
      <Sec icon={Link2} title="References">
        <div className="flex flex-col sm:flex-row gap-2"><input className="field" placeholder="https://… link to a reference clip" value={link} onChange={(e) => setLink(e.target.value)} /><Button variant="secondary" onClick={() => { if (/^https?:\/\//.test(link)) { setIn('specs.references.links', [...sp.references.links, link]); setLink(''); } }}>Add link</Button><Button variant="secondary" icon={Upload} onClick={() => refInp.current.click()}>Upload video or image</Button></div>
        <input ref={refInp} type="file" multiple accept="video/*,image/*" className="hidden" onChange={(e) => setIn('specs.references.files', [...sp.references.files, ...[...e.target.files].map((f) => ({ name: f.name }))])} />
        <div className="mt-3 flex flex-wrap gap-2">{sp.references.links.map((l, i) => <Badge key={l} tone="blue" icon={Link2}>{l.slice(0, 40)}<button onClick={() => setIn('specs.references.links', sp.references.links.filter((_, j) => j !== i))} className="ml-1">×</button></Badge>)}{sp.references.files.map((f, i) => <Badge key={f.name + i} icon={ImageIcon}>{f.name}<button onClick={() => setIn('specs.references.files', sp.references.files.filter((_, j) => j !== i))} className="ml-1">×</button></Badge>)}</div>
      </Sec>
      <Sec icon={FileText} title="Additional instructions"><textarea className="field min-h-[140px]" placeholder="Anything else: hook style, pacing, music, what to avoid, how to end the clip…" value={sp.instructions} onChange={(e) => setIn('specs.instructions', e.target.value)} /></Sec>
    </div>
  );
}

function StepPrefs({ d, setIn }) {
  const p = d.prefs;
  let pool = 1240;
  pool *= p.platforms.length === 2 ? 1 : 0.62; pool *= p.niches.length ? 0.28 + p.niches.length * 0.14 : 1;
  pool *= p.country === 'Any' ? 1.3 : p.country === 'India' ? 1 : 0.12; pool *= p.language === 'Any' ? 1 : 0.55;
  pool *= { 0: 1, 1000: 0.92, 5000: 0.7, 10000: 0.55, 50000: 0.22, 100000: 0.1 }[p.minFollowers] ?? 1;
  pool *= { 0: 1, 1000: 0.85, 5000: 0.6, 20000: 0.3 }[p.minAvgViews] ?? 1;
  pool *= { Any: 1, '2%+': 0.8, '4%+': 0.55, '6%+': 0.3 }[p.engagement] ?? 1;
  pool *= { beginner: 1, verified: 0.45, premium: 0.12 }[p.minTier];
  return (
    <div className="grid lg:grid-cols-[1fr_280px] gap-6">
      <div className="space-y-5">
        <H title="Clipper preferences" sub="Clippers who match can join instantly. You never approve participants one by one." />
        <div><span className="label">Platforms</span><Chips options={PLATFORMS} value={p.platforms} onChange={(v) => setIn('prefs.platforms', v)} /></div>
        <div><span className="label">Page types</span><Chips options={PAGE_NICHES} value={p.niches} onChange={(v) => setIn('prefs.niches', v)} /><span className="text-xs text-muted mt-1 block">Pages of these types are recommended first. Leave empty to welcome all page types.</span></div>
        <div className="grid sm:grid-cols-2 gap-4">
          <Field label="Country"><select className="field" value={p.country} onChange={(e) => setIn('prefs.country', e.target.value)}>{COUNTRIES.map((o) => <option key={o}>{o}</option>)}</select></Field>
          <Field label="Language"><select className="field" value={p.language} onChange={(e) => setIn('prefs.language', e.target.value)}>{['Any', ...LANGUAGES].map((o) => <option key={o}>{o}</option>)}</select></Field>
          <Field label="Minimum account size"><select className="field" value={p.minFollowers} onChange={(e) => setIn('prefs.minFollowers', +e.target.value)}>{[[0, 'Any'], [1000, '1K+ followers'], [5000, '5K+ followers'], [10000, '10K+ followers'], [50000, '50K+ followers'], [100000, '100K+ followers']].map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></Field>
          <Field label="Average views per post"><select className="field" value={p.minAvgViews} onChange={(e) => setIn('prefs.minAvgViews', +e.target.value)}>{[[0, 'Any'], [1000, '1K+'], [5000, '5K+'], [20000, '20K+']].map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></Field>
          <Field label="Engagement rate"><select className="field" value={p.engagement} onChange={(e) => setIn('prefs.engagement', e.target.value)}>{['Any', '2%+', '4%+', '6%+'].map((o) => <option key={o}>{o}</option>)}</select></Field>
          <Field label="Clipper reputation tier"><select className="field" value={p.minTier} onChange={(e) => setIn('prefs.minTier', e.target.value)}><option value="beginner">All tiers (Beginner+)</option><option value="verified">Verified and Premium</option><option value="premium">Premium only</option></select></Field>
        </div>
      </div>
      <aside className="rounded-2xl border border-accent/40 bg-accent/5 p-5 h-fit lg:sticky lg:top-24">
        <Users className="text-sky" /><div className="text-sm text-muted mt-3">Estimated eligible clippers</div>
        <div className="font-display text-4xl font-extrabold mt-1">{num(Math.max(3, pool))}</div>
        <p className="text-xs text-muted mt-2">Demo estimate from a simulated pool of 1,240 clippers. Narrower preferences mean fewer, more targeted pages.</p>
        {p.minTier === 'premium' && <Badge tone="amber" className="mt-3">Shown as a Premium-only campaign</Badge>}
      </aside>
    </div>
  );
}

function StepBudget({ d, set }) {
  const e = campaignEconomics(d);
  const low = d.cpm < PLATFORM.minCpm;
  return (
    <div className="grid lg:grid-cols-[1fr_340px] gap-6">
      <div className="space-y-5">
        <H title="Budget and CPM" sub={`You choose the price. Minimum CPM is ${inr(PLATFORM.minCpm)} per 1,000 verified views, with no maximum.`} />
        <div className="grid sm:grid-cols-2 gap-4">
          <Field label="Total campaign budget (₹)" hint="Hard cap. Clippers stop earning when it's used."><input type="number" min="1000" step="500" className="field" value={d.budget} onChange={(ev) => set('budget', +ev.target.value)} /></Field>
          <Field label="CPM: ₹ per 1,000 verified views" hint={low ? <span className="text-red-300">Minimum CPM is {inr(PLATFORM.minCpm)}.</span> : 'Higher CPMs attract more and better clippers.'}><input type="number" min={PLATFORM.minCpm} className={cx('field', low && '!border-red-400')} value={d.cpm} onChange={(ev) => set('cpm', +ev.target.value)} /></Field>
          <Field label="Maximum earning per clipper (₹)" hint="Spreads your budget across more pages."><input type="number" min="100" step="100" className="field" value={d.maxPerClipper} onChange={(ev) => set('maxPerClipper', +ev.target.value)} /></Field>
          <Field label="Campaign duration"><select className="field" value={d.durationDays} onChange={(ev) => set('durationDays', +ev.target.value)}>{[7, 14, 21, 30, 45, 60].map((n) => <option key={n} value={n}>{n} days</option>)}</select></Field>
        </div>
        <div className="flex flex-wrap gap-2"><span className="text-sm text-muted self-center">Presets:</span>{[[15000, 50, 3000], [50000, 50, 5000], [100000, 75, 8000]].map(([b, c, m]) => <Button key={b} size="sm" variant="secondary" onClick={() => { set('budget', b); set('cpm', c); set('maxPerClipper', m); }}>{inr(b)} · {inr(c)} CPM</Button>)}</div>
        <div className="rounded-xl bg-bg/60 border border-line p-4 text-sm text-muted"><b className="text-white">How clippers earn:</b> verified views ÷ 1,000 × CPM. At {inr(d.cpm)} CPM, a clip with 20,000 verified views earns {inr((20000 / 1000) * d.cpm)}.</div>
      </div>
      <aside className="rounded-2xl border border-accent/40 bg-accent/5 p-5 h-fit lg:sticky lg:top-24">
        <div className="flex items-center gap-2 font-semibold"><Calculator size={17} className="text-sky" />Live calculator</div>
        <div className="mt-4 text-sm text-muted">Potential eligible views</div>
        <div className="font-display text-4xl font-extrabold">{compact(e.eligibleViews)}</div>
        <div className="text-xs text-muted">{num(e.eligibleViews)} views = {inr(d.budget)} ÷ {inr(d.cpm)} × 1,000</div>
        <div className="mt-4 space-y-2 text-sm">
          {[['Views per clipper at cap', num(e.viewsPerClipperCap)], ['Clippers needed to use full budget', `${e.minClippers}+`], ['Daily spend if evenly paced', inr(d.budget / d.durationDays)]].map(([k, v]) => <div key={k} className="flex justify-between gap-3"><span className="text-muted">{k}</span><span className="font-medium whitespace-nowrap">{v}</span></div>)}
        </div>
        <div className="mt-4 pt-4 border-t border-line space-y-2 text-sm">
          <div className="flex justify-between"><span className="text-muted">Clipper payout pool</span><span>{inr(e.budget)}</span></div>
          <div className="flex justify-between"><span className="text-muted">Platform fee ({e.feeRate * 100}%)</span><span>{inr(e.fee)}</span></div>
          <div className="flex justify-between font-bold text-base pt-1"><span>Total payable</span><span>{inr(e.payable)}</span></div>
        </div>
      </aside>
    </div>
  );
}

function StepReview({ d, goStep, onPaid }) {
  const { s, do: act } = useStore();
  const f = fundingBreakdown(d.budget);
  const bal = s.wallets.creator.balance;
  const [m, setM] = useState('upi');
  const [phase, setPhase] = useState('idle');
  const methods = [['upi', 'UPI', Smartphone], ['card', 'Card', CreditCard], ['net', 'Net banking', Landmark], ['wallet', `Wallet (${inr(bal)})`, Wallet]];
  const pay = () => { setPhase('busy'); setTimeout(() => { act('fund', { id: d.id, method: m, methodLabel: methods.find((x) => x[0] === m)[1].replace(/ \(.*/, '') }); onPaid(); }, 1800); };
  const Block = ({ i, t, children }) => <div className="rounded-2xl border border-line p-4"><div className="flex justify-between items-center mb-2"><div className="font-semibold">{t}</div><button onClick={() => goStep(i)} className="text-xs text-sky inline-flex items-center gap-1 hover:underline"><Pencil size={12} />Edit</button></div><div className="text-sm text-muted space-y-1">{children}</div></div>;
  return (
    <div className="grid lg:grid-cols-[1fr_360px] gap-6">
      <div className="space-y-4">
        <H title="Review and fund" sub="Check everything, then pay to launch. The campaign activates only after payment succeeds." />
        <Block i={0} t="Campaign details"><div className="text-white font-medium">{d.title}</div><div>{d.description}</div><div>{d.category} · {d.objective} · {d.durationDays} days · {d.platforms.join(' + ')}</div></Block>
        <Block i={1} t={`Source footage (${d.footage.length} files)`}><div className="flex gap-2 overflow-x-auto pt-1">{d.footage.map((x) => <img key={x.id} src={x.thumb} alt={x.name} title={x.name} className="w-24 h-14 rounded-lg object-cover shrink-0" />)}</div></Block>
        <Block i={2} t="Editing specifications"><div>{d.specs.aspect} · {d.specs.duration} · {d.specs.resolution} · {d.specs.style}</div><div>Subtitles: {d.specs.subtitles.on ? `${d.specs.subtitles.font}, ${d.specs.subtitles.position}, ${d.specs.subtitles.animation}` : 'optional'}</div>{d.specs.branding.hashtags && <div>Hashtags: {d.specs.branding.hashtags}</div>}{d.specs.restrictions.words && <div>Prohibited: {d.specs.restrictions.words}</div>}</Block>
        <Block i={3} t="Clipper preferences"><div>{d.prefs.platforms.join(', ')} · {d.prefs.niches.join(', ') || 'All page types'} · {d.prefs.country} · {d.prefs.language}</div><div>Min. {num(d.prefs.minFollowers)} followers · {d.prefs.minTier === 'beginner' ? 'All tiers' : d.prefs.minTier === 'verified' ? 'Verified+' : 'Premium only'}</div></Block>
        <Block i={4} t="Budget and CPM"><div>{inr(d.cpm)} CPM · {inr(d.budget)} budget · up to {inr(d.maxPerClipper)} per clipper</div></Block>
      </div>
      <aside className="rounded-2xl border border-line bg-bg/60 p-5 h-fit lg:sticky lg:top-24">
        <div className="font-semibold mb-3">Payment summary</div>
        <div className="space-y-2.5 text-sm">
          <div className="flex justify-between"><span className="text-muted">Campaign budget<span className="block text-xs">Clipper payout pool</span></span><span>{inr(f.budget)}</span></div>
          <div className="flex justify-between"><span className="text-muted">Platform campaign fee ({f.feeRate * 100}%)<span className="block text-xs">On budget, refunded on unused funds</span></span><span>{inr(f.fee)}</span></div>
          <div className="flex justify-between font-bold text-lg pt-2 border-t border-line"><span>Total payable</span><span>{inr(f.payable)}</span></div>
        </div>
        <div className="mt-4 flex gap-2 text-xs text-muted rounded-xl border border-line p-3"><Info size={14} className="shrink-0 text-sky mt-0.5" />Unused budget is refunded with its share of the fee after the campaign closes and views are verified. Pending clipper earnings stay reserved until then.</div>
        <div className="mt-4 grid grid-cols-2 gap-2">{methods.map(([k, l, I]) => <button key={k} disabled={k === 'wallet' && bal < f.payable} onClick={() => setM(k)} className={cx('rounded-xl border p-2.5 text-left text-sm disabled:opacity-40', m === k ? 'border-accent bg-accent/10' : 'border-line')}><I size={16} className="text-sky mb-1" />{l}</button>)}</div>
        <Button size="lg" className="w-full mt-4" disabled={phase === 'busy'} icon={phase === 'busy' ? Loader2 : undefined} onClick={pay}>{phase === 'busy' ? 'Processing payment…' : `Pay ${inr(f.payable)} and launch`}</Button>
        <SimNote className="mt-3">Payment is simulated. No real gateway is called.</SimNote>
      </aside>
    </div>
  );
}

function Success({ c }) {
  const { go, do: act } = useStore();
  return (
    <div className="card p-8 sm:p-12 text-center max-w-2xl mx-auto animate-rise">
      <div className="mx-auto w-16 h-16 rounded-full bg-emerald-500/15 grid place-items-center"><CheckCircle2 size={34} className="text-emerald-300" /></div>
      <h1 className="text-3xl font-bold mt-5">Your campaign is live</h1>
      <p className="text-muted mt-2">"{c?.title}" is now in the marketplace. Eligible clippers can join right away. Payment ref {c?.paymentRef}.</p>
      <div className="flex flex-wrap gap-3 justify-center mt-7">
        <Button variant="secondary" onClick={() => go('campaign', { id: c.id })}>View campaign</Button>
        <Button icon={Scissors} onClick={() => act('switchRole', { role: 'clipper' })}>Switch to clipper to see it</Button>
      </div>
    </div>
  );
}
