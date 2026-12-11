import { useState } from 'react';
import { Compass, FolderOpen, Film, Wallet, Trophy, Crown, UserCircle, LayoutGrid, PlusCircle, Inbox, ChartColumn, Bell, LogOut, Menu, X, RotateCcw, ListChecks, Check, ChevronRight, Info, Scissors, Clapperboard } from 'lucide-react';
import { useStore, JOURNEY, subsForCreator } from '../store/store';
import { CREATORS } from '../data/seed';
import { cx, Avatar, Modal, Button, Progress } from './ui';
import { ago } from '../lib/format';

export const Logo = ({ onClick }) => (
  <button onClick={onClick} className="flex items-center gap-2 font-display font-extrabold text-lg tracking-tight">
    <span className="relative w-8 h-8 rounded-xl bg-accent grid place-items-center">
      <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round"><path d="M5 17V7l7 5-7 5z" fill="#fff" /><path d="M14 8c2 1 3 2.4 3 4s-1 3-3 4" /><path d="M17 5c3 1.6 4.5 4 4.5 7s-1.5 5.4-4.5 7" opacity=".6" /></svg>
    </span>
    Reelay
  </button>
);

const NAV = {
  clipper: [['marketplace', 'Explore Campaigns', Compass], ['mycampaigns', 'My Campaigns', FolderOpen], ['submissions', 'My Submissions', Film], ['earnings', 'Earnings', Wallet], ['leaderboard', 'Leaderboard', Trophy], ['premium', 'Premium Status', Crown], ['profile', 'Profile', UserCircle]],
  creator: [['overview', 'Overview', LayoutGrid], ['campaigns', 'My Campaigns', FolderOpen], ['create', 'Create Campaign', PlusCircle], ['review', 'Submitted Clips', Inbox], ['analytics', 'Analytics', ChartColumn], ['wallet', 'Wallet', Wallet], ['profile', 'Profile', UserCircle]],
};

export function RoleSwitch({ compact }) {
  const { s, do: act, toast } = useStore();
  const role = s.session.role;
  const sw = (r) => { if (r === role) return; act('switchRole', { role: r }); toast(r === 'creator' ? 'Switched to creator mode (GamerX)' : 'Switched to clipper mode (Arjun Mehta)', 'info'); };
  return (
    <div className="inline-flex p-1 rounded-xl bg-bg border border-line" role="group" aria-label="Demo role">
      {[['creator', 'Creator', Clapperboard], ['clipper', 'Clipper', Scissors]].map(([r, l, I]) => (
        <button key={r} onClick={() => sw(r)} aria-label={`${l} mode`} title={`${l} mode`} className={cx('h-8 px-3 rounded-lg text-sm font-semibold inline-flex items-center gap-1.5 transition', role === r ? 'bg-accent text-white' : 'text-muted hover:text-white')}>
          <I size={14} />{!compact && l}{compact && <span className="sm:inline hidden">{l}</span>}
        </button>
      ))}
    </div>
  );
}

function NotifBell() {
  const { s, go, do: act } = useStore();
  const [open, setOpen] = useState(false);
  const role = s.session.role;
  const list = s.notifications.filter((n) => n.role === role);
  const unread = list.filter((n) => !n.read).length;
  return (
    <div className="relative">
      <button onClick={() => setOpen(!open)} className="relative w-10 h-10 grid place-items-center rounded-xl hover:bg-white/5 text-muted hover:text-white" aria-label="Notifications">
        <Bell size={19} />
        {unread > 0 && <span className="absolute top-1.5 right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-accent text-[11px] font-bold text-white grid place-items-center">{unread}</span>}
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-30" onClick={() => setOpen(false)} />
          <div className="absolute right-0 mt-2 w-[min(92vw,380px)] card z-40 shadow-2xl animate-rise overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3 border-b border-line">
              <span className="font-semibold">Notifications</span>
              <button className="text-xs text-sky hover:underline" onClick={() => act('readAll', { role })}>Mark all read</button>
            </div>
            <div className="max-h-96 overflow-y-auto">
              {list.slice(0, 8).map((n) => (
                <button key={n.id} onClick={() => { act('readNotif', { id: n.id }); setOpen(false); n.link && go(n.link.page, n.link.id ? { id: n.link.id } : {}); }}
                  className={cx('w-full text-left px-4 py-3 border-b border-line/60 hover:bg-white/5 flex gap-3', !n.read && 'bg-accent/5')}>
                  <span className={cx('mt-1.5 w-2 h-2 rounded-full shrink-0', n.read ? 'bg-transparent' : 'bg-sky')} />
                  <span><span className="block text-sm">{n.text}</span><span className="text-xs text-muted">{ago(n.at)}</span></span>
                </button>
              ))}
              {!list.length && <div className="p-6 text-center text-muted text-sm">You're all caught up.</div>}
            </div>
            <button onClick={() => { setOpen(false); go('notifications'); }} className="w-full py-3 text-sm text-sky hover:bg-white/5">View all notifications</button>
          </div>
        </>
      )}
    </div>
  );
}

