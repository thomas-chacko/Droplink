# Droplink - Phase Tracker

Source of truth for scope: [PROJECT_PLAN.md](PROJECT_PLAN.md). Update this file at the end of every step.

Legend: `[x]` done, `[ ]` not started, `[~]` in progress / partly done.

## Current status

| Item | Value |
|---|---|
| Current phase | **Phase 9 - Hardening (Complete)** |
| Current step | Phase 9 complete; ready for **Phase 10 - Payments (One-Time Lifetime Pro)** |
| Last completed step | Phase 9 - `/api/health`, `/api/me/export` (GDPR), CSP & Security Headers, CSRF Origin check, Rate-limit audit |
| Payments | Phase 10 (One-time Razorpay INR / Stripe USD checkout) |
| Last updated | 2026-12-14 |

## Phase overview

| Phase | Name | Status | Progress |
|---|---|---|---|
| 0 | Foundation and security fixes | Done | 0A-0D and exit criteria complete |
| 1 | Auth v2 | Done | Complete (Brevo SMTP verified locally; Google OAuth UI pending) |
| 2 | Core creator product | Done | Complete (+ Edit Link modal, Activity infinite scroll) |
| 3 | Plans, limits, price data | Done | Complete (Free `maxLinks: 6` default via `FREE_MAX_LINKS` + One-Time Pro Lifetime: ₹49 IN / $1.99 USD) |
| 4 | Admin panel | Done | Complete (+ INR/USD one-time price editor, Contacts/Tickets) |
| 5 | Analytics | Done | Complete (+ Country, Browser, OS, Most/Latest Clicked, Activity page) |
| 6 | Themes, SEO | Done | Complete (+ Custom Image BG with overlay/blur, Sitewide SEO & JSON-LD; Custom Domains removed) |
| 7 | Support, notifications, legal | Done | Complete (+ PWA installable app, Mobile/iPad Mini UX) |
| 8 | Auth & Growth Extras | Done | Google OAuth UI + Dynamic Per-Profile OG Image (`/[username]/opengraph-image.tsx`); add Google keys in env |
| 9 | Hardening | Done | `/api/health`, `/api/me/export` (GDPR), CSP/Security headers, CSRF origin check, rate-limit audit |
| 10 | Payments | Not started | One-time Razorpay (INR) & Stripe (USD) checkout + webhooks |
| 11 | Go-live | Not started | Live keys, custom domain, SPF/DKIM/DMARC, Search Console, smoke test |

## Decisions log

