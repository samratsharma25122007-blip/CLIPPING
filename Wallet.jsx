import { useState } from 'react';
import { Wallet as WalletIcon, IndianRupee, Lock, PiggyBank, Plus, RotateCcw, ArrowDownLeft, Loader2, CheckCircle2 } from 'lucide-react';
import { useStore, myCampaigns } from '../../store/store';
import { CampaignStatus } from '../../components/CampaignCard';
import { Button, Field, Modal, PageHead, Segmented, SimNote, Stat, cx } from '../../components/ui';
import { inr, fmtDate } from '../../lib/format';
import { PLATFORM } from '../../config/platform';

function TopUp({ onClose }) {
  const { do: act, toast } = useStore();
  const [amt, setAmt] = useState(5000);
  const [m, setM] = useState('UPI');
  const [busy, setBusy] = useState(false);
  return (
    <Modal open onClose={onClose} title="Add funds" footer={<><Button variant="ghost" onClick={onClose}>Cancel</Button><Button disabled={busy || amt < 100} icon={busy ? Loader2 : Plus} onClick={() => { setBusy(true); setTimeout(() => { act('topup', { amount: amt, method: m }); toast(`${inr(amt)} added to your wallet`); onClose(); }, 1200); }}>Add {inr(amt)}</Button></>}>
      <Field label="Amount (₹)"><input type="number" className="field" value={amt} onChange={(e) => setAmt(+e.target.value)} /></Field>
      <div className="flex gap-2 mt-3">{[1000, 5000, 25000].map((v) => <Button key={v} size="sm" variant="secondary" onClick={() => setAmt(v)}>{inr(v)}</Button>)}</div>
      <div className="flex gap-2 mt-4">{['UPI', 'Card', 'Net banking'].map((x) => <button key={x} onClick={() => setM(x)} className={cx('flex-1 h-10 rounded-xl border text-sm', m === x ? 'border-accent bg-accent/10' : 'border-line text-muted')}>{x}</button>)}</div>
      <SimNote className="mt-4">Top-ups are simulated.</SimNote>
    </Modal>
  );
}

export default function CreatorWallet() {
  const { s } = useStore();
  const [top, setTop] = useState(false);
  const [tab, setTab] = useState('campaigns');
  const w = s.wallets.creator;
  const camps = myCampaigns(s).filter((c) => c.status !== 'draft');
  const live = camps.filter((c) => c.status !== 'ended');
  const spend = camps.reduce((t, c) => t + c.spent, 0);
  const reserved = live.reduce((t, c) => t + (c.budget - c.spent), 0) + camps.filter((c) => c.status === 'ended').reduce((t, c) => t + c.pending, 0);
  return (
    <div className="space-y-6">
      <PageHead title="Wallet" sub="You pay upfront. Unused budget comes back after a campaign closes." actions={<Button icon={Plus} onClick={() => setTop(true)}>Add funds</Button>} />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <Stat label="Total deposited" value={inr(w.deposited)} icon={ArrowDownLeft} />
        <Stat label="Campaign spending" value={inr(spend)} icon={IndianRupee} sub="Paid to clippers for verified views" />
        <Stat label="Reserved campaign funds" value={inr(reserved)} icon={Lock} tone="amber" sub="Live budgets + pending earnings" />
        <Stat label="Remaining balance" value={inr(w.balance)} icon={WalletIcon} tone="green" sub="Usable for new campaigns" />
      </div>
      <Segmented options={[['campaigns', 'By campaign'], ['refunds', 'Refund history'], ['tx', 'Transactions']]} value={tab} onChange={setTab} />
      {tab === 'campaigns' && <div className="card overflow-x-auto"><table className="w-full text-sm min-w-[720px]"><thead><tr className="text-left text-muted border-b border-line">{['Campaign', 'Status', 'Budget', `Fee (${PLATFORM.campaignFeeRate * 100}%)`, 'Paid out', 'Pending', 'Remaining / refunded'].map((h, i) => <th key={h} className={cx('px-4 py-3 font-medium', i > 1 && 'text-right')}>{h}</th>)}</tr></thead>
        <tbody>{camps.map((c) => <tr key={c.id} className="border-b border-line/60 last:border-0"><td className="px-4 py-3 font-medium">{c.title}</td><td className="px-4 py-3"><CampaignStatus status={c.status} /></td><td className="px-4 py-3 text-right">{inr(c.budget)}</td><td className="px-4 py-3 text-right">{inr(c.fee)}</td><td className="px-4 py-3 text-right">{inr(c.spent)}</td><td className="px-4 py-3 text-right">{inr(c.pending)}</td><td className="px-4 py-3 text-right">{c.status === 'ended' ? <span className="text-emerald-300">{inr(c.refunded || 0)} refunded</span> : inr(c.budget - c.spent - c.pending)}</td></tr>)}</tbody></table></div>}
      {tab === 'refunds' && <div className="card divide-y divide-line">{w.refunds.map((r) => <div key={r.id} className="flex items-center gap-4 px-5 py-4"><span className="w-9 h-9 rounded-xl bg-emerald-500/10 text-emerald-300 grid place-items-center"><RotateCcw size={16} /></span><div className="flex-1"><div className="text-sm font-medium">{r.campaign}</div><div className="text-xs text-muted">{fmtDate(r.at)} · unused budget {inr(r.unused)} + fee {inr(r.fee)}</div></div><div className="font-semibold text-emerald-300">+{inr(r.unused + r.fee)}</div></div>)}{!w.refunds.length && <p className="p-6 text-center text-muted">No refunds yet.</p>}</div>}
      {tab === 'tx' && <div className="card divide-y divide-line">{w.tx.map((t) => <div key={t.id} className="flex items-center gap-4 px-5 py-3.5"><span className={cx('w-9 h-9 rounded-xl grid place-items-center shrink-0', t.kind === 'refund' ? 'bg-emerald-500/10 text-emerald-300' : 'bg-accent/10 text-sky')}>{t.kind === 'refund' ? <RotateCcw size={16} /> : t.kind === 'topup' ? <Plus size={16} /> : <PiggyBank size={16} />}</span><div className="flex-1 min-w-0"><div className="text-sm truncate">{t.label}</div><div className="text-xs text-muted">{fmtDate(t.at)} · {t.kind === 'payment' ? 'Campaign funding' : t.kind === 'refund' ? 'Refund' : 'Top-up'}</div></div><div className="font-semibold whitespace-nowrap">{inr(t.amount)}</div></div>)}</div>}
      <div className="card p-5 text-sm text-muted space-y-2"><div className="text-white font-semibold">How the money flows</div>
        <p>1. You pay the campaign budget plus the {PLATFORM.campaignFeeRate * 100}% platform fee upfront. The campaign goes live only after payment.</p>
        <p>2. The budget is the clipper payout pool. Clippers earn from it only for verified views, up to the per-clipper cap.</p>
        <p>3. Earnings waiting for view verification stay reserved, even if you pause or end the campaign.</p>
        <p>4. When a campaign closes, unused budget is refunded together with the fee charged on it, so you never pay a fee on refunded funds.</p>
      </div>
      {top && <TopUp onClose={() => setTop(false)} />}
    </div>
  );
}