export function JourneyPanel() {
  const { s, do: act, go } = useStore();
  const open = s.journeyOpen;
  const done = JOURNEY.filter(([k]) => s.journey[k]).length;
  const nextIdx = JOURNEY.findIndex(([k]) => !s.journey[k]);
  return (
    <>
      <button onClick={() => act('journeyOpen', { open: !open })} className="fixed z-40 bottom-4 right-4 h-12 pl-4 pr-5 rounded-full bg-accent text-white font-semibold shadow-[0_10px_30px_-8px_rgba(37,99,235,.9)] flex items-center gap-2 hover:bg-blue-500">
        <ListChecks size={18} />Demo guide <span className="text-white/70 text-sm">{done}/20</span>
      </button>
      {open && (
        <div className="fixed z-40 bottom-20 right-4 w-[min(92vw,360px)] card shadow-2xl animate-rise flex flex-col max-h-[70vh]">
          <div className="px-4 pt-4 pb-3 border-b border-line">
            <div className="flex items-center justify-between"><span className="font-bold">20-step demo journey</span><button onClick={() => act('journeyOpen', { open: false })} className="text-muted hover:text-white p-1" aria-label="Close guide"><X size={16} /></button></div>
            <Progress value={(done / 20) * 100} className="mt-3" />
            <p className="text-xs text-muted mt-2">Steps tick automatically as you use the product.</p>
          </div>
          <ol className="overflow-y-auto p-2">
            {JOURNEY.map(([k, label], i) => (
              <li key={k} className={cx('flex items-center gap-3 px-2 py-2 rounded-lg text-sm', i === nextIdx && 'bg-accent/10')}>
                <span className={cx('w-6 h-6 rounded-full grid place-items-center text-xs font-bold shrink-0', s.journey[k] ? 'bg-emerald-500/20 text-emerald-300' : i === nextIdx ? 'bg-accent text-white' : 'bg-bg text-muted border border-line')}>{s.journey[k] ? <Check size={13} /> : i + 1}</span>
                <span className={s.journey[k] ? 'text-muted line-through' : ''}>{label}</span>
              </li>
            ))}
          </ol>
          <div className="p-3 border-t border-line flex gap-2">
            <Button size="sm" variant="secondary" className="flex-1" icon={RotateCcw} onClick={() => { act('reset'); go('landing'); }}>Reset demo data</Button>
          </div>
        </div>
      )}
    </>
  );
}

export function AboutModal({ open, onClose }) {
  return (
    <Modal open={open} onClose={onClose} title="About this demo" wide footer={<Button onClick={onClose}>Got it</Button>}>
      <div className="space-y-4 text-sm text-muted leading-relaxed">
        <p className="text-white">Reelay is a working frontend prototype of a performance-based content distribution marketplace. All people, campaigns and numbers are fictional sample data.</p>
        <div><div className="text-white font-semibold mb-1">Simulated in this demo</div>
          <ul className="list-disc pl-5 space-y-1"><li>Login and signup (no real authentication).</li><li>Payments, top-ups and withdrawals (no real gateway).</li><li>File uploads and downloads (files stay in your browser).</li><li>Automated clip verification. No AI or FFmpeg actually runs.</li><li>Instagram and YouTube connections and view analytics (future integrations).</li></ul></div>
        <div><div className="text-white font-semibold mb-1">Assumptions</div>
          <ul className="list-disc pl-5 space-y-1">
            <li>10% campaign fee is charged on the budget at funding; the fee on unused, refunded budget is returned at closure. Configurable in <code className="text-sky">src/config/platform.js</code>.</li>
            <li>Minimum CPM ₹30. Earnings = eligible views ÷ 1,000 × CPM, capped by the per-clipper cap and the remaining budget.</li>
            <li>Views move from pending to verified only after (simulated) platform verification; 4% suspicious and 1% rejected views are excluded.</li>
            <li>Any clipper matching a campaign's preferences can join instantly; creators never approve participants one by one.</li>
            <li>Premium clippers get a 1.5× per-clipper earning cap where the budget allows.</li>
            <li>No withdrawal fee. Minimum withdrawal ₹100.</li>
          </ul></div>
        <p>Your progress is saved in this browser. Use <b className="text-white">Reset demo data</b> in the demo guide or the top bar to start over.</p>
      </div>
    </Modal>
  );
}

