import { useState } from 'react';
import { Wallet, Clock, IndianRupee, ArrowUpRight, Landmark, Smartphone, Loader2, CheckCircle2, Pencil, Eye } from 'lucide-react';
import { useStore, mySubs, campaignById } from '../../store/store';
import { Button, Field, Modal, PageHead, Segmented, SimNote, Stat, cx, PlatformIcon } from '../../components/ui';
import { AreaChart, BarRows, StackBar } from '../../components/Charts';
import { inr, num, fmtDate, compact, fmtShort, DAY } from '../../lib/format';
import { PLATFORM } from '../../config/platform';

function WithdrawModal({ onClose }) {
  const { s, do: act } = useStore();
  const w = s.wallets.clipper;
  const [amt, setAmt] = useState(Math.floor(w.available));
  const [m, setM] = useState('upi');
  const [phase, setPhase] = useState('form');
  const [ref] = useState('WD' + Math.random().toString(36).slice(2, 10).toUpperCase());
  const to = m === 'upi' ? `UPI ${w.upi}` : `bank a/c ${w.bank.account}`;
  const err = amt < PLATFORM.minWithdrawal ? `Minimum withdrawal is ${inr(PLATFORM.minWithdrawal)}.` : amt > w.available ? 'Amount is more than your available balance.' : '';
  const go = () => { setPhase('busy'); setTimeout(() => { act('withdraw', { amount: amt, to, ref }); setPhase('done'); }, 1500); };
  return (
    <Modal open onClose={phase === 'busy' ? undefined : onClose} title="Withdraw earnings" footer={phase === 'form' ? <><Button variant="ghost" onClick={onClose}>Cancel</Button><Button disabled={!!err} onClick={go} icon={ArrowUpRight}>Withdraw {inr(amt)}</Button></> : phase === 'done' ? <Button onClick={onClose}>Done</Button> : null}>
      {phase === 'form' && <div className="space-y-4">
        <div className="rounded-xl bg-bg/60 border border-line p-4 flex justify-between"><span className="text-muted text-sm">Available balance</span><b>{inr(w.available)}</b></div>
        <Field label="Amount (₹)"><input type="number" className="field" value={amt} onChange={(e) => setAmt(+e.target.value)} /></Field>
        <div className="grid grid-cols-2 gap-2">{[['upi', 'UPI', Smartphone, w.upi], ['bank', 'Bank transfer', Landmark, w.bank.account]].map(([k, l, I, d]) => <button key={k} onClick={() => setM(k)} className={cx('rounded-xl border p-3 text-left', m === k ? 'border-accent bg-accent/10' : 'border-line')}><I size={18} className="text-sky" /><div className="font-semibold text-sm mt-1">{l}</div><div className="text-xs text-muted truncate">{d}</div></button>)}</div>
        <div className="rounded-xl border border-line divide-y divide-line text-sm"><div className="flex justify-between px-4 py-2.5"><span className="text-muted">Withdrawal fee</span><span>{inr(amt * PLATFORM.withdrawalFeeRate)} (no commission)</span></div><div className="flex justify-between px-4 py-2.5 font-semibold"><span>You receive</span><span>{inr(amt * (1 - PLATFORM.withdrawalFeeRate))}</span></div></div>
        {err && <p className="text-sm text-red-300">{err}</p>}
        <SimNote>Payouts are simulated. No money moves in this demo.</SimNote>
      </div>}
      {phase === 'busy' && <div className="py-10 text-center"><Loader2 className="mx-auto animate-spin text-sky" size={32} /><div className="mt-3 font-semibold">Processing payout…</div></div>}
      {phase === 'done' && <div className="py-6 text-center"><CheckCircle2 className="mx-auto text-emerald-300" size={40} /><div className="mt-3 font-display text-2xl font-bold">{inr(amt)} sent</div><p className="text-muted text-sm mt-1">To {to} · Ref {ref}</p></div>}
    </Modal>
  );
}

function PayoutDetails() {
  const { s, do: act, toast } = useStore();
  const w = s.wallets.clipper;
  const [edit, setEdit] = useState(false);
  const [f, setF] = useState({ upi: w.upi, name: w.bank.name, account: w.bank.account, ifsc: w.bank.ifsc });
  return (
    <div className="card p-5">
      <div className="flex justify-between items-center mb-3"><div className="font-semibold">Bank / UPI details</div><Button size="sm" variant="ghost" icon={Pencil} onClick={() => setEdit(!edit)}>{edit ? 'Cancel' : 'Edit'}</Button></div>
      {edit ? <div className="space-y-3">
        <Field label="UPI ID"><input className="field" value={f.upi} onChange={(e) => setF({ ...f, upi: e.target.value })} /></Field>
        <Field label="Account holder"><input className="field" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></Field>
        <div className="grid grid-cols-2 gap-3"><Field label="Account number"><input className="field" value={f.account} onChange={(e) => setF({ ...f, account: e.target.value })} /></Field><Field label="IFSC"><input className="field" value={f.ifsc} onChange={(e) => setF({ ...f, ifsc: e.target.value })} /></Field></div>
        <Button onClick={() => { act('updateWallet', { patch: { upi: f.upi, bank: { name: f.name, account: f.account, ifsc: f.ifsc } } }); setEdit(false); toast('Payout details saved'); }}>Save</Button>
      </div> : <div className="text-sm space-y-2"><div className="flex justify-between"><span className="text-muted">UPI</span><span>{w.upi}</span></div><div className="flex justify-between"><span className="text-muted">Bank</span><span>{w.bank.account}</span></div><div className="flex justify-between"><span className="text-muted">IFSC</span><span>{w.bank.ifsc}</span></div></div>}
    </div>
  );
}

