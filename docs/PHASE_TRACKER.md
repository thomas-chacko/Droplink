# Droplink - Phase Tracker

Source of truth for scope: [PROJECT_PLAN.md](PROJECT_PLAN.md). Update this file at the end of every step.

Legend: `[x]` done, `[ ]` not started, `[~]` in progress / partly done.

## Current status

| Item | Value |
|---|---|
| Current phase | **Phase 0 - Foundation and security fixes** |
| Current step | **0C - Role-based backend and security fixes** (next to start) |
| Last completed step | 0B - Backend models |
| Payments | Last phase (10); not before Phase 9 |
| Last updated | 2026-12-10 |

## Phase overview

| Phase | Name | Status | Progress |
|---|---|---|---|
| 0 | Foundation and security fixes | In progress | 0A, 0B done; 0C-0D pending |
| 1 | Auth v2 | Not started | |
| 2 | Core creator product | Not started | |
| 3 | Plans, limits, price data | Not started | |
| 4 | Admin panel | Not started | |
| 5 | Analytics | Not started | |
| 6 | Themes, SEO, domains | Not started | |
| 7 | Support, notifications, legal | Not started | |
| 8 | Business tier | Not started | |
| 9 | Hardening | Not started | |
| 10 | Payments | Not started | |
| 11 | Go-live | Not started | |

## Decisions log

| Date | Decision |
|---|---|
| 2026-12-10 | All models are created up front in Phase 0B (schemas only, routes come in their own phase). |
| 2026-12-10 | No Upstash/Redis. Rate limiting uses a MongoDB `RateLimit` collection with a TTL index (built in Phase 1). |
| 2026-12-10 | Payments are the last phase; admin grants plans manually until then. |
| 2026-12-10 | Free-plan link limit is admin-configurable (`Plan.limits.maxLinks`, e.g. 2). |
| 2026-12-10 | Assumed: single httpOnly-cookie JWT in Phase 0D, refresh rotation in Phase 1 (not yet confirmed by the owner). |
| 2026-12-10 | Local MongoDB maps to host port 27018 because 27017 is used by another local container (`mcp-mongodb`). |
| 2026-12-10 | Cloudinary env vars are optional (only `/api/upload` needs them), so seeds and auth run without them. |
| 2026-12-10 | Prices and amounts are stored in minor units; `provider: "manual"` marks admin-granted subscriptions. |
| 2026-12-10 | Google login moved from Phase 6 to Phase 1 (Auth v2). |
| 2026-12-10 | Base currency is USD (`regions: ["default"]`). Countries without their own price row see USD. |
| 2026-12-10 | Provider routing by charge currency: INR goes to Razorpay; USD, AED, EUR, GBP go to Stripe. |
| 2026-12-10 | Price rows: USD (default), INR (IN), AED (AE). Prices are set manually in admin, never auto-converted. |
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
- [x] `scripts/seed-plans.ts` (Free `maxLinks: 2`, Pro, Business; never overwrites admin edits)
- [x] `scripts/sync-indexes.ts`

Notes:
- Money is stored in minor units (cents / paise).
- Existing dev users have no `role`/`plan` in the DB; Mongoose fills defaults on load, but `.lean()` queries and DB filters will not see them until they are saved once.
- The old user routes still accept arbitrary `$set` bodies (`role`, `plan` can be written) until 0C.

### 0C - Role-based backend and security fixes
- [ ] `lib/auth/guards.ts`: `requireAuth`, `requireRole`, blocked-status check
- [ ] JWT payload carries `userId` and `role`
- [ ] Reserved usernames list + zod schemas for signup/login (`lib/validators/auth.ts`)
- [ ] `POST /api/auth/signup` - zod, reserved names, uses `ok/fail/handleError`
- [ ] `POST /api/auth/login` - zod, blocks suspended/banned, updates `lastLoginAt`
- [ ] `GET /api/users` - removed (moved to `/api/admin/users`)
- [ ] `GET/PUT/DELETE /api/users/[id]` - self only, whitelisted fields (no `role`, `plan`, `isPremium`, `password`)
- [ ] `POST /api/upload` - auth required, image types only, 5 MB limit
- [ ] `GET /api/user/[username]` - respect `isPublic`, suspended users, sort by `order`
- [ ] `/api/links` and `/api/links/[id]` - move to shared helpers, keep ownership checks
- [ ] Stop returning raw `error.message` from every route