export function AppShell({ children }) {
  const { s, go, do: act } = useStore();
  const [menu, setMenu] = useState(false);
  const [about, setAbout] = useState(false);
  const role = s.session.role;
  const page = s.route.page;
  const pendingReviews = role === 'creator' ? subsForCreator(s).filter((x) => x.review === 'pending' && x.verification.status !== 'needs_revision').length : 0;
  const me = role === 'creator' ? { name: 'GamerX', sub: '@gamerx · Creator', avatar: CREATORS.cr_me.avatar } : { name: s.clipperProfile.name, sub: '@' + s.clipperProfile.handle + ' · ' + { beginner: 'Beginner', verified: 'Verified', premium: 'Premium' }[s.clipperProfile.tier], avatar: s.clipperProfile.avatar };
  const nav = NAV[role];
  const Side = (
    <nav className="flex flex-col gap-1 p-3">
      {nav.map(([k, l, I]) => (
        <button key={k} onClick={() => { go(k); setMenu(false); }}
          className={cx('h-11 px-3 rounded-xl flex items-center gap-3 text-sm font-medium transition', page === k || (k === 'marketplace' && page === 'campaign' && role === 'clipper') || (k === 'campaigns' && page === 'campaign' && role === 'creator') ? 'bg-accent/15 text-white' : 'text-muted hover:text-white hover:bg-white/5')}>
          <I size={18} className={page === k ? 'text-sky' : ''} /><span className="flex-1 text-left">{l}</span>
          {k === 'review' && pendingReviews > 0 && <span className="text-xs bg-accent text-white rounded-full px-2 py-0.5">{pendingReviews}</span>}
        </button>
      ))}
    </nav>
  );
  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-30 h-16 bg-bg/85 backdrop-blur border-b border-line flex items-center gap-3 px-3 sm:px-5">
        <button className="lg:hidden p-2 rounded-lg text-muted hover:text-white" onClick={() => setMenu(true)} aria-label="Menu"><Menu size={20} /></button>
        <Logo onClick={() => go(role === 'creator' ? 'overview' : 'marketplace')} />
        <span className="hidden md:inline text-xs text-muted border border-line rounded-full px-2 py-0.5 ml-1">Demo</span>
        <div className="flex-1" />
        <span className="hidden md:inline text-xs text-muted mr-1">Viewing as</span>
        <RoleSwitch compact />
        <NotifBell />
        <button onClick={() => setAbout(true)} className="hidden sm:grid w-10 h-10 place-items-center rounded-xl hover:bg-white/5 text-muted hover:text-white" aria-label="About this demo" title="About this demo"><Info size={19} /></button>
        <button onClick={() => go('profile')} className="hidden sm:flex items-center gap-2 pl-2"><Avatar src={me.avatar} size={34} /></button>
      </header>
      <div className="flex">
        <aside className="hidden lg:flex flex-col w-64 shrink-0 border-r border-line min-h-[calc(100vh-4rem)] sticky top-16 self-start h-[calc(100vh-4rem)]">
          <div className="p-4 flex items-center gap-3 border-b border-line"><Avatar src={me.avatar} size={40} /><div className="min-w-0"><div className="font-semibold truncate">{me.name}</div><div className="text-xs text-muted truncate">{me.sub}</div></div></div>
          {Side}
          <div className="mt-auto p-3 space-y-1 border-t border-line">
            <button onClick={() => setAbout(true)} className="w-full h-10 px-3 rounded-xl flex items-center gap-3 text-sm text-muted hover:text-white hover:bg-white/5"><Info size={17} />About this demo</button>
            <button onClick={() => { act('reset'); }} className="w-full h-10 px-3 rounded-xl flex items-center gap-3 text-sm text-muted hover:text-white hover:bg-white/5"><RotateCcw size={17} />Reset demo data</button>
            <button onClick={() => act('logout')} className="w-full h-10 px-3 rounded-xl flex items-center gap-3 text-sm text-muted hover:text-white hover:bg-white/5"><LogOut size={17} />Log out</button>
          </div>
        </aside>
        {menu && (
          <div className="lg:hidden fixed inset-0 z-50 bg-black/60" onClick={() => setMenu(false)}>
            <div className="w-72 h-full bg-bg border-r border-line animate-rise flex flex-col" onClick={(e) => e.stopPropagation()}>
              <div className="h-16 px-4 flex items-center justify-between border-b border-line"><Logo onClick={() => {}} /><button onClick={() => setMenu(false)} className="p-2 text-muted" aria-label="Close menu"><X size={18} /></button></div>
              {Side}
              <div className="mt-auto p-3 border-t border-line space-y-1">
                <button onClick={() => { setMenu(false); setAbout(true); }} className="w-full h-10 px-3 rounded-xl flex items-center gap-3 text-sm text-muted"><Info size={17} />About this demo</button>
                <button onClick={() => act('reset')} className="w-full h-10 px-3 rounded-xl flex items-center gap-3 text-sm text-muted"><RotateCcw size={17} />Reset demo data</button>
                <button onClick={() => act('logout')} className="w-full h-10 px-3 rounded-xl flex items-center gap-3 text-sm text-muted"><LogOut size={17} />Log out</button>
              </div>
            </div>
          </div>
        )}
        <main className="flex-1 min-w-0 px-4 sm:px-6 lg:px-8 py-6 sm:py-8 pb-28 max-w-[1240px] mx-auto w-full">{children}</main>
      </div>
      <AboutModal open={about} onClose={() => setAbout(false)} />
    </div>
  );
}
