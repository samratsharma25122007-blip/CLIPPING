/**
 * Demo state + "API". Every action below is where a real backend call would go
 * (see README → "Connecting a backend"). State persists in localStorage.
 */
import { createContext, useContext, useEffect, useMemo, useReducer, useRef, useState } from 'react';
import { seedCampaigns, seedSubmissions, seedWallets, seedNotifications, CLIPPERS } from '../data/seed';
import { PLATFORM } from '../config/platform';
import { fundingBreakdown, closureSettlement, earningsFor, capEarning, remainingBudget } from '../lib/economics';
import { uid, inr, num, DAY } from '../lib/format';
import { thumb } from '../lib/art';

const KEY = 'reelay-demo-v1';

export const JOURNEY = [
  ['landing', 'Open the landing page'],
  ['creatorLogin', 'Sign in as a creator'],
  ['campaignStarted', 'Create a campaign'],
  ['footage', 'Upload sample footage'],
  ['specs', 'Set editing specifications'],
  ['budget', 'Set CPM and budget'],
  ['paid', 'Simulate payment'],
  ['toClipper', 'Switch to clipper mode'],
  ['explored', 'Explore the marketplace'],
  ['joined', 'Join a campaign'],
  ['downloaded', 'Download sample footage'],
  ['uploaded', 'Upload a sample edited clip'],
  ['verifiedAuto', 'Run simulated automated verification'],
  ['toCreator', 'Switch back to creator mode'],
  ['reviewed', 'Approve or reject the clip'],
  ['backToClipper', 'Switch back to clipper mode'],
  ['url', 'Submit an Instagram or YouTube URL'],
  ['views', 'Simulate verified views'],
  ['earnings', 'Update earnings'],
  ['withdrew', 'Simulate withdrawal'],
];

const fresh = () => ({
  version: 1,
  session: null,               // { role: 'creator' | 'clipper' }
  route: { page: 'landing' },
  me: { creator: 'cr_me', clipper: 'cl_me' },
  clipperProfile: { ...CLIPPERS.cl_me, joined: ['c_zoya', 'c_gx0'], downloads: {}, social: { Instagram: { connected: true, handle: '@arjun.edits' }, YouTube: { connected: false, handle: '' } }, premiumUnlocked: false },
  creatorProfile: { social: { Instagram: { connected: true, handle: '@gamerx' }, YouTube: { connected: true, handle: 'GamerX Live' } }, notify: { submissions: true, budget: true, weekly: false } },
  campaigns: seedCampaigns(),
  submissions: seedSubmissions(),
  wallets: seedWallets(),
  notifications: seedNotifications(),
  journey: { landing: true },
  journeyOpen: false,
  toasts: [],
});

function load() {
  try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.version === 1) return { ...s, toasts: [] }; } catch { /* ignore */ }
  return fresh();
}

const notify = (s, role, text, link, kind = 'info') => ({ ...s, notifications: [{ id: uid('n'), role, kind, text, at: Date.now(), read: false, link }, ...s.notifications] });
const mark = (s, ...keys) => ({ ...s, journey: { ...s.journey, ...Object.fromEntries(keys.map((k) => [k, true])) } });
const setCamp = (s, id, fn) => ({ ...s, campaigns: s.campaigns.map((c) => (c.id === id ? fn(c) : c)) });
const setSub = (s, id, fn) => ({ ...s, submissions: s.submissions.map((x) => (x.id === id ? fn(x) : x)) });

function budgetAlert(s, id) {
  const c = s.campaigns.find((x) => x.id === id);
  if (!c || c.alert50Sent || c.creatorId !== s.me.creator) return s;
  if ((c.spent + c.pending) / c.budget >= PLATFORM.budgetAlertAt) {
    s = setCamp(s, id, (x) => ({ ...x, alert50Sent: true }));
    s = notify(s, 'creator', `Your campaign "${c.title}" has reached 50% of its budget.`, { page: 'campaign', id }, 'budget');
  }
  return s;
}

