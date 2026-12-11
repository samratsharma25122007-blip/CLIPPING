# Reelay – creator distribution marketplace (interactive demo)

A frontend prototype of a performance-based content distribution marketplace.
Creators fund clipping campaigns with a CPM and budget; independent clippers edit,
submit and publish clips and earn per 1,000 verified views.

Everything is simulated in the browser: no auth, payments, social APIs, AI checks or database.
All people, campaigns and numbers are fictional.

## Run it

```bash
npm install
npm run dev      # local dev server
npm run build    # one self-contained file: dist/index.html
```

Stack: React 18, Vite 5, Tailwind CSS 3, lucide-react. State persists in `localStorage`
(key `reelay-demo-v1`). Reset from the **Demo guide** button or the sidebar.

## Demo logins

Frontend-only, defined in `src/config/platform.js` (`DEMO_ACCOUNTS`). Not real authentication.

| Role | Email | Password |
|---|---|---|
| Creator (GamerX) | `creator@reelay.demo` | `creator123` |
| Clipper (Arjun Mehta) | `clipper@reelay.demo` | `clipper123` |

## The 20-step demo journey

The floating **Demo guide** (bottom-right) lists all 20 steps and ticks them off automatically:
landing → creator sign-in → campaign wizard (info, footage, specs, preferences, budget) →
simulated payment → switch to clipper → marketplace → join → download footage → upload clip →
simulated automated verification → switch to creator → approve/reject → back to clipper →
submit post URL → simulate views → verify views (earnings update) → withdraw.

Shortcuts for presenting: "Fill with sample data" in the wizard, "Add sample footage",
"Use sample clip", "Fill demo URL", and a *Demo control* to force each verification outcome.

## Project structure

> This copy keeps every source file in the repo root (flat layout) so it can be uploaded with GitHub's web uploader. The folder names below describe the logical grouping.

```
src/
  config/platform.js    ← business rules: min CPM, fee rate, fee mode, withdrawal fee, tiers, lists
  lib/economics.js      ← all money maths (earnings, funding breakdown, caps, closure refunds)
  lib/verification.js   ← SIMULATED clip checks (FFmpeg / pHash / OCR / image recognition / AI)
  lib/art.js            ← generated avatars & thumbnails (swap for real media URLs)
  lib/format.js         ← ₹ / Indian number formatting, dates
  data/seed.js          ← fictional seed data; shapes = suggested data models
  store/store.jsx       ← reducer + actions (the "API" layer), selectors, eligibility rules
  components/           ← UI kit (ui.jsx), layout/role switcher/demo guide, cards, charts, clip workflow
  pages/                ← Landing, Auth/role select, clipper/*, creator/*, shared/*
```

## Connecting a real backend

Every state change goes through a reducer action in `src/store/store.jsx`. Each maps to an API call:

| Action | Suggested endpoint |
|---|---|
| `login` / `switchRole` | auth + `GET /me` |
| `saveDraft` | `POST/PATCH /campaigns` (status `draft`) |
| `fund` | `POST /campaigns/:id/payments` → payment gateway webhook → status `active` |
| `setStatus`, `endCampaign` | `POST /campaigns/:id/pause|resume|end` (end triggers refund settlement) |
| `join` | `POST /campaigns/:id/participants` (server re-checks eligibility) |
| `download` | signed URL from object storage |
| `submitClip` | upload to storage → `POST /submissions` → async verification job |
| `review` | `POST /submissions/:id/review` |
| `submitUrl` | `POST /submissions/:id/post` |
| `simulateViews`, `verifyViews` | replaced by scheduled jobs pulling Instagram/YouTube insights + fraud checks |
| `withdraw`, `topup` | payout/collection provider (UPI / bank) |

Keep eligibility (`eligibility()`), earnings caps (`capEarning()`) and settlement (`closureSettlement()`)
on the server in production; the frontend copies are for display only.

## Assumptions (documented defaults)

- **Fee**: 10% campaign fee charged on the funded budget (`feeMode: 'budget_upfront'`). At closure, unused
  budget is refunded together with the fee charged on it, so no fee is ever kept on refunded funds.
  Switch to `'on_spend'` in `config/platform.js` to take the fee only on what is paid out.
- **Budget vs fee vs payout pool**: the budget *is* the clipper payout pool; the fee is separate and shown separately.
- **CPM**: minimum ₹30, no maximum. Earnings = eligible views ÷ 1,000 × CPM, capped by the per-clipper cap and the remaining budget.
- **Views**: views start as *pending*; only *verified* views pay out. Simulation marks 4% suspicious and 1% rejected.
  Screenshots or typed-in numbers are never treated as verified.
- **Reserved funds**: pending (unverified) clipper earnings stay reserved even when a campaign is paused or ended.
- **Joining**: any clipper who matches the creator's preferences joins instantly. Premium-only campaigns are visible
  but locked to non-Premium clippers as motivation.
- **Verification outcomes**: *Passed* and *Manual review* go to the creator; *Needs revision* goes back to the clipper only.
- **Premium**: earned by performance (approval rate, consistency, genuine views, no copyright strikes, completions).
  Premium clippers get a 1.5× per-clipper cap where budgets allow. The demo includes a button to simulate the unlock.
- **Withdrawals**: no fee, minimum ₹100, UPI or bank transfer.
- **Social accounts**: Instagram and YouTube connections are placeholders for future API integrations.
