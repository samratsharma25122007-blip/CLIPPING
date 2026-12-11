import { useState } from 'react';
import { Bell, CheckCircle2, AlertTriangle, PieChart, Flag, BadgeCheck, Wallet, Crown, Megaphone, Inbox, XCircle } from 'lucide-react';
import { useStore } from '../../store/store';
import { Button, Empty, PageHead, Segmented, cx } from '../../components/ui';
import { ago } from '../../lib/format';

const ICON = { approved: [CheckCircle2, 'text-emerald-300 bg-emerald-500/10'], revision: [AlertTriangle, 'text-amber-300 bg-amber-500/10'], rejected: [XCircle, 'text-red-300 bg-red-500/10'], budget: [PieChart, 'text-sky bg-accent/10'], ended: [Flag, 'text-muted bg-white/5'], verified: [BadgeCheck, 'text-sky bg-accent/10'], payout: [Wallet, 'text-emerald-300 bg-emerald-500/10'], premium: [Crown, 'text-amber-300 bg-amber-500/10'], campaign: [Megaphone, 'text-sky bg-accent/10'], submission: [Inbox, 'text-sky bg-accent/10'], paid: [CheckCircle2, 'text-emerald-300 bg-emerald-500/10'] };

export default function Notifications() {
  const { s, go, do: act } = useStore();
  const role = s.session.role;
  const [f, setF] = useState('all');
  const list = s.notifications.filter((n) => n.role === role && (f === 'all' || !n.read));
  return (
    <div className="max-w-3xl">
      <PageHead title="Notifications" sub={role === 'creator' ? 'Submissions, budget alerts and campaign updates.' : 'Approvals, verified views, payouts and new campaigns.'} actions={<Button variant="secondary" onClick={() => act('readAll', { role })}>Mark all read</Button>} />
      <Segmented className="mb-4" options={[['all', 'All'], ['unread', 'Unread']]} value={f} onChange={setF} />
      {list.length ? <div className="card divide-y divide-line overflow-hidden">{list.map((n) => { const [I, c] = ICON[n.kind] || [Bell, 'text-sky bg-accent/10']; return (
        <button key={n.id} onClick={() => { act('readNotif', { id: n.id }); n.link && go(n.link.page, n.link.id ? { id: n.link.id } : {}); }} className={cx('w-full flex gap-4 px-5 py-4 text-left hover:bg-white/5', !n.read && 'bg-accent/5')}>
          <span className={cx('w-10 h-10 rounded-xl grid place-items-center shrink-0', c)}><I size={18} /></span>
          <span className="flex-1"><span className="block text-sm">{n.text}</span><span className="text-xs text-muted">{ago(n.at)}</span></span>
          {!n.read && <span className="w-2.5 h-2.5 rounded-full bg-sky mt-1.5" />}
        </button>); })}</div> : <Empty icon={Bell} title="You're all caught up" />}
    </div>
  );
}
