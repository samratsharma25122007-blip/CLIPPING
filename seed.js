/**
 * Simulated backend data. Every person, campaign and number here is fictional.
 * In production these come from the API; the shapes are the suggested models.
 */
import { DAY } from '../lib/format';
import { avatar, thumb } from '../lib/art';
import { fundingBreakdown } from '../lib/economics';

const now = Date.now();

export const CREATORS = {
  cr_me: { id: 'cr_me', name: 'Kabir Rao', handle: 'gamerx', display: 'GamerX', type: 'Streamer', bio: 'Full-time BGMI and Valorant streamer. 1.2M across platforms.', followers: '1.2M' },
  cr_zoya: { id: 'cr_zoya', name: 'Zoya Khan', handle: 'zoyalaughs', display: 'Zoya Khan', type: 'Comedian', followers: '860K' },
  cr_pod: { id: 'cr_pod', name: 'Two Chai Podcast', handle: 'twochaipod', display: 'Two Chai Podcast', type: 'Podcaster', followers: '410K' },
  cr_aarav: { id: 'cr_aarav', name: 'Aarav Sen', handle: 'aaravbeats', display: 'Aarav Beats', type: 'Musician', followers: '540K' },
  cr_meera: { id: 'cr_meera', name: 'Meera Iyer', handle: 'meeramoves', display: 'Meera Moves', type: 'Internet personality', followers: '320K' },
  cr_ishita: { id: 'cr_ishita', name: 'Ishita Das', handle: 'ishitastreams', display: 'Ishita Streams', type: 'Streamer', followers: '690K' },
  cr_rohan: { id: 'cr_rohan', name: 'Rohan Malhotra', handle: 'rohanroasts', display: 'Rohan Roasts', type: 'Entertainer', followers: '1.6M' },
  cr_jay: { id: 'cr_jay', name: 'Jay Patel', handle: 'jaytalksmoney', display: 'Jay Talks Money', type: 'Podcaster', followers: '275K' },
};
Object.values(CREATORS).forEach((c) => (c.avatar = avatar(c.handle)));

export const CLIPPERS = {
  cl_me: { id: 'cl_me', name: 'Arjun Mehta', handle: 'arjun.edits', tier: 'verified', platforms: ['Instagram', 'YouTube'], niches: ['Gaming pages', 'Meme pages'], country: 'India', languages: ['Hindi', 'English', 'Hinglish'], followers: 48000, avgViews: 12000, engagement: 6.2 },
  cl_sana: { id: 'cl_sana', name: 'Sana Qureshi', handle: 'sana.cuts', tier: 'premium', followers: 210000 },
  cl_dev: { id: 'cl_dev', name: 'Dev Arora', handle: 'devclipz', tier: 'verified', followers: 95000 },
  cl_nik: { id: 'cl_nik', name: 'Nikhil Joshi', handle: 'memewala.nik', tier: 'premium', followers: 380000 },
  cl_tara: { id: 'cl_tara', name: 'Tara Menon', handle: 'tara.reels', tier: 'verified', followers: 61000 },
  cl_vik: { id: 'cl_vik', name: 'Vikram Singh', handle: 'vik.gaming.hq', tier: 'beginner', followers: 9000 },
  cl_ana: { id: 'cl_ana', name: 'Ananya Rao', handle: 'ananya.edits', tier: 'premium', followers: 150000 },
  cl_kun: { id: 'cl_kun', name: 'Kunal Shah', handle: 'kunal.clips', tier: 'verified', followers: 42000 },
  cl_pri: { id: 'cl_pri', name: 'Priya Nair', handle: 'podbites.priya', tier: 'verified', followers: 37000 },
  cl_omar: { id: 'cl_omar', name: 'Omar Sheikh', handle: 'omar.fx', tier: 'beginner', followers: 6000 },
  cl_ria: { id: 'cl_ria', name: 'Ria Kapoor', handle: 'riacuts', tier: 'verified', followers: 72000 },
  cl_sam: { id: 'cl_sam', name: 'Samar Gill', handle: 'samar.reels', tier: 'premium', followers: 260000 },
};
Object.values(CLIPPERS).forEach((c) => (c.avatar = avatar(c.handle)));