| Date | Decision |
|---|---|
| 2026-12-10 | All models are created up front in Phase 0B (schemas only, routes come in their own phase). |
| 2026-12-10 | No Upstash/Redis. Rate limiting uses a MongoDB `RateLimit` collection with a TTL index (built in Phase 1). |
| 2026-12-10 | Payments are the last phase; admin grants plans manually until then. |
| 2026-12-10 | Free-plan link limit is admin-configurable (`Plan.limits.maxLinks`, e.g. 2). |
| 2026-12-10 | Single httpOnly cookie `droplink_session` holds the JWT (SameSite=Lax, Secure in production, lifetime = JWT expiry). Refresh rotation comes in Phase 1. |
| 2026-12-10 | The Bearer header is no longer accepted and login/signup no longer return the token in the body. Server-to-server API access arrives later as API keys (Phase 8). |
| 2026-12-10 | `proxy.ts` only does an optimistic JWT check (no DB). The real role/status check stays in `requireAuth` on every API call. |
| 2026-12-10 | `/api/auth/me` clears the cookie on 401 and 403, so a deleted or blocked user cannot loop between `proxy.ts` and the dashboard. |
| 2026-12-12 | Custom Domains module removed cleanly to simplify hosting and focus on core link-in-bio speed. |
| 2026-12-13 | Switched from 3-tier monthly/yearly plans (Free/Pro/Business) to a **2-plan model**: **Free** + **One-Time Pro Lifetime** (₹49 in India `IN`, $1.99 USD globally; admin-editable). |
| 2026-12-13 | Added Custom Background Image uploads (`bgStyle: 'image'`) with shadow overlay & blur controls, PWA install support, and `lg:` (`1024px+`) sidebar breakpoint for iPad Mini UX. |
| 2026-12-10 | The auth store is no longer persisted. `AuthProvider` reloads the user from `/api/auth/me` on each full page load. |
| 2026-12-10 | Axios redirects to `/login` on 401 only inside `/dashboard` and `/admin`. Before, a wrong password on the login page caused a full reload that wiped the error message. |
| 2026-12-10 | Local MongoDB maps to host port 27018 because 27017 is used by another local container (`mcp-mongodb`). |
| 2026-12-10 | Cloudinary env vars are optional (only `/api/upload` needs them), so seeds and auth run without them. |
| 2026-12-10 | Prices and amounts are stored in minor units; `provider: "manual"` marks admin-granted subscriptions. |
| 2026-12-10 | Google login moved from Phase 6 to Phase 1 (Auth v2). |
| 2026-12-10 | Signup and login use email and password. Email is verified with a 6-digit code, not a link. |
| 2026-12-10 | Email sending uses Nodemailer over SMTP: Mailpit locally, Brevo free SMTP in production. Resend is dropped. |
| 2026-12-10 | Unverified users can log in, but their public page stays hidden and `isPublic` cannot be turned on until verified (Option A). |
| 2026-12-10 | Verification codes expire after 10 minutes, are single-use, lock after 5 wrong attempts, and are stored as HMAC hashes. Resend limit: 1 per minute, 5 per day. |
| 2026-12-10 | Base currency is USD (`regions: ["default"]`). Countries without their own price row see USD. |
| 2026-12-10 | Provider routing by charge currency: INR goes to Razorpay; USD, AED, EUR, GBP go to Stripe. |
| 2026-12-10 | Price rows: USD (default), INR (IN), AED (AE). Prices are set manually in admin, never auto-converted. |
| 2026-12-10 | Role and status are read from the DB on every request (`requireAuth`), so a demoted or blocked user loses access immediately. JWT carries `{userId, role}` only. |
| 2026-12-10 | Login returns one generic 401 for unknown email, wrong password, or deleted account. Status is checked after the password check. |
| 2026-12-10 | Signup duplicate returns 409 with one generic message. Password minimum stays at 6 (matches model); raising it is a follow-up. |
| 2026-12-10 | Self-delete is soft (`deletedAt`). Hard delete is deferred to the GDPR phase (9). |
| 2026-12-10 | `GET /api/users` is stubbed with 410. The admin list returns in Phase 4 at `/api/admin/users`. |
| 2026-12-10 | Auth routes keep top-level `token` and `user` because `services/authServices.ts` reads them directly. Changes in 0D. |
| 2026-12-10 | Uploads require login and accept images only (JPEG, PNG, GIF, WebP; max 5 MB). The MIME check trusts the client `file.type`; content sniffing is not done. |
| open | Pro draft prices (USD 5, INR 49, AED 4) need owner confirmation; tax approach (Stripe Tax or Merchant of Record); regional price tiers beyond the first rows; trial behavior. Decide before Phase 10. |

---

## Phase 0 - Foundation and security fixes

### 0A - Architecture and config (code done, waiting on Cloudinary keys)
- [x] Add `zod` as a direct dependency
- [x] `lib/env.ts` - validated env, no secret fallbacks
- [x] `lib/response.ts` - `ok()` / `fail()`
- [x] `lib/errors.ts` - `AppError`, helpers, `handleError()`
- [x] `lib/validators/common.ts` - `objectIdSchema`, `paginationSchema`, `parseBody()`
- [x] `.env.example` and `.gitignore` exception
- [x] `docker-compose.yml` (MongoDB, Mailpit)
- [x] `typecheck` script
- [x] `lib/jwt.ts`, `lib/cloudinary.ts`, `server/db/connection.ts` use `env`
- [x] README: remove `NEXTAUTH_*`, point to `.env.example` and `docs/`
- [x] `.env.local` created with generated `JWT_SECRET`; `docker compose up -d` running (MongoDB on host port 27018, Mailpit on 8025/1025)
- [ ] Owner (optional until image uploads are used): fill `CLOUDINARY_*` in `.env.local`; they are now optional in `lib/env.ts`

