import { useState } from 'react';
import { ArrowRight, Upload, Scissors, ShieldCheck, Wallet, Target, Gauge, Users, Rocket, Clapperboard, IndianRupee, Crown, ChevronDown, Eye, Megaphone, Menu, X, BadgeCheck } from 'lucide-react';
import { useStore } from '../store/store';
import { Logo } from '../components/Layout';
import { CampaignCard } from '../components/CampaignCard';
import { Avatar, Button, cx, PlatformIcon } from '../components/ui';
import { avatar } from '../lib/art';
import { inr } from '../lib/format';
import { CREATORS } from '../data/seed';

const STEPS = [
  [Rocket, 'Creator launches a campaign', 'Upload footage, set editing rules, pick a CPM and fund a budget.'],
  [Scissors, 'Clippers edit and submit', 'Eligible clippers join instantly, download footage and upload edits.'],
  [ShieldCheck, 'Clips are checked and approved', 'Automated checks plus a quick creator review keep quality high.'],
  [Eye, 'Clips go live, views are verified', 'Clippers post on their pages. Only verified views are paid.'],
];
const FAQ = [
  ['Who approves which clippers can join?', 'Nobody, one by one. Creators set preferences such as platform, niche, language and minimum audience, and every clipper who matches can join instantly.'],
  ['How are clippers paid?', 'Per 1,000 verified views at the campaign CPM. 20,000 verified views at ₹50 CPM earns ₹1,000, up to each campaign\'s per-clipper cap.'],
  ['What does the platform charge?', 'A 10% campaign fee on the funded budget. If budget goes unused it is refunded with its share of the fee. Clippers pay no withdrawal fee.'],
  ['Are screenshots accepted as proof of views?', 'No. Views count only after they are verified through the platform\'s view tracking, never from screenshots or typed-in numbers.'],
  ['How does someone become a Premium clipper?', 'By performance only: high approval rate, consistent publishing, genuine views and a clean copyright record. It cannot be bought.'],
];
const QUOTES = [
  ['Sneha Kulkarni', 'Variety streamer', 'My clutch moments now show up on pages I never could have reached myself, and I only pay for real views.'],
  ['Harsh Vardhan', 'Meme page owner, 180K', 'I open the marketplace, grab footage, edit in CapCut and get paid weekly. No pitching, no DMs.'],
  ['Pooja Rathi', 'Podcast host', 'Setting subtitle style and banned words once saved me hours of back-and-forth with editors.'],
];