const defaultSpecs = (o = {}) => ({
  duration: '30–45 seconds', aspect: '9:16', resolution: '1080 × 1920', style: 'Fast-paced',
  subtitles: { on: true, font: 'Montserrat Bold', color: '#FFFFFF', position: 'Lower third', animation: 'Word-by-word pop' },
  branding: { logo: '', watermark: '', text: '', hashtags: '', tags: '' },
  restrictions: { words: '', topics: '', styles: '', noAlter: '' },
  references: { links: [], files: [] },
  instructions: '', ...o,
});
const prefs = (o = {}) => ({ platforms: ['Instagram', 'YouTube'], niches: [], country: 'India', language: 'Any', minFollowers: 1000, minAvgViews: 0, engagement: 'Any', minTier: 'beginner', ...o });
const foot = (cid, cat, items) => items.map((n, i) => ({ id: `${cid}_f${i}`, name: n[0], size: n[1], desc: n[2] || '', folder: n[3] || 'Main footage', thumb: thumb(cid + i, cat) }));

function camp(o) {
  const f = fundingBreakdown(o.budget);
  return {
    status: 'active', premiumOnly: false, participants: [], pending: 0, views: 0, alert50Sent: false,
    language: 'Hindi', country: 'India', createdAt: now - 10 * DAY, ...o,
    fee: f.fee, thumb: thumb(o.id, o.category),
    footage: o.footage || foot(o.id, o.category, [['stream_highlights_part1.mp4', '1.8 GB', 'Best moments from the stream'], ['raw_reactions.mp4', '940 MB', 'Facecam reactions only']]),
    specs: defaultSpecs(o.specs), prefs: prefs(o.prefs),
  };
}

