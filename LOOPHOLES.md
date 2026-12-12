# LOOPHOLES.md — Known Issues & Deferred Bugs

## Rental Board (Project 2)

### Active (unresolved)
- **Redirect SSRF test limitation:** Cannot test that `/api/rentals/availability` re-checks `isSafeUrl` on every redirect hop because public services (httpbin, httpbingo) block redirects to private IPs. Verified by code inspection only. Not blocking V1.
- **`gen.php` orphaned row:** If a legacy asset still has a broken `imageUrls` array with empty filenames, it renders a broken cover. Mitigated by `/placeholder.svg` fallback. Low priority since only affects legacy test data.

### Resolved (for reference / regression tests)
- ✅ **Multi-image upload double-append:** Fixed by removing `name="images"` from the `<input>` so `FormData` doesn't auto-capture. See commit history for details.
- ✅ **`imageUrl` → `imageUrls` schema migration:** All 8 files updated. Build fails if any `imageUrl` reference exists.
- ✅ **`useSearchParams` without Suspense:** Fixed in `/login/page.tsx` with `<Suspense>` wrapper.
- ✅ **Delist creates hard delete:** Fixed with `isActive` boolean (soft delete).
- ✅ **Duplicate self-rental requests:** Fixed with own-active-conflict check in `/api/rentals/route.ts`.
- ✅ **`prisma.config.ts` from Prisma 8:** Removed. Only `prisma7.config.ts` remains.
- ✅ **`notification` model not in client:** Fixed with `rm -rf src/generated/prisma && npx prisma7 generate`.
- ✅ **`asset.imageUrl` on dashboard:** Fixed with `validImages` filter in detail page.
- ✅ **Font revert after shadcn install:** Fixed by setting `--font-sans: var(--font-geist-sans)` in `globals.css`.

### Testing Notes
- **`LOOPHOLES.md` is where we log "noticed but not fixing."** Don't reopen closed bugs unless they regress.
- **Vercel cron is untested locally.** First production deployment should verify via `curl -H "Authorization: Bearer $CRON_SECRET" https://your-app.vercel.app/api/cron/expire-rentals`.

### Environment-Specific Gotchas
- **macOS system clock drift:** If the local clock is behind, TLS certificates fail validation. Fix: `sudo sntp -sS time.apple.com`.
- **Prisma 7 stale client:** After schema changes, always run `rm -rf src/generated/prisma && npx prisma7 generate && rm -rf .next && npm run dev`. The `rm -rf` sequence is required because Turbopack caches the compiled SSR bundle.
- **Browser extensions inject hydration attributes:** Grammarly, QuillBot, and Quizlet add `data-gr-*`, `data-qb-*` attributes to `<html>` and `<body>`. Silenced with `suppressHydrationWarning` on both tags in `layout.tsx`.


### Prisma 7 stale client (recurring)
After ANY `prisma7 db push` or `db push --force-reset`, the client may not regenerate. Always run:
```bash
rm -rf src/generated/prisma && npx prisma7 generate --config ./prisma7.config.ts
# Then restart dev server

### Neon cold-start (P1001)
For seeding and migrations, use the **direct hostname** (no `-pooler`) with `connect_timeout=30`. The pooler adds latency during wake-up. For production runtime, use the pooler with `pgbouncer=true`.
---

## Other Projects (Placeholder)

### The Un-Feed (Project 1)
- (Close-out complete — see `the-unfeed` repo's LOOPHOLES.md)

### Focus Vault (Project 3)
- (to be filled in when Project 3 starts)

### Small Business Pocket (Project 4)
- (to be filled in when Project 4 starts)

### Campus Pantry (Project 5)
- (to be filled in when Project 5 starts)