function reducer(s, a) {
  switch (a.type) {
    case 'navigate': return { ...s, route: { page: a.page, ...a.params }, ...(a.page === 'marketplace' && s.session?.role === 'clipper' ? { journey: { ...s.journey, explored: true } } : {}) };
    case 'login': {
      const page = a.role === 'creator' ? 'overview' : 'marketplace';
      let n = { ...s, session: { role: a.role }, route: { page } };
      return a.role === 'creator' ? mark(n, 'creatorLogin') : n;
    }
    case 'logout': return { ...s, session: null, route: { page: 'landing' } };
    case 'switchRole': {
      const role = a.role; const j = s.journey; const keys = [];
      if (role === 'clipper' && j.paid) keys.push(j.toClipper && j.reviewed ? 'backToClipper' : 'toClipper');
      if (role === 'creator' && j.verifiedAuto) keys.push('toCreator');
      return mark({ ...s, session: { role }, route: { page: role === 'creator' ? 'overview' : 'marketplace' } }, ...keys);
    }
    case 'journey': return mark(s, ...a.keys);
    case 'journeyOpen': return { ...s, journeyOpen: a.open };

    case 'saveDraft': {
      const exists = s.campaigns.some((c) => c.id === a.campaign.id);
      const c = { ...a.campaign, thumb: a.campaign.thumb || thumb(a.campaign.id, a.campaign.category) };
      const n = { ...s, campaigns: exists ? s.campaigns.map((x) => (x.id === c.id ? c : x)) : [c, ...s.campaigns] };
      return mark(n, ...(a.journey || []));
    }
    case 'deleteDraft': return { ...s, campaigns: s.campaigns.filter((c) => c.id !== a.id) };
    case 'fund': {
      const c = s.campaigns.find((x) => x.id === a.id);
      const f = fundingBreakdown(c.budget);
      const w = s.wallets.creator;
      const fromWallet = a.method === 'wallet';
      const start = Date.now();
      let n = setCamp(s, a.id, (x) => ({ ...x, status: 'active', fee: f.fee, createdAt: start, deadline: start + x.durationDays * DAY, paidAt: start, paymentRef: 'PAY-' + Math.random().toString(36).slice(2, 8).toUpperCase() }));
      n = { ...n, wallets: { ...n.wallets, creator: { ...w, deposited: w.deposited + (fromWallet ? 0 : f.payable), balance: w.balance - (fromWallet ? f.payable : 0), tx: [{ id: uid('t'), at: start, kind: 'payment', label: `Funded "${c.title}" (${inr(f.budget)} + ${inr(f.fee)} fee) via ${a.methodLabel}`, amount: f.payable }, ...w.tx] } } };
      n = notify(n, 'creator', `Payment of ${inr(f.payable)} received. "${c.title}" is now live.`, { page: 'campaign', id: a.id }, 'paid');
      n = notify(n, 'clipper', `${c.creatorDisplay || 'GamerX'} launched "${c.title}", which matches your preferences.`, { page: 'campaign', id: a.id }, 'campaign');
      return mark(n, 'paid', 'budget', 'specs', 'footage', 'campaignStarted');
    }
    case 'setStatus': {
      let n = setCamp(s, a.id, (x) => ({ ...x, status: a.status }));
      return n;
    }
    case 'endCampaign': {
      const c = s.campaigns.find((x) => x.id === a.id);
      const st = closureSettlement(c);
      const w = s.wallets.creator;
      let n = setCamp(s, a.id, (x) => ({ ...x, status: 'ended', refunded: st.refund, endedAt: Date.now() }));
      n = { ...n, wallets: { ...n.wallets, creator: { ...w, balance: w.balance + st.refund, tx: [{ id: uid('t'), at: Date.now(), kind: 'refund', label: `Refund: "${c.title}" unused ${inr(st.unused)} + fee ${inr(st.feeRefund)}`, amount: st.refund }, ...w.tx], refunds: [{ id: uid('r'), at: Date.now(), campaign: c.title, unused: st.unused, fee: st.feeRefund }, ...w.refunds] } } };
      n = notify(n, 'creator', `"${c.title}" has ended. ${inr(st.refund)} was refunded to your wallet${st.reserved ? `; ${inr(st.reserved)} stays reserved for pending clipper earnings` : ''}.`, { page: 'wallet' }, 'ended');
      return n;
    }
    case 'topup': {
      const w = s.wallets.creator;
      return { ...s, wallets: { ...s.wallets, creator: { ...w, deposited: w.deposited + a.amount, balance: w.balance + a.amount, tx: [{ id: uid('t'), at: Date.now(), kind: 'topup', label: `Wallet top-up via ${a.method}`, amount: a.amount }, ...w.tx] } } };
    }

    case 'join': {
      const p = s.clipperProfile;
      let n = { ...s, clipperProfile: { ...p, joined: [...new Set([...p.joined, a.id])] } };
      n = setCamp(n, a.id, (c) => ({ ...c, participants: [...new Set([...c.participants, s.me.clipper])] }));
      return mark(n, 'joined', 'explored');
    }
    case 'download': {
      const p = s.clipperProfile;
      return mark({ ...s, clipperProfile: { ...p, downloads: { ...p.downloads, [a.footageId]: Date.now() } } }, 'downloaded');
    }
    case 'submitClip': {
      const sub = { id: uid('s'), clipperId: s.me.clipper, comments: [], review: 'pending', publish: null, url: '', platform: '', views: null, earned: 0, pendingEarn: 0, createdAt: Date.now(), ...a.sub };
      const c = s.campaigns.find((x) => x.id === sub.campaignId);
      let n = { ...s, submissions: [sub, ...s.submissions] };
      if (sub.verification.status !== 'needs_revision') {
        n = notify(n, 'creator', `Arjun Mehta submitted "${sub.fileName}" to "${c.title}"${sub.verification.status === 'manual_review' ? ' (flagged for manual review)' : ''}.`, { page: 'review', id: sub.id }, 'submission');
      }
      return mark(n, 'uploaded', 'verifiedAuto');
    }
    case 'review': {
      const x = s.submissions.find((y) => y.id === a.id);
      const c = s.campaigns.find((y) => y.id === x.campaignId);
      let n = setSub(s, a.id, (y) => ({ ...y, review: a.decision, comments: [...y.comments, ...a.comments], reviewedAt: Date.now(), publish: a.decision === 'approved' ? 'awaiting' : y.publish }));
      if (x.clipperId === s.me.clipper) {
        const msg = { approved: `Your clip "${x.fileName}" has been approved. Publish it and submit the post URL.`, rejected: `Your clip "${x.fileName}" for "${c.title}" was rejected.`, revision: `Your clip "${x.fileName}" needs revisions (${a.comments.length} comment${a.comments.length === 1 ? '' : 's'}).` }[a.decision];
        n = notify(n, 'clipper', msg, { page: 'submissions', id: a.id }, a.decision);
      }
      return mark(n, 'reviewed');
    }
    case 'submitUrl': {
      return mark(setSub(s, a.id, (y) => ({ ...y, url: a.url, platform: a.platform, publish: 'published', publishedAt: Date.now() })), 'url');
    }
    case 'simulateViews': {
      const x = s.submissions.find((y) => y.id === a.id);
      const c = s.campaigns.find((y) => y.id === x.campaignId);
      const total = a.views;
      const suspicious = Math.round(total * 0.04), rejected = Math.round(total * 0.01);
      const eligible = total - suspicious - rejected;
      const already = s.submissions.filter((y) => y.campaignId === c.id && y.clipperId === x.clipperId).reduce((t, y) => t + y.earned + y.pendingEarn, 0);
      const boost = s.clipperProfile.tier === 'premium' ? 1.5 : 1;
      const pendingEarn = capEarning(earningsFor(eligible, c.cpm), c, already, boost);
      const byDay = [0.08, 0.2, 0.24, 0.18, 0.13, 0.1, 0.07].map((f) => Math.round((total * f) / 1000));
      let n = setSub(s, a.id, (y) => ({ ...y, publish: 'verification_pending', views: { total, verified: 0, pending: eligible, suspicious, rejected, byDay }, pendingEarn }));
      n = setCamp(n, c.id, (y) => ({ ...y, pending: y.pending + pendingEarn, views: y.views + total }));
      n = budgetAlert(n, c.id);
      return mark(n, 'views');
    }
    case 'verifyViews': {
      const x = s.submissions.find((y) => y.id === a.id);
      const c = s.campaigns.find((y) => y.id === x.campaignId);
      const amt = x.pendingEarn;
      let n = setSub(s, a.id, (y) => ({ ...y, publish: 'verified', views: { ...y.views, verified: y.views.pending, pending: 0 }, earned: y.earned + amt, pendingEarn: 0, verifiedAt: Date.now() }));
      n = setCamp(n, c.id, (y) => ({ ...y, pending: Math.max(0, y.pending - amt), spent: y.spent + amt }));
      const w = n.wallets.clipper;
      n = { ...n, wallets: { ...n.wallets, clipper: { ...w, totalEarned: w.totalEarned + amt, available: w.available + amt, tx: [{ id: uid('w'), at: Date.now(), kind: 'earning', label: `Verified views · ${c.title}`, amount: amt }, ...w.tx] } } };
      n = notify(n, 'clipper', `Your views have been verified: ${num(x.views.pending)} eligible views on "${x.fileName}".`, { page: 'submissions', id: a.id }, 'verified');
      n = notify(n, 'clipper', `Your payout of ${inr(amt)} is available to withdraw.`, { page: 'earnings' }, 'payout');
      n = budgetAlert(n, c.id);
      return mark(n, 'views', 'earnings');
    }
    case 'withdraw': {
      const w = s.wallets.clipper;
      let n = { ...s, wallets: { ...s.wallets, clipper: { ...w, available: w.available - a.amount, withdrawn: w.withdrawn + a.amount, tx: [{ id: uid('w'), at: Date.now(), kind: 'withdrawal', label: `Withdrawal to ${a.to}`, amount: -a.amount, ref: a.ref }, ...w.tx] } } };
      n = notify(n, 'clipper', `Withdrawal of ${inr(a.amount)} to ${a.to} was processed (simulated).`, { page: 'earnings' }, 'payout');
      return mark(n, 'withdrew');
    }
    case 'updateClipper': return { ...s, clipperProfile: { ...s.clipperProfile, ...a.patch } };
    case 'updateCreator': return { ...s, creatorProfile: { ...s.creatorProfile, ...a.patch } };
    case 'updateWallet': return { ...s, wallets: { ...s.wallets, clipper: { ...s.wallets.clipper, ...a.patch } } };
    case 'unlockPremium': {
      let n = { ...s, clipperProfile: { ...s.clipperProfile, tier: 'premium', premiumUnlocked: true } };
      return notify(n, 'clipper', 'You unlocked Premium Clipper status! Exclusive campaigns and higher caps are now open to you.', { page: 'premium' }, 'premium');
    }
    case 'readNotif': return { ...s, notifications: s.notifications.map((x) => (x.id === a.id ? { ...x, read: true } : x)) };
    case 'readAll': return { ...s, notifications: s.notifications.map((x) => (x.role === a.role ? { ...x, read: true } : x)) };
    case 'toast': return { ...s, toasts: [...s.toasts, { id: uid('toast'), text: a.text, tone: a.tone || 'ok' }] };
    case 'dropToast': return { ...s, toasts: s.toasts.filter((t) => t.id !== a.id) };
    case 'reset': return { ...fresh(), toasts: [{ id: uid('toast'), text: 'Demo data has been reset.', tone: 'ok' }] };
    default: return s;
  }
}