export const seedCampaigns = () => [
  camp({ id: 'c_gx1', creatorId: 'cr_me', title: 'Gaming Highlights Distribution', category: 'Gaming', creatorType: 'Streamer', description: 'Turn my BGMI clutch moments and funny fails into short-form highlights. Every week brings fresh stream VODs.', objective: 'Grow followers', platforms: ['Instagram', 'YouTube'], budget: 50000, cpm: 50, maxPerClipper: 5000, spent: 16400, pending: 1600, clipsBase: 21, views: 412000, deadline: now + 18 * DAY, durationDays: 30, language: 'Hinglish', participants: ['cl_dev', 'cl_vik', 'cl_kun', 'cl_sana'],
    footage: foot('c_gx1', 'Gaming', [['bgmi_clutch_4v1.mp4', '2.1 GB', '4v1 clutch at 01:12:40', 'Week 1 VODs'], ['valorant_ace_reaction.mp4', '1.3 GB', 'Ace + chat reaction', 'Week 1 VODs'], ['funny_fails_compilation.mp4', '880 MB', '', 'Week 2 VODs'], ['facecam_rage_moments.mp4', '640 MB', 'Facecam only, no game audio', 'Week 2 VODs']]),
    specs: { style: 'Gaming highlights', branding: { logo: 'GamerX logo (top-right)', watermark: '@gamerx', text: 'Full stream on YouTube /gamerx', hashtags: '#gamerx #bgmi #gaming', tags: '@gamerx' }, restrictions: { words: 'Slurs, abusive language', topics: 'Politics, religion', styles: 'Meme-style text-to-speech voices', noAlter: 'Sponsor segments and facecam overlay' }, references: { links: ['https://example.com/reference-clip-1'], files: [] }, instructions: 'Hook in the first 2 seconds. Keep game audio low under my voice. End with the "follow for daily clutches" card.' },
    prefs: { niches: ['Gaming pages', 'Meme pages'], language: 'Hinglish', minFollowers: 5000 } }),
  camp({ id: 'c_zoya', creatorId: 'cr_zoya', title: 'Stand-up Special: Crowd Work Clips', category: 'Comedy', creatorType: 'Comedian', description: 'Short crowd-work bits from my latest special. Keep the punchline intact.', objective: 'Promote a new video or stream', platforms: ['Instagram', 'YouTube'], budget: 80000, cpm: 60, maxPerClipper: 6000, spent: 21000, views: 350000, deadline: now + 21 * DAY, durationDays: 30, specs: { style: 'Minimal editing' }, prefs: { niches: ['Meme pages', 'Entertainment pages'] } }),
  camp({ id: 'c_pod', creatorId: 'cr_pod', title: 'Podcast Hot Takes, Episode 112', category: 'Podcast', creatorType: 'Podcaster', description: 'Pull the spiciest 30-second takes from our startup-founder episode.', objective: 'Drive traffic to a channel', platforms: ['YouTube', 'Instagram'], budget: 30000, cpm: 40, maxPerClipper: 3000, spent: 9600, views: 240000, deadline: now + 12 * DAY, durationDays: 21, language: 'English', specs: { style: 'Podcast-style', aspect: '9:16' }, prefs: { niches: ['Podcast pages'] } }),
  camp({ id: 'c_aarav', creatorId: 'cr_aarav', title: 'New Single "Neon Monsoon" Launch', category: 'Music', creatorType: 'Musician', description: 'Lyric edits, mood edits and dance clips for my new single.', objective: 'Launch a song or release', platforms: ['Instagram'], budget: 120000, cpm: 75, maxPerClipper: 8000, spent: 30000, views: 400000, deadline: now + 25 * DAY, durationDays: 30, premiumOnly: true, specs: { style: 'Cinematic' }, prefs: { minTier: 'premium', minFollowers: 50000 } }),
  camp({ id: 'c_meera', creatorId: 'cr_meera', title: 'Morning Routine Mini-Vlogs', category: 'Lifestyle', creatorType: 'Internet personality', description: 'Aesthetic 15–20s cuts from my daily vlogs.', objective: 'Build brand awareness', platforms: ['Instagram'], budget: 25000, cpm: 35, maxPerClipper: 2500, spent: 18200, views: 520000, deadline: now + 5 * DAY, durationDays: 21, language: 'English', specs: { style: 'Cinematic', duration: '15–20 seconds' } }),
  camp({ id: 'c_ishita', creatorId: 'cr_ishita', title: 'Valorant Ranked Grind Moments', category: 'Gaming', creatorType: 'Streamer', description: 'Clips from my road-to-Radiant series. Funny comms welcome.', objective: 'Grow followers', platforms: ['YouTube', 'Instagram'], budget: 40000, cpm: 45, maxPerClipper: 4000, spent: 6300, views: 140000, deadline: now + 28 * DAY, durationDays: 30, language: 'Hinglish', prefs: { niches: ['Gaming pages'] } }),
  camp({ id: 'c_rohan', creatorId: 'cr_rohan', title: 'Roast Battle Season 2', category: 'Entertainment', creatorType: 'Entertainer', description: 'Best burns from the roast battle. Strict profanity rules apply.', objective: 'Promote a new video or stream', platforms: ['YouTube', 'Instagram'], budget: 150000, cpm: 55, maxPerClipper: 10000, spent: 47000, views: 854000, deadline: now + 16 * DAY, durationDays: 30, premiumOnly: true, specs: { style: 'Meme-style' }, prefs: { minTier: 'premium' } }),
  camp({ id: 'c_jay', creatorId: 'cr_jay', title: 'Money Mistakes in Your 20s', category: 'Podcast', creatorType: 'Podcaster', description: 'Finance advice clips for a US/UK audience.', objective: 'Drive traffic to a channel', platforms: ['YouTube'], budget: 60000, cpm: 90, maxPerClipper: 5000, spent: 12000, views: 133000, deadline: now + 20 * DAY, durationDays: 30, language: 'English', country: 'United States', prefs: { country: 'United States', language: 'English', niches: ['Podcast pages'], minFollowers: 20000 } }),
  camp({ id: 'c_gx0', creatorId: 'cr_me', title: 'Launch Week Stream Clips', category: 'Gaming', creatorType: 'Streamer', description: 'First campaign: clips from my 24-hour launch stream.', objective: 'Grow followers', platforms: ['Instagram', 'YouTube'], budget: 20000, cpm: 40, maxPerClipper: 2500, spent: 18800, views: 470000, clipsBase: 29, deadline: now - 6 * DAY, durationDays: 14, status: 'ended', createdAt: now - 40 * DAY, participants: ['cl_dev', 'cl_kun', 'cl_me'], refunded: 1320 }),
];