### 0D - Frontend auth and role refactor
- [ ] `GET /api/auth/me`
- [ ] `POST /api/auth/logout`
- [ ] httpOnly cookie session (server sets/clears cookie)
- [ ] `lib/auth/guards` reads cookie; Bearer header kept only if needed
- [ ] `useAuthStore`: add `role`, `plan`, `status`; stop persisting tokens in localStorage
- [ ] `axios/config.ts`: `withCredentials`, remove token header, 401 handling
- [ ] Replace `ProtectedRoute` / `AuthRedirect` with role-aware guards
- [ ] `middleware.ts` (`proxy.ts` in Next 16): protect `/dashboard/*` and `/admin/*`
- [ ] Empty `/admin` layout shell, admin-only
- [ ] Update login, signup and dashboard layout to the new flow
- [ ] Update `services/authServices.ts` and `urls/index.ts`

**Phase 0 exit criteria**
- [ ] No route lets a user act on another user's data
- [ ] App refuses to boot with missing secrets (done in 0A, re-verify with real `.env.local`)
- [ ] Admin user can be seeded and reach `/admin`
- [ ] `npm run typecheck` and `npm run lint` clean

---

## Phase 1 - Auth v2
- [ ] Refresh token rotation (`RefreshToken` in use), access token short-lived
- [ ] `POST /api/auth/refresh`
- [ ] `POST /api/auth/verify-email`, `POST /api/auth/resend-verification`
- [ ] `POST /api/auth/forgot-password`, `POST /api/auth/reset-password`, `POST /api/auth/change-password`
- [ ] `GET /api/auth/sessions`, `DELETE /api/auth/sessions/[id]`
- [ ] `GET/PUT/DELETE /api/me`
- [ ] `GET /api/me/username-available`
- [ ] MongoDB-backed rate limiter (`lib/rate-limit.ts`) on login/signup/forgot-password
- [ ] Email sending (Mailpit locally) + templates (verify, reset)
- [ ] Pages: verify-email, forgot-password, reset-password; update login/signup
- [ ] Optional Google login (`GET /api/auth/google`, `/api/auth/google/callback`, `User.googleId`, password optional for Google-only accounts)

## Phase 2 - Core creator product
- [ ] `PUT /api/links/reorder`, `PATCH /api/links/[id]/toggle`, `POST /api/links/[id]/duplicate`
- [ ] URL validation (http/https only), link types, thumbnails, scheduling fields
- [ ] `PUT /api/me/theme`, `PUT /api/me/settings`
- [ ] Upload hardening (replace and delete old asset)
- [ ] Public profile: SEO/OG tags, QR code, share, schedule filter
- [ ] `GET /r/[linkId]` click redirect
- [ ] Drag-and-drop links UI

## Phase 3 - Plans, limits, price data
- [ ] `lib/entitlements.ts` (`canCreateLink`, `canUseFeature`, `getLimits`)
- [ ] `requirePlan` guard
- [ ] Enforce `maxLinks` and other limits in link/theme/domain code paths
- [ ] Downgrade handling, trial logic, trial-expiry cron
- [ ] `GET /api/billing/plans`, `GET /api/public/plans` (country-based currency)
- [ ] Price rows: USD (default), INR (IN), AED (AE); other countries fall back to USD
- [ ] Pricing page from API; dashboard usage meter ("2 of 2 links")
- [ ] `POST /api/admin/users/[id]/grant-plan`