const Ctx = createContext(null);

export function StoreProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, undefined, load);
  const t = useRef();
  useEffect(() => {
    clearTimeout(t.current);
    t.current = setTimeout(() => { try { localStorage.setItem(KEY, JSON.stringify({ ...state, toasts: [] })); } catch { /* storage full or blocked */ } }, 150);
  }, [state]);
  const api = useMemo(() => ({
    go: (page, params = {}) => { dispatch({ type: 'navigate', page, params }); window.scrollTo?.(0, 0); },
    toast: (text, tone) => dispatch({ type: 'toast', text, tone }),
    do: (type, payload = {}) => dispatch({ type, ...payload }),
  }), []);
  return <Ctx.Provider value={{ s: state, ...api }}>{children}</Ctx.Provider>;
}

export const useStore = () => useContext(Ctx);

/* ---------- selectors ---------- */
export const campaignById = (s, id) => s.campaigns.find((c) => c.id === id);
export const myCampaigns = (s) => s.campaigns.filter((c) => c.creatorId === s.me.creator);
export const mySubs = (s) => s.submissions.filter((x) => x.clipperId === s.me.clipper);
export const subsForCreator = (s) => { const ids = new Set(myCampaigns(s).map((c) => c.id)); return s.submissions.filter((x) => ids.has(x.campaignId)); };
export { remainingBudget };