const ver = (status = 'passed') => ({ status, simulated: true, ranAt: now - 2 * DAY, checks: [
  { key: 'format', label: 'Duration and resolution', tech: 'FFmpeg', result: 'pass', detail: '38s · 9:16 · 1080p matches spec' },
  { key: 'duplicate', label: 'Duplicate clip detection', tech: 'Perceptual hashing', result: status === 'manual_review' ? 'warn' : 'pass', detail: status === 'manual_review' ? 'Similar to an existing clip (82% match) – needs a human look' : 'No near-duplicate found' },
  { key: 'subtitles', label: 'Required subtitles', tech: 'OCR', result: 'pass', detail: 'Subtitles detected on 94% of speech frames' },
  { key: 'logo', label: 'Required logo / watermark', tech: 'Image recognition', result: 'pass', detail: 'Logo detected top-right' },
  { key: 'language', label: 'Prohibited language', tech: 'AI moderation', result: 'pass', detail: 'No prohibited words detected' },
  { key: 'spec', label: 'Campaign specifications', tech: 'AI video analysis', result: 'pass', detail: 'Style consistent with brief' },
] });

const sub = (o) => ({ notes: '', comments: [], review: 'pending', publish: null, url: '', platform: '', views: null, earned: 0, pendingEarn: 0, createdAt: now - 2 * DAY, thumb: thumb(o.id, 'Gaming'), duration: '0:38', ...o, verification: o.verification || ver() });

export const seedSubmissions = () => [
  sub({ id: 's1', campaignId: 'c_gx1', clipperId: 'cl_dev', fileName: 'clutch_4v1_final.mp4', notes: 'Used the 4v1 at 01:12:40 with chat overlay.', createdAt: now - 3 * 3600e3 }),
  sub({ id: 's2', campaignId: 'c_gx1', clipperId: 'cl_kun', fileName: 'valo_ace_reaction_v2.mp4', verification: ver('manual_review'), createdAt: now - 7 * 3600e3 }),
  sub({ id: 's3', campaignId: 'c_gx1', clipperId: 'cl_sana', fileName: 'rage_moments_edit.mp4', review: 'approved', publish: 'verified', platform: 'Instagram', url: 'https://instagram.com/reel/demo-sana-01', views: { total: 168000, verified: 160000, pending: 0, suspicious: 6000, rejected: 2000, byDay: [12, 30, 42, 31, 22, 17, 14] }, earned: 5000, createdAt: now - 6 * DAY }),
  sub({ id: 's4', campaignId: 'c_gx1', clipperId: 'cl_vik', fileName: 'funny_fails_short.mp4', review: 'approved', publish: 'verification_pending', platform: 'YouTube', url: 'https://youtube.com/shorts/demo-vik-01', views: { total: 34000, verified: 0, pending: 32000, suspicious: 2000, rejected: 0, byDay: [4, 8, 9, 7, 6] }, pendingEarn: 1600, createdAt: now - 5 * DAY }),
  sub({ id: 's5', campaignId: 'c_zoya', clipperId: 'cl_me', fileName: 'crowdwork_uncle_bit.mp4', review: 'approved', publish: 'verified', platform: 'Instagram', url: 'https://instagram.com/reel/demo-arjun-01', views: { total: 61000, verified: 58000, pending: 0, suspicious: 2200, rejected: 800, byDay: [6, 14, 15, 10, 7, 4, 2] }, earned: 3480, thumb: thumb('s5', 'Comedy'), createdAt: now - 9 * DAY }),
  sub({ id: 's6', campaignId: 'c_gx0', clipperId: 'cl_me', fileName: 'launch_stream_24h_moment.mp4', review: 'approved', publish: 'verified', platform: 'YouTube', url: 'https://youtube.com/shorts/demo-arjun-02', views: { total: 66000, verified: 62500, pending: 0, suspicious: 3500, rejected: 0, byDay: [9, 16, 14, 11, 8, 5, 3] }, earned: 2500, createdAt: now - 30 * DAY }),
];

/** Clippers' and creators' daily view history (thousands) for analytics. */
export const seedViewSeries = () => [18, 22, 26, 31, 29, 35, 42, 40, 47, 52, 49, 58, 63, 61];