## Phase 4 - Admin panel
- [ ] `/admin` layout, KPI dashboard (`GET /api/admin/stats`, `/stats/timeseries`)
- [ ] Users: list, detail, edit, soft-delete, suspend/unsuspend/ban, role, reset-password, impersonate, export, limit overrides
- [ ] Plans editor (`/api/admin/plans`) incl. limits and per-currency prices; region table
- [ ] Links moderation (`/api/admin/links`), reports (`/api/admin/reports`)
- [ ] Platform settings (`/api/admin/settings`), admin management (`/api/admin/admins`)
- [ ] Audit log writer + viewer (`/api/admin/audit-logs`)

## Phase 5 - Analytics
- [ ] `POST /api/track/view`, click tracking, bot filter, hashed visitors
- [ ] Daily aggregation cron (`/api/cron/analytics`)
- [ ] `/api/analytics/*` (overview, timeseries, links, referrers, countries, devices, export)
- [ ] Dashboard analytics page with charts; retention by plan

## Phase 6 - Themes, SEO, domains
- [ ] `/api/themes`, `/api/themes/apply`, `/api/public/themes`, `/api/admin/themes`
- [ ] Custom colors/fonts/backgrounds with live preview
- [ ] Custom domains: `/api/domains*`, DNS verification, host-to-username middleware rewrite

## Phase 7 - Support, notifications, legal
- [ ] `/api/contact`, `/api/report`, `/api/support/tickets*`, `/api/admin/tickets*`
- [ ] `/api/admin/announcements`, `/api/public/announcements`
- [ ] Email templates (welcome, trial ending)
- [ ] Pages: Privacy, Terms, Cookies, About, FAQ, Help, Contact; fix footer links

## Phase 8 - Business tier
- [ ] Teams and invitations
- [ ] `/api/api-keys`, `/api/v1/*`
- [ ] White label, API docs page

## Phase 9 - Hardening
- [ ] Vitest route tests, Playwright E2E
- [ ] Sentry, structured logging, `GET /api/health`
- [ ] Security headers/CSP, CSRF checks, rate-limit audit
- [ ] GDPR export/delete (`GET /api/me/export`)
- [ ] Indexes review, public page caching, backups, `npm audit`, staging env

## Phase 10 - Payments
- [~] Provider routing decided (INR -> Razorpay, other currencies -> Stripe); tax decision open
- [ ] `PaymentProvider` abstraction (Razorpay, Stripe)
- [ ] `/api/billing/*` (checkout, verify, portal, change-plan, cancel, resume, coupon, invoices, start-trial)
- [ ] `/api/webhooks/razorpay`, `/api/webhooks/stripe`, `/api/cron/subscriptions`
- [ ] Admin: subscriptions, payments, refunds, coupons, webhook inspector
- [ ] Billing page; replace "coming soon" upgrade buttons

## Phase 11 - Go-live
- [ ] Live keys and webhooks, production env, own domain and cookie domain
- [ ] Email domain (SPF/DKIM/DMARC), monitoring, backup test
- [ ] Smoke test with a real small payment and refund

---

## API status (existing handlers)

| Route | Phase that fixes it | Status |
|---|---|---|
| POST `/api/auth/signup` | 0C, 1 | Existing, not yet hardened |
| POST `/api/auth/login` | 0C, 1 | Existing, not yet hardened |
| GET `/api/user/[username]` | 0C, 2 | Existing, not yet hardened |
| GET/POST `/api/links` | 0C, 3 | Existing |
| GET/PUT/DELETE `/api/links/[id]` | 0C | Existing |
| POST `/api/upload` | 0C | Existing, **no auth** |
| GET `/api/users` | 0C | Existing, **to be removed** |
| GET/PUT/DELETE `/api/users/[id]` | 0C | Existing, **any user can edit/delete any user** |

Total handlers: 13 existing, about 110 new planned. New handlers are marked per phase above.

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