### 0B - Backend models (schemas only) - done
Extend existing:
- [x] `User`: `role`, `status`, `emailVerified(+At)`, `plan`, `planExpiresAt`, `trialEndsAt`, `limitOverrides`, `lastLoginAt`, `loginCount`, `deletedAt`, `settings` object with defaults; `isPremium` is now a virtual (`plan !== "free"`)
- [x] `Link`: `type`, `thumbnail`, `clickCount`, `scheduledStart/End`, `isArchived`, `isFlagged` (`url` not required for `header` type)
- [x] Fix `types/user.ts` (`settings` type, new fields) and `types/link.ts`
- [x] `constants/enums.ts` (shared enum values), `types/plan.ts` (`PlanLimits`), `server/models/helpers.ts` (`defineModel`, `planLimitFields`), `server/models/index.ts` (barrel)

New models (`server/models/`):
- [x] `Plan`
- [x] `Subscription`
- [x] `Payment`
- [x] `Invoice`
- [x] `Coupon`
- [x] `WebhookEvent`
- [x] `ViewEvent`
- [x] `ClickEvent`
- [x] `AnalyticsDaily`
- [x] `RefreshToken`
- [x] `VerificationToken`
- [x] `RateLimit`
- [x] `Theme`
- [x] `Report`
- [x] `SupportTicket`
- [x] `AuditLog`
- [x] `Announcement`
- [x] `Domain`
- [x] `ApiKey`
- [x] `Setting`
- [x] `Team` / `TeamMember`

Scripts:
- [x] Add `tsx`; `seed:admin`, `seed:plans`, `db:indexes` scripts
- [x] `scripts/seed-admin.ts` (creates/promotes a superadmin from `SEED_ADMIN_*`)
- [x] `scripts/seed-plans.ts` (Free `maxLinks: 6` via `FREE_MAX_LINKS`, Pro, Business; never overwrites admin edits)
- [x] `scripts/sync-indexes.ts`

Notes:
- Money is stored in minor units (cents / paise).
- Existing dev users have no `role`/`plan` in the DB; Mongoose fills defaults on load, but `.lean()` queries and DB filters will not see them until they are saved once.
- The old user routes still accept arbitrary `$set` bodies (`role`, `plan` can be written) until 0C.

### 0C - Role-based backend and security fixes - done
- [x] `lib/auth/guards.ts`: `requireAuth`, `requireRole`, `isBlocked`, blocked-status check (403 `ACCOUNT_BLOCKED`)
- [x] JWT payload carries `userId` and `role` (`lib/jwt.ts`)
- [x] Reserved usernames list (`constants/reserved-usernames.ts`) + zod schemas (`lib/validators/auth.ts`, `user.ts`, `link.ts`)
- [x] `POST /api/auth/signup` - zod, reserved names, 409 on duplicate, 201
- [x] `POST /api/auth/login` - zod, generic 401, blocks suspended/banned after password check, updates `lastLoginAt` and `loginCount`
- [x] `GET /api/users` - stubbed 410 (admin list comes in Phase 4)
- [x] `GET/PUT/DELETE /api/users/[id]` - self only, whitelisted fields (no `role`, `plan`, `isPremium`, `password`), soft delete
- [x] `POST /api/upload` - auth required, image types only, 5 MB limit, `resource_type: image`
- [x] `GET /api/user/[username]` - respects `isPublic`, blocked/deleted/flagged/archived filtered, sorted by `order`
- [x] `/api/links` and `/api/links/[id]` - zod validation, owner-scoped queries, 201 on create
- [x] Raw `error.message` no longer returned from the 0C routes (uses `handleError` / `fail`)
- [x] Profile page upload sends `Authorization: Bearer` header
- [x] Delete `lib/middleware/auth.ts` (dead code, replaced by `lib/auth/guards.ts`)
- [x] Cleanup: deleted `lib/validation.ts` (no remaining usages)
- [x] Old users missing `role`/`status`/`plan`/`emailVerified`/`loginCount`/`settings.isPublic` backfilled by `npm run db:backfill-users` (safe to re-run)