export default function Landing() {
  const { s, go } = useStore();
  const [open, setOpen] = useState(0);
  const [nav, setNav] = useState(false);
  const featured = s.campaigns.filter((c) => c.status === 'active').slice(0, 3);
  const scroll = (id) => { setNav(false); document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' }); };
  const auth = (role, mode = 'signup') => go('auth', { role, mode });
  const links = [['explore', 'Explore Campaigns'], ['how', 'How It Works'], ['creators', 'For Creators'], ['clippers', 'For Clippers']];

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-30 bg-bg/85 backdrop-blur border-b border-line">
        <div className="max-w-[1240px] mx-auto h-16 px-4 sm:px-6 flex items-center gap-6">
          <Logo onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} />
          <nav className="hidden md:flex gap-6 text-sm text-muted">{links.map(([id, l]) => <button key={id} onClick={() => scroll(id)} className="hover:text-white">{l}</button>)}</nav>
          <div className="flex-1" />
          <button onClick={() => go('auth', { mode: 'login' })} className="hidden sm:block text-sm text-muted hover:text-white font-medium">Login</button>
          <Button size="sm" onClick={() => go('auth', { mode: 'signup' })}>Get Started</Button>
          <button className="md:hidden p-2 text-muted" onClick={() => setNav(!nav)} aria-label="Menu">{nav ? <X size={20} /> : <Menu size={20} />}</button>
        </div>
        {nav && <div className="md:hidden border-t border-line px-4 py-3 flex flex-col">{links.map(([id, l]) => <button key={id} onClick={() => scroll(id)} className="text-left py-2.5 text-muted">{l}</button>)}<button onClick={() => go('auth', { mode: 'login' })} className="text-left py-2.5 text-muted">Login</button></div>}
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none" style={{ background: 'radial-gradient(900px 480px at 78% 10%, rgba(37,99,235,.28), transparent 60%)' }} />
        <div className="relative max-w-[1240px] mx-auto px-4 sm:px-6 pt-14 sm:pt-20 pb-16 grid lg:grid-cols-[1.05fr_1fr] gap-12 items-center">
          <div>
            <span className="chip border border-accent/40 bg-accent/10 text-sky mb-5"><Megaphone size={13} />Turn content into distribution. Get discovered everywhere.</span>
            <h1 className="text-4xl sm:text-5xl lg:text-[56px] font-extrabold leading-[1.04] [text-wrap:balance]">Your Content Deserves To Be Everywhere.</h1>
            <p className="mt-5 text-lg text-muted max-w-xl">Turn your content into a distribution network. Launch campaigns, work with independent clippers and get your content seen across social media.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button size="lg" iconRight={ArrowRight} onClick={() => auth('creator')}>Launch a Campaign</Button>
              <Button size="lg" variant="secondary" icon={Scissors} onClick={() => auth('clipper')}>Become a Clipper</Button>
            </div>
            <div className="mt-8 flex items-center gap-3 text-sm text-muted">
              <div className="flex -space-x-2">{['a1', 'b2', 'c3', 'd4', 'e5'].map((k) => <Avatar key={k} src={avatar(k)} size={32} className="ring-2 ring-bg" />)}</div>
              <span>Pay only for verified views. Minimum CPM {inr(30)}.</span>
            </div>
          </div>
          {/* Product picture: a live campaign and the money flow */}
          <div className="relative pb-12">
            <div className="card p-4 sm:p-5 shadow-2xl rotate-[-1deg]">
              <div className="flex items-center gap-3">
                <Avatar src={CREATORS.cr_me.avatar} size={44} />
                <div className="flex-1 min-w-0"><div className="font-semibold">GamerX</div><div className="text-xs text-muted">Gaming Highlights Distribution</div></div>
                <div className="text-right"><div className="text-xs text-muted">CPM</div><div className="font-display font-extrabold text-xl">₹50</div></div>
              </div>
              <div className="grid grid-cols-3 gap-2 mt-4">
                {['Gaming', 'Comedy', 'Music'].map((cat, i) => <div key={cat} className="aspect-[9/14] rounded-xl overflow-hidden relative bg-bg"><img src={featured[i]?.thumb} alt="" className="w-full h-full object-cover" /><div className="absolute bottom-0 inset-x-0 p-2 text-[11px] bg-gradient-to-t from-black/80"><div className="flex items-center gap-1"><Eye size={11} />{['48.2K', '31.7K', '22.9K'][i]}</div></div><span className="absolute top-2 left-2 text-white/90"><PlatformIcon p={i === 1 ? 'YouTube' : 'Instagram'} size={15} /></span></div>)}
              </div>
              <div className="mt-4 grid grid-cols-3 gap-2 text-center text-xs">
                <div className="rounded-xl bg-bg p-2.5"><div className="text-muted">Budget</div><div className="font-bold text-sm mt-0.5">₹50,000</div></div>
                <div className="rounded-xl bg-bg p-2.5"><div className="text-muted">Verified views</div><div className="font-bold text-sm mt-0.5">4.1L</div></div>
                <div className="rounded-xl bg-bg p-2.5"><div className="text-muted">Clippers</div><div className="font-bold text-sm mt-0.5">38</div></div>
              </div>
            </div>
            <div className="absolute bottom-0 -left-2 sm:-left-8 card px-4 py-3 shadow-2xl flex items-center gap-3 rotate-[2deg] animate-rise">
              <span className="w-9 h-9 rounded-xl bg-emerald-500/15 text-emerald-300 grid place-items-center"><IndianRupee size={17} /></span>
              <div><div className="text-xs text-muted">Payout to @arjun.edits</div><div className="font-bold">+₹1,000 · 20K verified views</div></div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="border-y border-line bg-panel/40">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6 py-8 grid grid-cols-2 md:grid-cols-4 gap-6">
          {[['₹42L+', 'paid to clippers'], ['18.6Cr', 'verified views'], ['1,240', 'active clippers'], ['310', 'campaigns launched']].map(([v, l]) => <div key={l}><div className="font-display text-3xl font-extrabold">{v}</div><div className="text-muted text-sm">{l}</div></div>)}
        </div>
        <p className="max-w-[1240px] mx-auto px-4 sm:px-6 pb-4 text-xs text-muted/70">Demo figures for illustration only.</p>
      </section>

      {/* Featured campaigns */}
      <section id="explore" className="max-w-[1240px] mx-auto px-4 sm:px-6 py-16 sm:py-20">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
          <div><h2 className="text-3xl sm:text-4xl font-bold">Live campaigns, ready to clip</h2><p className="text-muted mt-2">Pick a campaign, grab the footage and start earning per verified view.</p></div>
          <Button variant="outline" iconRight={ArrowRight} onClick={() => auth('clipper')}>Explore all campaigns</Button>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">{featured.map((c) => <CampaignCard key={c.id} c={c} onOpen={() => auth('clipper')} onJoin={() => auth('clipper')} />)}</div>
      </section>

      {/* How it works */}
      <section id="how" className="bg-panel/40 border-y border-line">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6 py-16 sm:py-20">
          <h2 className="text-3xl sm:text-4xl font-bold max-w-2xl">How it works</h2>
          <p className="text-muted mt-2 max-w-2xl">A marketplace, not an agency: creators fund distribution, clippers do the editing and posting, and money moves only on verified results.</p>
          <div className="mt-10 grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {STEPS.map(([I, t, d], i) => (
              <div key={t} className="card p-5 relative">
                <div className="flex items-center justify-between"><span className="w-11 h-11 rounded-xl bg-accent/15 text-sky grid place-items-center"><I size={20} /></span><span className="font-display text-4xl font-extrabold text-line">{i + 1}</span></div>
                <h3 className="font-bold mt-4">{t}</h3><p className="text-sm text-muted mt-1.5">{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits */}
      <section className="max-w-[1240px] mx-auto px-4 sm:px-6 py-16 sm:py-20 grid lg:grid-cols-2 gap-6">
        {[
          ['creators', 'For creators', 'Streamers, comedians, podcasters, musicians and personalities.', Clapperboard, [[Target, 'Pay only for verified views', 'Set any CPM from ₹30 and a hard budget cap.'], [Gauge, 'Full control of the edit', 'Aspect ratio, subtitles, branding, banned words and references.'], [Users, 'Hundreds of pages at once', 'Eligible clippers join automatically, no approvals needed.'], [Wallet, 'Unused budget comes back', 'Refunded with its share of the fee when the campaign closes.']], 'Launch a Campaign', 'creator'],
          ['clippers', 'For clippers', 'Editors and page owners on Instagram and YouTube.', Scissors, [[Upload, 'Ready-made source footage', 'Download raw clips and a clear brief for every campaign.'], [IndianRupee, 'Earn per 1,000 views', 'Transparent CPM, live earnings, no withdrawal fee.'], [Crown, 'Grow into Premium', 'Unlock exclusive campaigns and higher caps through performance.'], [BadgeCheck, 'No pitching', 'Join any campaign you are eligible for in one tap.']], 'Become a Clipper', 'clipper'],
        ].map(([id, t, sub, I, items, cta, role]) => (
          <div key={id} id={id} className="card p-6 sm:p-8 scroll-mt-20">
            <div className="flex items-center gap-3"><span className="w-11 h-11 rounded-xl bg-accent text-white grid place-items-center"><I size={20} /></span><div><h2 className="text-2xl font-bold">{t}</h2><p className="text-sm text-muted">{sub}</p></div></div>
            <div className="mt-6 grid sm:grid-cols-2 gap-4">{items.map(([J, a, b]) => <div key={a} className="rounded-xl bg-bg/60 border border-line p-4"><J size={18} className="text-sky" /><div className="font-semibold mt-2">{a}</div><div className="text-sm text-muted mt-1">{b}</div></div>)}</div>
            <Button className="mt-6" iconRight={ArrowRight} onClick={() => auth(role)}>{cta}</Button>
          </div>
        ))}
      </section>

      {/* Testimonials */}
      <section className="bg-panel/40 border-y border-line">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6 py-16">
          <h2 className="text-3xl font-bold">What early users say</h2>
          <p className="text-xs text-muted mt-1">Sample testimonials from fictional demo profiles.</p>
          <div className="mt-8 grid md:grid-cols-3 gap-5">{QUOTES.map(([n, r, q]) => <figure key={n} className="card p-6"><blockquote className="text-[15px] leading-relaxed">“{q}”</blockquote><figcaption className="mt-5 flex items-center gap-3"><Avatar src={avatar(n)} size={40} /><div><div className="font-semibold text-sm">{n}</div><div className="text-xs text-muted">{r}</div></div></figcaption></figure>)}</div>
        </div>
      </section>

      {/* FAQ */}
      <section className="max-w-3xl mx-auto px-4 sm:px-6 py-16 sm:py-20">
        <h2 className="text-3xl font-bold mb-6">Questions, answered</h2>
        <div className="space-y-3">{FAQ.map(([q, a], i) => (
          <div key={q} className="card">
            <button onClick={() => setOpen(open === i ? -1 : i)} className="w-full flex items-center justify-between gap-4 p-5 text-left font-semibold" aria-expanded={open === i}>{q}<ChevronDown size={18} className={cx('shrink-0 transition', open === i && 'rotate-180')} /></button>
            {open === i && <p className="px-5 pb-5 -mt-1 text-muted text-sm leading-relaxed">{a}</p>}
          </div>
        ))}</div>
      </section>

      <section className="max-w-[1240px] mx-auto px-4 sm:px-6 pb-16">
        <div className="rounded-3xl bg-accent p-8 sm:p-12 flex flex-wrap items-center justify-between gap-6">
          <div><h2 className="text-3xl font-bold">Ready to be everywhere?</h2><p className="text-blue-100 mt-1">Launch your first campaign in under five minutes.</p></div>
          <div className="flex gap-3 flex-wrap"><Button size="lg" variant="secondary" className="!bg-white !text-accent !border-white" onClick={() => auth('creator')}>Launch a Campaign</Button><Button size="lg" variant="secondary" className="!bg-transparent !border-white/50" onClick={() => auth('clipper')}>Become a Clipper</Button></div>
        </div>
      </section>

      <footer className="border-t border-line">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6 py-10 grid sm:grid-cols-2 lg:grid-cols-4 gap-8 text-sm">
          <div><Logo onClick={() => window.scrollTo({ top: 0 })} /><p className="text-muted mt-3">Turn content into distribution. Get discovered everywhere.</p></div>
          <div><div className="font-semibold mb-3">Product</div><div className="space-y-2 text-muted">{links.map(([id, l]) => <button key={id} className="block hover:text-white" onClick={() => scroll(id)}>{l}</button>)}</div></div>
          <div><div className="font-semibold mb-3">Company</div><div className="space-y-2 text-muted"><p>About</p><p>Careers</p><p>Contact</p></div></div>
          <div><div className="font-semibold mb-3">Legal</div><div className="space-y-2 text-muted"><p>Terms</p><p>Privacy</p><p>Creator guidelines</p></div></div>
        </div>
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6 pb-8 text-xs text-muted">© 2026 Reelay · Interactive product demo with fictional data.</div>
      </footer>
    </div>
  );
}
