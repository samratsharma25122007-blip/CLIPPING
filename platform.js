/**
 * Platform economics. Everything money-related reads from here so the
 * developer can change the business rules in one place.
 */
export const PLATFORM = {
  name: 'Reelay',
  currency: 'INR',
  minCpm: 30,                 // ₹ per 1,000 verified views
  campaignFeeRate: 0.10,      // 10% campaign fee
  /**
   * How the fee is collected:
   *  'budget_upfront' – fee charged on the full budget at funding; the fee on any
   *                     unused (refunded) budget is returned at closure.
   *  'on_spend'       – nothing charged upfront beyond the budget; the fee is
   *                     taken only on budget actually paid out to clippers.
   * Either way the creator never pays a fee on refunded funds.
   */
  feeMode: 'budget_upfront',
  withdrawalFeeRate: 0,       // no withdrawal commission initially
  minWithdrawal: 100,
  budgetAlertAt: 0.5,         // notify creator when 50% of budget is used
};

export const CATEGORIES = ['Gaming', 'Entertainment', 'Comedy', 'Podcast', 'Music', 'Lifestyle', 'Other'];
export const PLATFORMS = ['Instagram', 'YouTube'];
export const LANGUAGES = ['Hindi', 'English', 'Hinglish', 'Tamil', 'Telugu', 'Bengali', 'Marathi'];
export const COUNTRIES = ['India', 'United States', 'United Kingdom', 'UAE', 'Canada', 'Any'];
export const CREATOR_TYPES = ['Streamer', 'Gamer', 'Comedian', 'Podcaster', 'Musician', 'Entertainer', 'Internet personality'];
export const PAGE_NICHES = ['Gaming pages', 'Meme pages', 'Entertainment pages', 'Podcast pages', 'Music pages'];
export const EDIT_STYLES = ['Fast-paced', 'Cinematic', 'Meme-style', 'Podcast-style', 'Gaming highlights', 'Minimal editing', 'Custom'];
export const OBJECTIVES = ['Grow followers', 'Promote a new video or stream', 'Launch a song or release', 'Build brand awareness', 'Drive traffic to a channel'];

export const TIERS = {
  beginner: { key: 'beginner', label: 'Beginner', rank: 0, capBoost: 1 },
  verified: { key: 'verified', label: 'Verified', rank: 1, capBoost: 1 },
  premium: { key: 'premium', label: 'Premium', rank: 2, capBoost: 1.5 },
};

/**
 * Demo login accounts (frontend-only, NOT real authentication).
 * Replace with a real auth provider in production.
 */
export const DEMO_ACCOUNTS = [
  { email: 'creator@reelay.demo', password: 'creator123', role: 'creator', label: 'Creator (GamerX)' },
  { email: 'clipper@reelay.demo', password: 'clipper123', role: 'clipper', label: 'Clipper (Arjun Mehta)' },
];