const TIER_RANK = { beginner: 0, verified: 1, premium: 2 };
/** Eligibility: creators set preferences; any clipper who matches can join without approval. */
export function eligibility(c, p) {
  const reasons = [];
  const pr = c.prefs || {};
  if (TIER_RANK[p.tier] < TIER_RANK[pr.minTier || 'beginner']) reasons.push(pr.minTier === 'premium' ? 'Premium clippers only' : 'Verified clippers only');
  if (pr.country && pr.country !== 'Any' && pr.country !== p.country) reasons.push(`Clippers in ${pr.country} only`);
  if (pr.language && pr.language !== 'Any' && !p.languages.includes(pr.language)) reasons.push(`${pr.language} pages only`);
  if (pr.minFollowers && p.followers < pr.minFollowers) reasons.push(`Min. ${num(pr.minFollowers)} followers`);
  if (pr.minAvgViews && p.avgViews < pr.minAvgViews) reasons.push(`Min. ${num(pr.minAvgViews)} avg views`);
  if (pr.platforms?.length && !pr.platforms.some((x) => p.platforms.includes(x))) reasons.push('Platform mismatch');
  const nicheMatch = !pr.niches?.length || pr.niches.some((x) => p.niches.includes(x));
  return { eligible: reasons.length === 0, reasons, recommended: reasons.length === 0 && nicheMatch };
}