### 0D - Frontend auth and role refactor - done
- [x] `GET /api/auth/me`
- [x] `POST /api/auth/logout`
- [x] httpOnly cookie session (`lib/auth/session.ts`; login and signup set it, logout and `/me` clear it)
- [x] `lib/auth/guards` reads the cookie; Bearer header removed
- [x] `useAuthStore`: added `role`, `plan`, `status`, `isInitialized`; no persistence, no token
- [x] `axios/config.ts`: `withCredentials`, token header removed, 401 handling scoped to protected paths
- [x] Replaced `ProtectedRoute` / `AuthRedirect` with `RequireAuth` (role-aware) and `AuthProvider`; deleted `lib/auth.ts`
- [x] `proxy.ts`: protects `/dashboard/*` and `/admin/*`, sends signed-in users away from `/login` and `/signup`
- [x] Empty `/admin` layout shell (admin and superadmin only)
- [x] Login, signup, dashboard layout and profile upload use the cookie flow
- [x] `services/authServices.ts` and `urls/index.ts` updated
- [x] Known: `NEXT_PUBLIC_API_URL` same-origin issue fixed. `axios/config.ts` uses a relative base URL in the browser, so requests always go to the page's origin (works on `localhost` and the network IP). `NEXT_PUBLIC_API_URL` is only used outside the browser.
- [~] Known: no CSRF token yet; SameSite=Lax blocks cross-site POST/PUT/DELETE. Deferred to Phase 9 (by plan), not a Phase 0 blocker.

**Phase 0 exit criteria**
- [x] No route lets a user act on another user's data (verified at runtime for `/api/users/[id]` and `/api/links/[id]`)
- [x] App refuses to boot with missing secrets (re-verified: missing or short `JWT_SECRET` is refused, `.env.local` boots)
- [x] Admin user can be seeded and reach `/admin`
- [x] `npm run typecheck` and `npm run lint` clean (0 errors, 0 warnings; one `<img>` warning suppressed with a reason in `TestimonialsSection.tsx`)

---

## Phase 1 - Auth v2
- [x] Refresh token rotation (`RefreshToken` in use), access token short-lived (`JWT_ACCESS_SECRET` / `JWT_REFRESH_SECRET`)
- [x] `POST /api/auth/refresh` (with token family reuse detection)
- [x] `POST /api/auth/verify-email` (6-digit code), `POST /api/auth/resend-verification` (flow in PROJECT_PLAN section 6.3)
- [x] `POST /api/auth/forgot-password`, `POST /api/auth/reset-password`, `POST /api/auth/change-password`
- [x] `GET /api/auth/sessions`, `DELETE /api/auth/sessions/[id]`
- [x] `GET/PUT/DELETE /api/me`
- [x] `GET /api/me/username-available`
- [x] MongoDB-backed rate limiter (`lib/rate-limit.ts`) on login/signup/forgot-password/resend-verification
- [x] Email sending via Nodemailer SMTP (Mailpit locally, Brevo in production) + templates (verify code, reset)
- [x] Owner: create Brevo account, verify sender, put `SMTP_USER`, `SMTP_PASS`, `EMAIL_FROM` in `.env.local`
- [x] `VerificationToken.attempts` field; codes hashed with `EMAIL_VERIFY_SECRET`, 10-minute expiry, 5-attempt lock
- [x] Unverified users: public page hidden and `isPublic` toggle blocked until `emailVerified`
- [x] Pages: verify-email, forgot-password, reset-password; update login/signup, dashboard banner, and settings
- [x] Optional Google login (`GET /api/auth/google`, `/api/auth/google/callback`, `User.googleId`, password optional for Google-only accounts)

## Phase 2 - Core creator product
- [x] `PUT /api/links/reorder`, `PATCH /api/links/[id]/toggle`, `POST /api/links/[id]/duplicate`
- [x] URL validation (http/https only), link types, thumbnails, scheduling fields
- [x] `PUT /api/me/theme`, `PUT /api/me/settings`
- [x] Upload hardening (replace and delete old asset)
- [x] Public profile: SEO/OG tags, QR code, share, schedule filter
- [x] `GET /r/[linkId]` click redirect
- [x] Drag-and-drop links UI

