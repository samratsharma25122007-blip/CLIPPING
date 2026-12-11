import { PLATFORM } from '../config/platform';

/** Earnings for a number of verified views at a CPM. 20,000 views @ ₹50 = ₹1,000 */
export const earningsFor = (views, cpm) => (views / 1000) * cpm;

/** Funding breakdown shown in the wizard's review step and the creator wallet. */
export function fundingBreakdown(budget, cfg = PLATFORM) {
  const fee = cfg.feeMode === 'budget_upfront' ? budget * cfg.campaignFeeRate : 0;
  return { budget, fee, payable: budget + fee, payoutPool: budget, feeRate: cfg.campaignFeeRate, feeMode: cfg.feeMode };
}

/** Live calculator for step 5. */
export function campaignEconomics({ budget, cpm, maxPerClipper }) {
  const b = +budget || 0, c = +cpm || 0, m = +maxPerClipper || 0;
  const eligibleViews = c ? (b / c) * 1000 : 0;
  const viewsPerClipperCap = c ? (m / c) * 1000 : 0;
  const minClippers = m ? Math.ceil(b / m) : 0;
  return { eligibleViews, viewsPerClipperCap, minClippers, ...fundingBreakdown(b) };
}

/**
 * Settlement when a campaign is ended. Pending (unverified) clipper earnings stay
 * reserved until verification finishes; everything else unused is refunded
 * together with the fee charged on it.
 */
export function closureSettlement(c, cfg = PLATFORM) {
  const unused = Math.max(0, c.budget - c.spent - c.pending);
  const feeRefund = cfg.feeMode === 'budget_upfront' ? unused * cfg.campaignFeeRate : 0;
  const feeKept = cfg.feeMode === 'budget_upfront' ? c.fee - feeRefund : c.spent * cfg.campaignFeeRate;
  return { unused, feeRefund, refund: unused + feeRefund, reserved: c.pending, feeKept };
}

export const remainingBudget = (c) => Math.max(0, c.budget - c.spent - c.pending);

/** How much of a new earning a clipper can actually receive, given caps. */
export function capEarning(amount, campaign, alreadyEarned, capBoost = 1) {
  const cap = campaign.maxPerClipper * capBoost;
  return Math.max(0, Math.min(amount, cap - alreadyEarned, remainingBudget(campaign)));
}