export const seedWallets = () => ({
  creator: {
    deposited: 79360, // two fundings incl. fees + a ₹2,360 top-up
    balance: 3680,
    tx: [
      { id: 't1', at: now - 40 * DAY, kind: 'payment', label: 'Funded "Launch Week Stream Clips" (₹20,000 + ₹2,000 fee)', amount: 22000 },
      { id: 't2', at: now - 12 * DAY, kind: 'payment', label: 'Funded "Gaming Highlights Distribution" (₹50,000 + ₹5,000 fee)', amount: 55000 },
      { id: 't3', at: now - 6 * DAY, kind: 'refund', label: 'Refund: "Launch Week Stream Clips" unused ₹1,200 + fee ₹120', amount: 1320 },
      { id: 't4', at: now - 4 * DAY, kind: 'topup', label: 'Wallet top-up via UPI', amount: 2360 },
    ],
    refunds: [{ id: 'r1', at: now - 6 * DAY, campaign: 'Launch Week Stream Clips', unused: 1200, fee: 120 }],
  },
  clipper: {
    totalEarned: 23980, available: 4230, withdrawn: 19750,
    upi: 'arjun.edits@okaxis', bank: { name: 'Arjun Mehta', account: 'XXXX XXXX 4821', ifsc: 'HDFC0001234' },
    tx: [
      { id: 'w1', at: now - 30 * DAY, kind: 'earning', label: 'Verified views · Launch Week Stream Clips', amount: 2500 },
      { id: 'w2', at: now - 25 * DAY, kind: 'withdrawal', label: 'Withdrawal to UPI arjun.edits@okaxis', amount: -8000 },
      { id: 'w3', at: now - 9 * DAY, kind: 'earning', label: 'Verified views · Stand-up Special: Crowd Work Clips', amount: 3480 },
      { id: 'w4', at: now - 8 * DAY, kind: 'withdrawal', label: 'Withdrawal to UPI arjun.edits@okaxis', amount: -11750 },
    ],
  },
});

export const LEADERBOARD = [
  ['cl_nik', [312, 9, 15600], [1240, 22, 62000], [8900, 61, 412000]],
  ['cl_sam', [288, 7, 14400], [1110, 19, 55500], [7600, 54, 356000]],
  ['cl_sana', [240, 8, 12000], [980, 21, 49000], [6400, 49, 301000]],
  ['cl_ana', [205, 6, 10250], [860, 17, 43000], [5100, 40, 238000]],
  ['cl_dev', [176, 6, 8800], [690, 15, 34500], [3900, 33, 182000]],
  ['cl_ria', [150, 5, 7500], [540, 12, 27000], [2600, 24, 121000]],
  ['cl_tara', [131, 4, 6550], [470, 10, 23500], [2100, 21, 98000]],
  ['cl_kun', [98, 4, 4900], [410, 9, 20500], [1700, 18, 80000]],
  ['cl_me', [74, 2, 3700], [260, 5, 13000], [1290, 9, 23980]],
  ['cl_pri', [66, 3, 3300], [240, 7, 12000], [980, 12, 46000]],
  ['cl_vik', [44, 2, 2200], [120, 3, 6000], [190, 4, 9200]],
  ['cl_omar', [21, 1, 1050], [60, 2, 3000], [60, 2, 3000]],
];

export const seedNotifications = () => [
  { id: 'n1', role: 'creator', kind: 'submission', text: 'Dev Arora submitted a clip to "Gaming Highlights Distribution".', at: now - 3 * 3600e3, read: false, link: { page: 'review' } },
  { id: 'n2', role: 'creator', kind: 'budget', text: 'Gaming Highlights Distribution has used 36% of its budget.', at: now - 20 * 3600e3, read: true, link: { page: 'campaign', id: 'c_gx1' } },
  { id: 'n3', role: 'creator', kind: 'ended', text: 'Launch Week Stream Clips has ended. ₹1,320 was refunded to your wallet.', at: now - 6 * DAY, read: true, link: { page: 'wallet' } },
  { id: 'n4', role: 'clipper', kind: 'campaign', text: 'Ishita Streams launched "Valorant Ranked Grind Moments", which matches your preferences.', at: now - 5 * 3600e3, read: false, link: { page: 'campaign', id: 'c_ishita' } },
  { id: 'n5', role: 'clipper', kind: 'verified', text: 'Your views on "crowdwork_uncle_bit.mp4" were verified: 58,000 views.', at: now - 9 * DAY, read: true, link: { page: 'submissions' } },
  { id: 'n6', role: 'clipper', kind: 'payout', text: 'Your payout of ₹3,480 is available to withdraw.', at: now - 9 * DAY, read: true, link: { page: 'earnings' } },
];