## Phase 3 - Plans, limits, price data
- [x] `lib/entitlements.ts` (`canCreateLink`, `canUseFeature`, `getLimits`, `enforceDowngradeLimits`)
- [x] `requirePlan` guard in `lib/auth/guards.ts`
- [x] Enforce `maxLinks` and other limits in link/settings code paths
- [x] Downgrade handling, trial logic (`POST /api/billing/start-trial`), trial-expiry cron (`GET /api/cron/trials`), plan deactivation (`POST /api/billing/cancel-plan`)
- [x] `GET /api/billing/plans`, `GET /api/public/plans` (country-based currency)
- [x] 2-plan model: **Free** + **One-Time Pro Lifetime** (`INR` ₹49 for `IN`, `USD` $1.99 default globally; admin-editable)
- [x] Pricing page (`/pricing` + `PricingSection`) from API; dashboard usage meter ("X of Y links") + `Upgrade Now` CTA
- [x] `POST /api/admin/users/[id]/grant-plan`

## Phase 4 - Admin panel
- [x] `/admin` layout, KPI dashboard (`GET /api/admin/stats`, `/stats/timeseries`)
- [x] Users: list, detail, edit, soft-delete, suspend/unsuspend/ban, role, reset-password, impersonate, export, limit overrides
- [x] Plans editor (`/api/admin/plans`) incl. limits and per-currency prices; region table
- [x] Links moderation (`/api/admin/links`), reports (`/api/admin/reports`)
- [x] Platform settings (`/api/admin/settings`), admin management (`/api/admin/admins`)
- [x] Audit log writer (`lib/audit.ts`) + viewer (`/api/admin/audit-logs`)

## Phase 5 - Analytics
- [x] `POST /api/track/view`, click tracking (`GET /r/[linkId]`), bot filter, daily-rotating hashed visitors (`lib/analytics.ts`)
- [x] Daily aggregation cron (`/api/cron/analytics`)
- [x] `/api/analytics/*` (overview, timeseries, links, referrers, countries, devices, export)
- [x] Dashboard analytics page (`/dashboard/analytics`) with Recharts charts; retention by plan

## Phase 6 - Themes, SEO
- [x] `/api/themes`, `/api/themes/apply`, `/api/public/themes`, `/api/admin/themes` (+ `scripts/seed-themes.ts`)
- [x] Custom colors/fonts/gradients/background images with shadow overlay & blur controls and live preview (`/dashboard/theme`)
- [x] Sitewide SEO: `robots.ts`, `sitemap.ts` (all public pages + active profiles), `Organization` / `WebSite` / `SoftwareApplication` / `FAQPage` / `AboutPage` JSON-LD, enriched `/about` and `/faq`
- [x] Custom Domains module removed (kept profiles fast and simple at `/[username]`)

## Phase 7 - Support, notifications, legal & UX
- [x] `/api/contact`, `/api/report`, `/api/support/tickets*`, `/api/admin/tickets*`
- [x] `/api/admin/announcements`, `/api/public/announcements` (+ dashboard banners)
- [x] Email templates (welcome, trial ending in `emails/templates.ts`)
- [x] Pages: Privacy, Terms, Cookies, About, FAQ, Help, Contact; fixed footer links; dashboard Support & admin Tickets/Announcements UI
- [x] PWA support (`manifest.webmanifest`, service worker, icons, Install App card in Settings)
- [x] Mobile & iPad Mini UX overhaul (`lg:` sidebar drawer, loading skeletons, modal link editing, `/dashboard/activity` infinite scroll)

## Phase 8 - Auth & Growth Extras (Business tier cancelled)
- [~] Business tier (Teams, API keys, White label) — **cancelled** in favor of Free + One-Time Pro Lifetime
- [x] "Continue with Google" UI button on Login/Signup + OAuth error handling (backend ready; owner to add `GOOGLE_CLIENT_ID` & `GOOGLE_CLIENT_SECRET` in env)
- [x] Dynamic OG image generation per creator profile (`app/[username]/opengraph-image.tsx`)

## Phase 9 - Hardening (Pre-Payment)
- [~] Automated test packages (Vitest / Playwright) — **skipped** per preference (manual + `typecheck` / `lint` verification)
- [x] `GET /api/health` (MongoDB ping + latency + uptime)
- [x] Security headers / CSP / HSTS / Permissions-Policy (`next.config.ts`), CSRF Same-Origin checks (`proxy.ts`), rate-limit audit (`enforceRateLimit` verified across auth, contact, report, export)
- [x] GDPR data export (`GET /api/me/export` + Settings "Download JSON" button) & soft-delete session revocation verified
- [~] `npm audit` (requires online registry access; run outside sandbox / on Vercel CI before Phase 11 Go-live)

