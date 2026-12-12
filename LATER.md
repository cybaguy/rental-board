# LATER.md — Deferred Ideas & Upgrades

## Rental Board (Project 2) — V2 & Beyond

### Auth & Registration
- [ ] **Email notifications** via Resend or SendGrid (currently in-app notifications only)
- [ ] **Password reset flow** (forgot password link on login page)
- [ ] **Social login** (Google, Apple) via NextAuth OAuth providers
- [ ] **Email verification** on registration
- [ ] **Rate limiting on login attempts** (prevent brute force)

### Location & Data Integrity
- [ ] **Hierarchical location selector** (Country → State → Neighborhood)
- [ ] **Browse location filter** (currently only filter is category; location filter is missing)
- [ ] **Expand NEIGHBORHOODS constant** (currently only 5 Nigerian neighborhoods — need comprehensive coverage)
- [ ] **Phone number validation** with country code dropdown (currently free-text)

### Rental Flow Improvements
- [ ] **Post-approval cancellation** (with reason + counterparty notification)
- [ ] **Rental extension** (borrower requests more days after approval)
- [ ] **Deposit/escrow** (optional for high-value items)
- [ ] **Late return penalty** (automated fee calculation)
- [ ] **Owner ratings** (currently only trust % — no star ratings from renters)

### Search & Discovery
- [ ] **Sort options** (by price, distance, rating, newest)
- [ ] **Price range filter** (min/max)
- [ ] **Availability filter** (show only items available on specific dates)
- [ ] **Search by owner name**
- [ ] **Saved favorites** (heart icon — deferred from Turo style)

### Trust & Safety
- [ ] **ID verification** (upload government ID for verified badge)
- [ ] **Trust score decay** (inactive users lose score over time)
- [ ] **Fraud detection** (flag suspicious rental patterns)
- [ ] **Report listing** button
- [ ] **Admin moderation dashboard**

### Technical / Performance
- [ ] **DNS rebinding defense** in `urlSafety.ts` (resolve hostname → check IP)
- [ ] **EXCLUDE constraint on approved rentals** (DB-level double-booking prevention, beyond transaction check)
- [ ] **Image compression** on upload (currently raw file save)
- [ ] **Cloud storage** (move from `/public/uploads` to Supabase Storage / S3 — required for Vercel deployment)
- [ ] **Image CDN** (serve via Next.js `<Image>` with remote patterns)
- [ ] **Caching** for browse page (Redis or Next.js cache)
- [ ] **Email cron digest** (weekly summary of pending requests)

### UI / UX Polish
- [ ] **Dark mode** toggle
- [ ] **Loading skeletons** for slow pages
- [ ] **Toast notifications** instead of alert() for errors
- [ ] **Confirmation modals match Turo exactly** (currently inline styles)
- [ ] **Animate page transitions**
- [ ] **Accessibility audit** (ARIA labels, keyboard nav, screen reader testing)
- [ ] **Mobile app** (React Native / Flutter version)

### Deployment
- [ ] **Production database** (Neon or Supabase Postgres, not local Postgres.app)
- [ ] **Vercel deployment** (currently local-only)
- [ ] **Custom domain** (not *.vercel.app)
- [ ] **Vercel Cron verification** (test /api/cron/expire-rentals in production)
- [ ] **Monitoring** (Sentry for error tracking)
- [ ] **Analytics** (Vercel Analytics or PostHog)

### Product Decisions to Revisit
- [ ] **Payment integration** (currently offline — cash/bank transfer only)
- [ ] **Fee model** (0% for V1; consider 5-10% commission for V2)
- [ ] **Rental contract PDF generation** (legal protection)
- [ ] **Insurance partnership** (partner with local insurer for damage coverage)

---
- [ ] Weekly cron to delete orphaned blobs (list all blobs, cross-reference with DB, delete orphans)
- [ ] Add admin panel to allow hard-delete of listings (only for spam/harassment)
- [ ] Add "Permanently Delete" button to dashboard with strong confirmation modal

Create a reusable <SafeImage> component with built-in onError fallback

## Rental Board — Demo Feature Future Work
- [ ] Rate limiting on `/api/demo/reset` (currently no limit — abuse possible)
- [ ] Show "Demo Mode" badge on demo-created assets in the browse page
- [ ] Add a "what to try" checklist on the demo dashboard (e.g., "Step 1: Approve a request, Step 2: Mark as returned")
- [ ] OIDC authentication for Vercel Blob (remove static token)
- [ ] Real-time notifications (currently pull-based on navigation)
- [ ] Rate limiting on registration (currently open — spam account risk)
- [ ] Add `isDemo` boolean to User model (currently uses email domain matching)

## Project 3-5 Deferred Features

### Focus Vault (Project 3)
- [ ] (to be filled in when Project 3 starts)

### Small Business Pocket (Project 4)
- [ ] (to be filled in when Project 4 starts)

### Campus Pantry (Project 5)
- [ ] (to be filled in when Project 5 starts)