export default function Earnings() {
  const { s } = useStore();
  const [wd, setWd] = useState(false);
  const [tab, setTab] = useState('overview');
  const w = s.wallets.clipper;
  const subs = mySubs(s).filter((x) => x.views);
  const pending = mySubs(s).reduce((t, x) => t + x.pendingEarn, 0);
  const tot = (k) => subs.reduce((t, x) => t + x.views[k], 0);
  const byPlat = ['Instagram', 'YouTube'].map((p) => ({ label: p, value: subs.filter((x) => x.platform === p).reduce((t, x) => t + x.views.verified, 0) }));
  const series = (() => { const days = 14; const arr = Array.from({ length: days }, (_, i) => ({ label: fmtShort(Date.now() - (days - 1 - i) * DAY), value: 0 }));
    subs.forEach((x, j) => x.views.byDay.forEach((v, i) => { const idx = days - x.views.byDay.length - (j % 4) + i; if (arr[idx]) arr[idx].value += v * 1000; })); return arr; })();
  return (
    <div className="space-y-6">
      <PageHead title="Earnings and wallet" sub="Paid per 1,000 verified views. No withdrawal fees." actions={<Button icon={ArrowUpRight} disabled={w.available < PLATFORM.minWithdrawal} onClick={() => setWd(true)}>Withdraw</Button>} />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <Stat label="Total earnings" value={inr(w.totalEarned)} icon={IndianRupee} />
        <Stat label="Available balance" value={inr(w.available)} icon={Wallet} tone="green" sub="Ready to withdraw" />
        <Stat label="Pending balance" value={inr(pending)} icon={Clock} tone="amber" sub="Views awaiting verification" />
        <Stat label="Withdrawn" value={inr(w.withdrawn)} icon={ArrowUpRight} />
      </div>
      <Segmented options={[['overview', 'Analytics'], ['clips', 'Earnings per clip'], ['tx', 'Transactions']]} value={tab} onChange={setTab} />
      {tab === 'overview' && <div className="grid lg:grid-cols-3 gap-4">
        <div className="card p-5 lg:col-span-2"><div className="flex justify-between items-baseline"><div className="font-semibold">Daily views, last 14 days</div><div className="text-sm text-muted">{compact(tot('total'))} total</div></div><div className="mt-4"><AreaChart data={series} /></div></div>
        <div className="card p-5"><div className="font-semibold mb-4">Performance by platform</div><BarRows rows={byPlat.map((r, i) => ({ ...r, display: compact(r.value) + ' verified', color: i ? '#60A5FA' : '#2563EB' }))} />
          <div className="font-semibold mt-6 mb-3">View status</div>
          <StackBar parts={[{ label: 'Verified', value: tot('verified'), color: '#2563EB' }, { label: 'Pending', value: tot('pending'), color: '#60A5FA' }, { label: 'Suspicious', value: tot('suspicious'), color: '#F59E0B' }, { label: 'Rejected', value: tot('rejected'), color: '#EF4444' }]} />
        </div>
        <div className="lg:col-span-2"><SimNote>Connected-account analytics from Instagram and YouTube are a future integration. Numbers here are simulated, and only verified views ever count toward earnings.</SimNote></div>
        <PayoutDetails />
      </div>}
      {tab === 'clips' && <div className="card overflow-x-auto">
        <table className="w-full text-sm"><thead><tr className="text-left text-muted border-b border-line">{['Clip', 'Platform', 'Verified views', 'CPM', 'Calculation', 'Earned'].map((h, i) => <th key={h} className={cx('px-4 py-3 font-medium whitespace-nowrap', i > 1 && 'text-right')}>{h}</th>)}</tr></thead>
          <tbody>{subs.map((x) => { const c = campaignById(s, x.campaignId); return <tr key={x.id} className="border-b border-line/60 last:border-0"><td className="px-4 py-3"><div className="font-medium">{x.fileName}</div><div className="text-xs text-muted">{c.title}</div></td><td className="px-4 py-3"><span className="inline-flex items-center gap-1.5"><PlatformIcon p={x.platform} />{x.platform}</span></td><td className="px-4 py-3 text-right">{num(x.views.verified || x.views.pending)}{x.views.pending ? ' (pending)' : ''}</td><td className="px-4 py-3 text-right">{inr(c.cpm)}</td><td className="px-4 py-3 text-right text-muted whitespace-nowrap">{num(x.views.verified || x.views.pending)} / 1,000 × {inr(c.cpm)}</td><td className="px-4 py-3 text-right font-semibold whitespace-nowrap">{inr(x.earned || x.pendingEarn)}{x.pendingEarn ? <span className="text-amber-300 text-xs block">pending</span> : null}</td></tr>; })}</tbody></table>
        {!subs.length && <p className="p-6 text-center text-muted">No published clips yet.</p>}
      </div>}
      {tab === 'tx' && <div className="card divide-y divide-line">{w.tx.map((t) => <div key={t.id} className="flex items-center gap-4 px-5 py-3.5"><span className={cx('w-9 h-9 rounded-xl grid place-items-center shrink-0', t.amount > 0 ? 'bg-emerald-500/10 text-emerald-300' : 'bg-accent/10 text-sky')}>{t.amount > 0 ? <Eye size={16} /> : <ArrowUpRight size={16} />}</span><div className="flex-1 min-w-0"><div className="text-sm truncate">{t.label}</div><div className="text-xs text-muted">{fmtDate(t.at)}{t.ref ? ' · ' + t.ref : ''}</div></div><div className={cx('font-semibold whitespace-nowrap', t.amount > 0 ? 'text-emerald-300' : '')}>{t.amount > 0 ? '+' : '−'}{inr(Math.abs(t.amount))}</div></div>)}</div>}
      {wd && <WithdrawModal onClose={() => setWd(false)} />}
    </div>
  );
}