## Phase 10 - Payments (One-Time Lifetime Pro)
- [~] Provider routing decided (`INR` -> Razorpay, `USD` / rest of world -> Stripe; one-time payment model)
- [ ] `PaymentProvider` abstraction (`lib/payments/{razorpay,stripe}.ts`)
- [ ] `/api/billing/checkout`, `/api/billing/verify` (one-time order/session verification)
- [ ] `/api/webhooks/razorpay`, `/api/webhooks/stripe`
- [ ] Admin: payments log, refunds, webhook inspector
- [ ] Connect Pricing & Dashboard `Upgrade Now` buttons to live checkout flow

## Phase 11 - Go-live
- [ ] Live Razorpay/Stripe keys and webhooks, production env on Vercel, own custom domain and cookie domain
- [ ] Email domain (SPF/DKIM/DMARC), Google Search Console `sitemap.xml` submission, monitoring, backup test
- [ ] Smoke test with a real small one-time payment and refund

---

## API status (existing handlers)

| Route | Phase that fixes it | Status |
|---|---|---|
| POST `/api/auth/signup` | 0C (done), 1 | Hardened in 0C; sets the session cookie in 0D; 6-digit email code and rate limit in 1 |
| POST `/api/auth/login` | 0C (done), 1 | Hardened in 0C; sets the session cookie in 0D; refresh and rate limit in 1 |
| GET `/api/auth/me` | 0D (done) | New: current user from the cookie |
| POST `/api/auth/logout` | 0D (done) | New: clears the cookie |
| GET `/api/user/[username]` | 0C (done), 2 | Filtered in 0C (public only, no blocked/deleted); further SEO work in 2 |
| GET/POST `/api/links` | 0C (done), 2 | Owner-scoped with zod in 0C; more features in 2 |
| GET/PUT/DELETE `/api/links/[id]` | 0C (done) | Owner-scoped in 0C |
| POST `/api/upload` | 0C (done), 2 | Auth and image-only in 0C; replace and delete old asset in 2 |
| GET `/api/users` | 0C (done) | Stubbed 410; admin list in Phase 4 |
| GET/PUT/DELETE `/api/users/[id]` | 0C (done) | Self only, whitelisted, soft delete |

Total handlers: 15 existing, about 108 new planned. New handlers are marked per phase above.

## Models status

| Model | Phase | Status |
|---|---|---|
| `User` | 0B (extend) | Done |
| `Link` | 0B (extend) | Done |
| All 22 other models (see 0B list) | 0B | Done (schemas only; no routes yet) |

## Verification log

| Date | Step | Check | Result |
|---|---|---|---|
| 2026-12-10 | 0A | `npm run typecheck` | New files clean. 3 pre-existing errors for `@/public/images/logoImage.png` imports (likely missing generated `next-env.d.ts`; run `next dev` once) |
| 2026-12-10 | 0A | `docker compose up -d`, MongoDB ping | MongoDB responds on 27018, Mailpit healthy |
| 2026-12-10 | 0B | `npm run typecheck`, `npx eslint` on new dirs | Clean (only 1 pre-existing unused-var warning in `lib/jwt.ts`) |
| 2026-12-10 | 0B | `npm run db:indexes` | All 24 models register, indexes built |
| 2026-12-10 | 0B | `seed:plans` and `seed:admin`, run twice | Created on first run, unchanged on second; Free `limits.maxLinks = 2`, admin is `superadmin`, `settings.isPublic` defaults true |
| 2026-12-10 | 0B | `isPremium` virtual | Works on documents and is included in JSON output |
| 2026-12-10 | 0C | `npx tsc --noEmit` | Exit 0, no errors |
| 2026-12-10 | 0C | `get_errors` on 16 changed files | No errors |
| 2026-12-10 | 0C | `npx eslint lib app/api constants services app/dashboard/profile` | 5 errors, 2 warnings, all in `app/dashboard/profile/page.tsx` (`catch (error: any)`, unused `error`). Pre-existing pattern; not from the 0C edit. Fix in a later cleanup. |
| 2026-12-10 | 0C | Runtime checks (curl signup/login/upload without token, cross-user PUT) | Done during 0D: upload without cookie 401; cross-user PUT 403; self PUT ignores `role`/`plan`; suspended login 403 |
| 2026-12-10 | 0C | `npx tsc --noEmit` after deleting `lib/middleware/auth.ts` and `lib/validation.ts` | Exit 0 |
| 2026-12-10 | 0C | `npm run db:backfill-users`, run twice | Exit 0 both times; 0 users updated (local DB has no legacy users). Not yet tested against real legacy data. |
| 2026-12-10 | 0D | `npx tsc --noEmit` | Exit 0 |
| 2026-12-10 | 0D | `npx eslint` on all 0D files | Clean. Whole repo: 26 errors, 9 warnings in older files (`any`, unescaped quotes, `<a>` links, setState in effect) |
| 2026-12-10 | 0D | curl as guest | `/dashboard` and `/admin` 307 to `/login`; `/login` 200; `/api/auth/me` 401 |
| 2026-12-10 | 0D | curl signup as new user | 201; cookie is `HttpOnly; SameSite=lax; Max-Age=604800`; body has no token; `/me` 200, `/dashboard` 200, `/admin` 307 to `/dashboard`, `/login` 307 to `/dashboard` |
| 2026-12-10 | 0D | Bearer-only request to `/api/auth/me` | 401 (header no longer accepted) |
| 2026-12-10 | 0D | Seeded superadmin login | `/admin` 200 |
| 2026-12-10 | 0D | Logout, then a suspended account | Logout clears the cookie, `/me` 401. Suspended: `/me` 403 and cookie cleared, `/login` stays reachable (no redirect loop), login 403 |
| 2026-12-10 | 0D | Browser walk-through (login form, dashboard, logout button, profile upload) | Not yet done; checked with curl only |
| 2026-12-10 | 0 exit | Boot check: `lib/env.ts` with `JWT_SECRET` unset, and with a 5-char secret | Refused with `Invalid environment variables` (JWT_SECRET must be 32+ chars) |
| 2026-12-10 | 0 exit | Boot check: `lib/env.ts` with `--env-file=.env.local` | Boots |
| 2026-12-10 | 0 exit | Curl as two new users (A and B): B GET/PUT/DELETE on A's link | 404 each; B's list is empty; A's GET/PUT 200; A's DELETE 200, second DELETE 404; anon GET 401. Test users removed from DB |
| 2026-12-10 | 0 exit | `npx tsc --noEmit` and `npx eslint .` after lint cleanup | Exit 0 both; ESLint reports 0 problems |
| 2026-12-10 | 0 exit | Curl smoke after edits: `/`, `/login`, `/signup` | 200 each; `/dashboard` 307 to `/login` as guest |
| 2026-12-11 | 1 | `npx next typegen`, `npm run typecheck`, `npm run lint` | Exit 0 across all checks (0 TS errors, 0 ESLint problems) |
| 2026-12-12 | 2 | `npx next typegen`, `npm run typecheck`, `npm run lint` | Exit 0 across all checks (0 TS errors, 0 ESLint problems) |
| 2026-12-12 | 3 | `npx next typegen`, `npm run typecheck`, `npm run lint` | Exit 0 across all checks (0 TS errors, 0 ESLint problems) |
| 2026-12-12 | 4 | `npx next typegen`, `npm run typecheck`, `npm run lint` | Exit 0 across all checks (0 TS errors, 0 ESLint problems) |
| 2026-12-12 | 5 | `npx next typegen`, `npm run typecheck`, `npm run lint` | Exit 0 across all checks (0 TS errors, 0 ESLint problems) |
| 2026-12-12 | 6 | `npx next typegen`, `npm run typecheck`, `npm run lint` | Exit 0 across all checks (0 TS errors, 0 ESLint problems) |
| 2026-12-12 | 7 | `npx next typegen`, `npm run typecheck`, `npm run lint` | Exit 0 across all checks (0 TS errors, 0 ESLint problems) |
| 2026-12-13 | Post-7 | `npm run typecheck`, `npm run lint` after Lifetime Pro, Image BG, PWA, Mobile/iPad UX & SEO | Exit 0 across all checks (0 TS errors, 0 ESLint problems) |
