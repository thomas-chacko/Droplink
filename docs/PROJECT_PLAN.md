# Droplink - Product Completion Plan

Link-in-bio SaaS (Linktree-style) with a public profile page, user dashboard, admin panel, and one-time Lifetime Pro payments (Razorpay / Stripe).
Live reference: https://droplink-web.vercel.app/

> **Updated 2026-12-13:**
> - **2-Plan Model (No Monthly Subscriptions):** **Free** ($0 forever, admin-configurable `maxLinks`, default 2) + **Pro Lifetime** (one-time payment: `₹49` in India `IN`, `$1.99` USD globally by default, admin-editable) + one-time Free Trial (`trialDays` admin-configurable).
> - **Business Tier & Custom Domains Cancelled/Removed:** Business tier (Teams, API keys, White label) and Custom Domains were removed to keep the product fast, simple, and focused on `/[username]`.
> - **Added Features:** Custom background images (`bgStyle: 'image'`) with overlay & blur sliders, Country/Browser/OS analytics + `/dashboard/activity` infinite scroll, PWA installable app, Mobile & iPad Mini UX (`lg:` drawer), and sitewide SEO + JSON-LD.
> - **Remaining Phases (8–11):** See [PHASE_TRACKER.md](PHASE_TRACKER.md) for the live checklist (Phase 8: Google OAuth UI & extras; Phase 9: Hardening; Phase 10: One-time Razorpay/Stripe Payments; Phase 11: Go-live).

---

## 1. Current State (audited from the repo)

### 1.1 Stack
Next.js 16 (App Router) - React 19 - TypeScript - Tailwind 4 - Zustand - Axios - MongoDB/Mongoose - JWT + bcryptjs - Cloudinary - Vercel Analytics.

### 1.2 What the live site shows
- Landing: Hero, Features, How it works (3 steps), Testimonials, Pricing, Footer.
- Pricing promised on the site (14-day free trial, no card):
  | Plan | Price | Promised features |
  |---|---|---|
  | Free | $0 | Unlimited links, custom username, mobile optimized, email support |
  | Pro | $9/mo | Remove branding, custom domains, priority support, link scheduling, SEO optimization |
  | Business | $29/mo | Team collaboration, multiple users, API access, white label, dedicated manager, custom integrations |
- Footer links with no pages yet: Templates, Integrations, About, Blog, Careers, Contact, Help Center, FAQs, Privacy, Terms, Cookies, Status.

### 1.3 Existing pages
`/`, `/login`, `/signup`, `/[username]` (public profile), `/dashboard`, `/dashboard/links`, `/dashboard/profile`, `/dashboard/theme`, `/dashboard/settings`, `not-found`, `robots`, `sitemap`, `manifest`.

### 1.4 Existing APIs (13 handlers)

| # | Method | Route | Auth | Status | Notes |
|---|---|---|---|---|---|
| 1 | POST | `/api/auth/signup` | public | Done | |
| 2 | POST | `/api/auth/login` | public | Done | Returns JWT in body (stored in localStorage) |
| 3 | GET | `/api/user/[username]` | public | Done | Public profile + active links |
| 4 | GET | `/api/links` | user | Done | Own links |
| 5 | POST | `/api/links` | user | Done | |
| 6 | GET | `/api/links/[id]` | user | Done | |
| 7 | PUT | `/api/links/[id]` | user | Done | |
| 8 | DELETE | `/api/links/[id]` | user | Done | |
| 9 | POST | `/api/upload` | **none** | Needs fix | Anyone can upload to Cloudinary |
| 10 | GET | `/api/users` | any logged-in user | **Security bug** | Any user can list all users |
| 11 | GET | `/api/users/[id]` | any logged-in user | **Security bug** | Any user can read any user |
| 12 | PUT | `/api/users/[id]` | any logged-in user | **Critical** | Any user can edit any user, including `isPremium` and `password` (mass assignment) |
| 13 | DELETE | `/api/users/[id]` | any logged-in user | **Critical** | Any user can delete any user |

### 1.5 Existing models
- `User`: username, name, email, password, avatar, coverImage, bio, isPremium, location, theme, socialLinks, settings.
- `Link`: userId, title, url, description, icon, order, isActive.

### 1.6 Problems to fix before building new features
1. **Authorization**: no roles, no ownership checks on `/api/users/*`. Move admin operations to `/api/admin/*` and restrict `/api/users/*` to "self only".
2. **Mass assignment**: PUT user accepts arbitrary body (`isPremium`, `password`, `role`). Use a whitelist (zod).
3. **JWT**: fallback secret `"secret_key"` in `lib/jwt.ts`; token in localStorage; no expiry/refresh strategy. Move to httpOnly cookie + required secret.
4. **No input validation library**: add `zod`.
5. **No rate limiting** on login/signup/upload/public endpoints.
6. **Upload** has no auth, file type or size limit.
7. **Public profile route** doesn't respect `settings.isPublic`, link ordering (`order`), scheduling, or blocked/suspended users; sorts by `createdAt` instead of `order`.
8. **`User.settings` type mismatch**: `types/user.ts` says `boolean`, model says object.
9. **README env** lists `NEXTAUTH_*` but NextAuth is not used. Remove.
10. Error responses leak `error.message` to clients.
11. No `.env.example`, no tests, no seed script.
12. Footer / pricing buttons point to nothing real (Contact Sales, Start Free Trial).

---

## 2. Target Product

### 2.1 Roles
- `user` - regular creator.
- `admin` - manages the whole platform.
- `superadmin` - admin plus managing other admins, plan config and system settings.
- (Business plan later) team members: `owner`, `editor`, `viewer` per workspace.

### 2.2 Feature map
| Area | Features |
|---|---|
| Auth | Signup, login, logout, refresh, email verification, forgot/reset password, change password, change email, delete account, optional Google OAuth |
| Profile | Avatar, cover, bio, location, social links, SEO title/description/OG image, public/private toggle |
| Links | CRUD, reorder (drag and drop), enable/disable, icons, scheduling (start/end), thumbnails, link types (link, header, social, email, phone), click tracking |
| Themes | Preset themes + custom colors, fonts, button styles, background image/gradient, premium-locked themes |
| Analytics | Profile views, link clicks, unique visitors, referrers, country, device, browser, date range charts, CSV export (Pro+) |
| Public page | Fast SSR/ISR page, SEO + OG tags, QR code, share button, "Powered by Droplink" badge for Free, custom domain for Pro+ |
| Billing | Plans, 14-day trial, checkout (Razorpay/Stripe), webhooks, upgrade/downgrade/cancel, invoices, coupons, plan limits enforcement |
| Admin | Dashboard KPIs, users, subscriptions, payments, plans, coupons, links moderation, reports, themes/templates, audit logs, settings, announcements |
| Support | Contact form, support tickets, FAQ/help center, report abuse |
| Compliance | Privacy, Terms, Cookie pages, GDPR data export/delete |
| Ops | Rate limiting, logging, error tracking (Sentry), health check, backups, cron jobs |

### 2.3 Plan limits (enforced server-side)
| Feature | Free | Pro | Business |
|---|---|---|---|
| Links (`maxLinks`) | set by admin (e.g. 2) | set by admin (e.g. unlimited) | set by admin (e.g. unlimited) |
| Remove branding | no | yes | yes |
| Custom domain | no | 1 | 5 |
| Scheduling | no | yes | yes |
| Analytics history | 7 days | 90 days | 365 days |
| Premium themes | no | yes | yes |
| Team seats | 1 | 1 | 5+ |
| API keys | no | no | yes |
| Support | email | priority | dedicated |

Keep limits in a single `plans` collection (editable by admin) rather than hard-coded.

### 2.4 Admin-controlled limits
Every number above lives in `Plan.limits` and is edited from `/admin/plans`; nothing is hard-coded in the app.
```
Plan.limits = {
  maxLinks: 2,            // -1 = unlimited
  maxCustomDomains: 0,
  maxTeamSeats: 1,
  analyticsRetentionDays: 7,
  canSchedule: false,
  canRemoveBranding: false,
  premiumThemes: false,
  apiAccess: false
}
```
- `POST /api/links` calls `entitlements.canCreateLink(user)`: counts the user's non-archived links and compares with the limit of their current plan; returns `403 { code: "PLAN_LIMIT_LINKS" }` when exceeded.
- Admin can also override per user (`User.limitOverrides`, e.g. give one user 10 links) from the user detail page.
- Downgrade behavior (admin-configurable): existing links above the new limit stay but extra ones are auto-deactivated (oldest `order` kept first); nothing is deleted.
- The dashboard and the pricing page read limits from the API, so changing a value in admin updates the UI immediately.

### 2.5 Worldwide pricing
One plan, many prices. Prices are data, managed from admin, not code.
```
Plan.prices = [   // amounts in minor units (cents / paise)
  { currency: "USD", monthly: 900, yearly: 9000, regions: ["default"] },
  { currency: "INR", monthly: 39900, yearly: 399000, regions: ["IN"] },
  { currency: "EUR", monthly: 900, yearly: 9000, regions: ["EU"] },
  { currency: "GBP", monthly: 800, yearly: 8000, regions: ["GB"] },
  { currency: "AED", monthly: 400, yearly: 4000, regions: ["AE"] }
]
Plan.providerPriceIds = { stripe: { USD: "price_...", EUR: "price_..." }, razorpay: { INR: "plan_..." } }
```
- Country detection: Vercel header `x-vercel-ip-country` (fallback `cf-ipcountry`), with a currency switcher on the pricing page. Checkout locks the currency at purchase time.
- Admin manages a region table: country -> currency -> price tier. You can add purchasing-power tiers (cheaper in low-income countries) without redeploying.
- Base currency: USD. Countries without their own price row see USD.
- Provider routing (decided): the charge currency picks the provider. INR goes to Razorpay; USD, AED, EUR, and GBP go to Stripe. An Indian visitor who picks USD pays through Stripe.
- Tax: global sales need VAT/GST/sales tax. Options: Stripe Tax, or use a Merchant of Record (Paddle / Lemon Squeezy) that handles tax for you. Decide before the payment phase.
- Until payments exist, admin can grant any plan to any user manually, so the whole entitlement system can be built and tested first.

### 2.6 Public profile URL
Yes: `https://<base-url>/<username>` (e.g. `https://droplink-web.vercel.app/thomas`), served by `app/[username]/page.tsx`. Reserved usernames (`admin`, `api`, `dashboard`, `login`, `signup`, `pricing`, `r`, etc.) must be blocked at signup. Pro/Business users can later also serve the same page on their own domain.

---

## 3. Tech Decisions

| Concern | Choice | Why |
|---|---|---|
| Framework | Keep Next.js App Router API routes | Already in place, single deploy on Vercel |
| DB | MongoDB Atlas (prod), local Docker Mongo (dev) | Existing |
| Validation | `zod` | Request and env validation |
| Auth | JWT access token (15 min) + refresh token (7-30 d) in httpOnly, Secure, SameSite cookies; `jose` or `jsonwebtoken` | Removes localStorage XSS risk |
| Authorization | `requireAuth()`, `requireRole('admin')`, `requirePlan('pro')` helpers in `lib/middleware` | Single source of truth |
| Email | Nodemailer over SMTP: Mailpit locally, Brevo free SMTP in production | Free. Verification codes, reset emails, receipts. Resend is not used. |
| Rate limit | MongoDB-backed counters (`RateLimit` collection with TTL index) | No extra service; works on Vercel serverless |
| Payments | Provider abstraction: `lib/payments/{razorpay,stripe}.ts` behind one `PaymentProvider` interface | You can ship Razorpay (India) first and add Stripe (global) later without touching business logic |
| Cron | Vercel Cron -> `/api/cron/*` | Expire trials/subscriptions, aggregate analytics, cleanup |
| Analytics storage | `ClickEvent` and `ViewEvent` raw collection with TTL + daily aggregate collection | Cheap and queryable |
| Charts (UI) | `recharts` | Admin + user dashboards |
| Forms/UI | `react-hook-form` + `zod` resolver; optionally `sonner` (already have custom toast) | |
| Drag & drop | `@dnd-kit/core` | Link reorder |
| Data tables (admin) | `@tanstack/react-table` | Users, payments |
| Error tracking | Sentry | |
| Tests | Vitest + Supertest-style route tests, Playwright for E2E | |

New packages:
```bash
npm i zod jose nanoid slugify nodemailer \
      razorpay stripe recharts @dnd-kit/core @dnd-kit/sortable \
      @tanstack/react-table react-hook-form @hookform/resolvers \
      ua-parser-js qrcode date-fns cookie
npm i -D vitest @vitest/coverage-v8 playwright tsx @types/qrcode @types/nodemailer
```

---

## 4. Local Environment Setup

### 4.1 Prerequisites
- Node.js 20+ (22 LTS recommended), npm
- Docker (for local MongoDB and Mailpit) or a free MongoDB Atlas cluster
- Git
- Stripe CLI (for webhook forwarding) - https://stripe.com/docs/stripe-cli
- ngrok or Cloudflare Tunnel (for Razorpay webhooks to localhost)
- Accounts: Cloudinary, Brevo (free SMTP key, production email), Razorpay (test mode), Stripe (test mode), Google Cloud (only if adding Google login), Sentry (optional)

### 4.2 Local services via Docker
Create `docker-compose.yml`:
```yaml
services:
  mongo:
    image: mongo:7
    ports: ["27018:27017"]
    volumes: ["mongo_data:/data/db"]
  mailpit:            # catches all outgoing emails locally at http://localhost:8025
    image: axllent/mailpit
    ports: ["8025:8025", "1025:1025"]
volumes:
  mongo_data:
```
```bash
docker compose up -d
```

### 4.3 `.env.local` (create and never commit; also create `.env.example` with empty values)
```env
# ---------- App ----------
NODE_ENV=development
NEXT_PUBLIC_APP_URL=http://localhost:3333
NEXT_PUBLIC_API_URL=http://localhost:3333   # origin only; endpoints already start with /api
APP_NAME=Droplink

# ---------- Database ----------
MONGODB_URI=mongodb://localhost:27018/droplink

# ---------- Auth ----------
# generate: openssl rand -base64 48
JWT_SECRET=                # Phase 0: single token
JWT_EXPIRES_IN=7d
# Phase 1 splits into JWT_ACCESS_SECRET / JWT_REFRESH_SECRET with refresh rotation
COOKIE_DOMAIN=localhost
EMAIL_VERIFY_SECRET=       # HMAC key for 6-digit verification codes
PASSWORD_RESET_SECRET=

# ---------- Seed admin (used by `npm run seed:admin`) ----------
SEED_ADMIN_EMAIL=admin@droplink.local
SEED_ADMIN_PASSWORD=ChangeMe123!
SEED_ADMIN_USERNAME=admin

# ---------- Cloudinary ----------
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=

# ---------- Email ----------
# Local: Mailpit (no login). Production: Brevo SMTP (smtp-relay.brevo.com, port 587)
EMAIL_PROVIDER=smtp
EMAIL_FROM="Droplink <verified-sender@example.com>"   # must be a sender verified in Brevo
SMTP_HOST=localhost
SMTP_PORT=1025
SMTP_USER=                        # Brevo SMTP login (production only)
SMTP_PASS=                        # Brevo SMTP key (production only)

# ---------- Payments ----------
PAYMENT_PROVIDER=razorpay          # razorpay | stripe
# Razorpay (Dashboard -> Settings -> API Keys, Test mode)
RAZORPAY_KEY_ID=
RAZORPAY_KEY_SECRET=
RAZORPAY_WEBHOOK_SECRET=
NEXT_PUBLIC_RAZORPAY_KEY_ID=
RAZORPAY_PLAN_PRO_MONTHLY=
RAZORPAY_PLAN_PRO_YEARLY=
RAZORPAY_PLAN_BUSINESS_MONTHLY=
RAZORPAY_PLAN_BUSINESS_YEARLY=
# Stripe (Dashboard -> Developers, Test mode)
STRIPE_SECRET_KEY=
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=
STRIPE_WEBHOOK_SECRET=
STRIPE_PRICE_PRO_MONTHLY=
STRIPE_PRICE_PRO_YEARLY=
STRIPE_PRICE_BUSINESS_MONTHLY=
STRIPE_PRICE_BUSINESS_YEARLY=

# ---------- OAuth (optional) ----------
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=

# ---------- Cron ----------
CRON_SECRET=

# ---------- Monitoring (optional) ----------
SENTRY_DSN=
```
Remove `NEXTAUTH_SECRET` and `NEXTAUTH_URL` from README (unused).

Add a `lib/env.ts` that parses `process.env` with zod and throws at boot if required variables are missing (no `"secret_key"` fallbacks).

### 4.4 Webhook testing locally
```bash
# Stripe
stripe login
stripe listen --forward-to localhost:3333/api/webhooks/stripe   # prints STRIPE_WEBHOOK_SECRET

# Razorpay
ngrok http 3333     # set https://<id>.ngrok.app/api/webhooks/razorpay in Razorpay Dashboard -> Webhooks
```

### 4.5 Scripts to add to `package.json`
```json
"seed:admin": "tsx scripts/seed-admin.ts",
"seed:plans": "tsx scripts/seed-plans.ts",
"seed:demo": "tsx scripts/seed-demo.ts",
"test": "vitest",
"typecheck": "tsc --noEmit"
```

### 4.6 Vercel (production) env
Same variables, with live keys, `NEXT_PUBLIC_APP_URL=https://droplink-web.vercel.app` (later your own domain), `COOKIE_DOMAIN` set accordingly, and `vercel.json` crons.

---

## 5. Data Models

Add `role`, `status`, `emailVerified` and billing fields to `User`; add the new collections below.

### User (extend)
```
role: 'user' | 'admin' | 'superadmin'   (default 'user')
status: 'active' | 'suspended' | 'banned' | 'pending'
emailVerified: boolean, emailVerifiedAt
plan: 'free' | 'pro' | 'business'       (denormalized from Subscription for fast checks)
planExpiresAt, trialEndsAt
lastLoginAt, loginCount
settings: { isPublic, hideBranding, seoTitle, seoDescription, ogImage, customDomain, customDomainVerified }
deletedAt (soft delete)
```
`isPremium` is no longer stored; it is a virtual (`plan !== "free"`).

### Link (extend)
```
type: 'link' | 'header' | 'social' | 'email' | 'phone'
thumbnail, clickCount (denormalized)
scheduledStart, scheduledEnd
isArchived, isFlagged
```

### New collections
| Collection | Key fields |
|---|---|
| `Plan` | key, name, priceMonthly, priceYearly, currency, features[], limits{}, providerPlanIds{razorpay,stripe}, isActive, sortOrder |
| `Subscription` | userId, planKey, provider, providerCustomerId, providerSubscriptionId, status (`trialing\|active\|past_due\|canceled\|expired`), interval, currentPeriodStart/End, cancelAtPeriodEnd, trialEnd |
| `Payment` | userId, subscriptionId, provider, providerPaymentId, providerOrderId, amount, currency, status, method, invoiceId, refundedAmount, raw |
| `Invoice` | userId, number, items, amount, tax, status, pdfUrl, paidAt |
| `Coupon` | code, type (`percent\|fixed`), value, maxRedemptions, redeemedCount, validFrom/To, applicablePlans, providerCouponIds |
| `WebhookEvent` | provider, eventId (unique), type, payload, processedAt, error (idempotency) |
| `ViewEvent` | userId, visitorHash, referrer, country, device, browser, os, createdAt (TTL 90-400 d) |
| `ClickEvent` | linkId, userId, visitorHash, referrer, country, device, createdAt (TTL) |
| `AnalyticsDaily` | userId, date, views, uniqueVisitors, clicks, byLink{}, byCountry{}, byReferrer{} |
| `RefreshToken` | userId, tokenHash, userAgent, ip, expiresAt, revokedAt |
| `VerificationToken` | userId, type (`email\|reset`), tokenHash, attempts, expiresAt, usedAt |
| `Theme` (templates) | name, slug, previewImage, config{}, isPremium, isActive |
| `Report` | linkId/userId, reporterIp, reason, status, resolvedBy |
| `SupportTicket` | userId?, email, subject, message, status, priority, replies[] |
| `AuditLog` | actorId, action, targetType, targetId, before, after, ip, userAgent |
| `Announcement` | title, body, audience, isActive, startsAt, endsAt |
| `Domain` | userId, hostname, status, verificationToken, verifiedAt |
| `ApiKey` | userId, name, keyHash, prefix, lastUsedAt, revokedAt (Business) |
| `Setting` | key, value (maintenance mode, signup enabled, reserved usernames, etc.) |
| `RateLimit` | key (`action:ip` or `action:email`), count, expiresAt (TTL index) |
| `Team` / `TeamMember` | (Business) ownerId, members[{userId, role}] |

Indexes: unique `username`, `email`, `eventId`, `Subscription.providerSubscriptionId`; compound `ClickEvent(linkId, createdAt)`, `ViewEvent(userId, createdAt)`, `AnalyticsDaily(userId, date)`.

---

## 6. API Inventory

Conventions: all responses `{ success, message, data?, meta? }`; paginated lists accept `page`, `limit`, `sort`, `q`; validation errors return 422 with field errors; never return raw `error.message` in production.

### 6.1 Existing - keep or fix
| Route | Action |
|---|---|
| POST `/api/auth/signup` | Add zod, reserved-username check, set cookies, send a 6-digit verification code by email, start trial |
| POST `/api/auth/login` | Cookie tokens, rate limit, block suspended/banned, update lastLoginAt |
| GET `/api/user/[username]` | Respect `isPublic`, suspended, schedule, `order`; add SEO fields; cache (ISR/`revalidate`) |
| `/api/links` + `/api/links/[id]` | Add plan-limit check, scheduling, URL validation (http/https only), ownership already OK |
| POST `/api/upload` | Require auth; allow images only (jpeg/png/webp/gif), max 5 MB; per-user folder; delete old asset on replace |
| GET `/api/users` | **Remove** (replaced by `/api/admin/users`) |
| GET/PUT/DELETE `/api/users/[id]` | **Replace** with `/api/me` (self only); admin versions go under `/api/admin/users/[id]` |

### 6.2 New - Auth & account
| Method | Route | Purpose |
|---|---|---|
| POST | `/api/auth/logout` | Clear cookies, revoke refresh token |
| POST | `/api/auth/refresh` | Rotate refresh token |
| GET | `/api/auth/me` | Current user + plan + entitlements |
| POST | `/api/auth/verify-email` | Body `{ code }` for the signed-in user; checks the 6-digit code |
| POST | `/api/auth/resend-verification` | Sends a new code; rate limited (see 6.3) |
| POST | `/api/auth/forgot-password` | Email reset link |
| POST | `/api/auth/reset-password` | |
| POST | `/api/auth/change-password` | |
| GET | `/api/auth/google` and `/api/auth/google/callback` | Optional OAuth |
| GET | `/api/auth/sessions` / DELETE `/api/auth/sessions/[id]` | Active devices |
| GET/PUT/DELETE | `/api/me` | Own profile, update (whitelisted), delete account |
| PUT | `/api/me/theme` | Save theme |
| PUT | `/api/me/settings` | Public toggle, SEO, branding |
| GET | `/api/me/username-available?u=` | Live username check |

### 6.3 Email verification flow (email and password)
1. Signup creates the user with `emailVerified: false`, sets the session cookie, and emails a 6-digit code.
2. The code is stored as an HMAC hash (`EMAIL_VERIFY_SECRET`) in `VerificationToken` (type `email`) and expires after 10 minutes.
3. `POST /api/auth/verify-email` with `{ code }` sets `emailVerified` and `emailVerifiedAt`. The code is single-use.
4. After 5 wrong codes, the code is invalidated and the user must request a new one.
5. `POST /api/auth/resend-verification` sends a new code and invalidates the old one. Limit: 1 per minute and 5 per day per user.
6. Login is allowed before verification (Option A). Until verified, the public page `/[username]` stays hidden and `settings.isPublic` cannot be turned on.
7. Delivery: Mailpit locally (codes visible at http://localhost:8025); Brevo SMTP in production.
| GET | `/api/me/export` | GDPR data export |

### 6.3 New - Links
| Method | Route | Purpose |
|---|---|---|
| PUT | `/api/links/reorder` | Bulk reorder `[{id, order}]` |
| PATCH | `/api/links/[id]/toggle` | Enable/disable |
| POST | `/api/links/[id]/duplicate` | |
| GET | `/api/links/[id]/stats` | Per-link analytics |

### 6.4 New - Public tracking
| Method | Route | Purpose |
|---|---|---|
| POST | `/api/track/view` | Record profile view (bot filter, rate limited, hashed visitor) |
| POST | `/api/track/click` or GET `/r/[linkId]` | Record click then redirect |
| POST | `/api/report` | Report abusive profile/link |
| POST | `/api/contact` | Contact form |
| GET | `/api/public/plans` | Pricing page data from DB |
| GET | `/api/public/themes` | Template gallery |
| GET | `/api/health` | Health check |
| GET | `/api/public/announcements` | Active banners |

### 6.5 New - Analytics (user)
| Method | Route | Purpose |
|---|---|---|
| GET | `/api/analytics/overview?range=7d\|30d\|90d` | Views, clicks, CTR, uniques |
| GET | `/api/analytics/timeseries` | Chart data |
| GET | `/api/analytics/links` | Top links |
| GET | `/api/analytics/referrers` / `/countries` / `/devices` | Breakdowns |
| GET | `/api/analytics/export` | CSV (Pro+) |

### 6.6 New - Themes
| Method | Route | Purpose |
|---|---|---|
| GET | `/api/themes` | Gallery (locks premium for Free) |
| POST | `/api/themes/apply` | Apply template |

### 6.7 New - Billing & subscriptions
| Method | Route | Purpose |
|---|---|---|
| GET | `/api/billing/plans` | Plans with prices |
| GET | `/api/billing/subscription` | Current subscription |
| POST | `/api/billing/checkout` | Create Razorpay order/subscription or Stripe Checkout session |
| POST | `/api/billing/verify` | Razorpay signature verification after checkout |
| POST | `/api/billing/portal` | Stripe customer portal (Razorpay: in-app manage page) |
| POST | `/api/billing/change-plan` | Upgrade/downgrade (proration) |
| POST | `/api/billing/cancel` | Cancel at period end |
| POST | `/api/billing/resume` | Undo cancel |
| POST | `/api/billing/coupon/validate` | Apply coupon |
| GET | `/api/billing/invoices` / `/api/billing/invoices/[id]` | History, PDF |
| POST | `/api/billing/start-trial` | 14-day trial, once per user |
| POST | `/api/webhooks/razorpay` | Signature check, idempotent via `WebhookEvent` |
| POST | `/api/webhooks/stripe` | Signature check, idempotent |
| GET | `/api/cron/subscriptions` | Expire trials/past_due, send reminders (secured with `CRON_SECRET`) |
| GET | `/api/cron/analytics` | Aggregate daily and clean up |

Webhook events to handle:
- Stripe: `checkout.session.completed`, `customer.subscription.created|updated|deleted`, `invoice.paid`, `invoice.payment_failed`, `charge.refunded`.
- Razorpay: `subscription.activated|charged|halted|cancelled|completed|pending`, `payment.captured|failed`, `refund.processed`.

### 6.8 New - Domains & API keys (Pro / Business)
| Method | Route | Purpose |
|---|---|---|
| GET/POST/DELETE | `/api/domains`, `/api/domains/[id]` | Add domain, return DNS records |
| POST | `/api/domains/[id]/verify` | DNS check, then attach to Vercel via Vercel API |
| GET/POST/DELETE | `/api/api-keys` | Business |
| * | `/api/v1/...` | Public API authenticated by API key |

### 6.9 New - Support
| Method | Route | Purpose |
|---|---|---|
| GET/POST | `/api/support/tickets` | User tickets |
| GET/POST | `/api/support/tickets/[id]` | Thread/reply |

### 6.10 New - Admin (all require `role in [admin, superadmin]`, all mutations write `AuditLog`)
| Method | Route | Purpose |
|---|---|---|
| GET | `/api/admin/stats` | KPIs: total users, new users, DAU/MAU, MRR, ARR, churn, active subs, revenue, top profiles |
| GET | `/api/admin/stats/timeseries` | Signups and revenue charts |
| GET | `/api/admin/users` | List, search, filter (plan, status, role), paginate |
| GET/PUT/DELETE | `/api/admin/users/[id]` | View, edit, soft-delete |
| POST | `/api/admin/users/[id]/suspend` / `unsuspend` / `ban` | Moderation |
| POST | `/api/admin/users/[id]/impersonate` | Superadmin only, audited, time-limited |
| POST | `/api/admin/users/[id]/reset-password` | Trigger email |
| POST | `/api/admin/users/[id]/grant-plan` | Manual plan grant/extend |
| POST | `/api/admin/users/[id]/role` | Superadmin only |
| GET | `/api/admin/users/export` | CSV |
| GET | `/api/admin/links` | All links, flagged filter |
| PUT/DELETE | `/api/admin/links/[id]` | Disable or remove abusive links |
| GET/POST/PUT/DELETE | `/api/admin/plans`, `/api/admin/plans/[id]` | Manage plans and limits |
| GET | `/api/admin/subscriptions`, `/api/admin/subscriptions/[id]` | List and details |
| POST | `/api/admin/subscriptions/[id]/cancel` / `extend` | |
| GET | `/api/admin/payments`, `/api/admin/payments/[id]` | Transactions |
| POST | `/api/admin/payments/[id]/refund` | Provider refund |
| GET/POST/PUT/DELETE | `/api/admin/coupons` | Coupon management |
| GET/PUT | `/api/admin/reports`, `/api/admin/reports/[id]` | Abuse reports |
| GET/PUT | `/api/admin/tickets`, `/api/admin/tickets/[id]` | Support inbox |
| GET/POST/PUT/DELETE | `/api/admin/themes` | Template library |
| GET/POST/PUT/DELETE | `/api/admin/announcements` | Banners |
| GET | `/api/admin/audit-logs` | Filterable |
| GET | `/api/admin/webhooks` / POST `/api/admin/webhooks/[id]/retry` | Webhook event inspector |
| GET/PUT | `/api/admin/settings` | Maintenance mode, signups on/off, reserved usernames, default trial days |
| GET/POST/PUT/DELETE | `/api/admin/admins` | Superadmin: manage admins |

### 6.11 Count summary
- Existing: 13 handlers (3 need a security rewrite, 1 needs hardening).
- New: roughly 110 handlers across auth/account (18), links (4), tracking/public (8), analytics (6), themes (2), billing/webhooks/cron (16), domains/API keys (6), support (4), admin (about 45).

---

## 7. Frontend Pages To Build

### 7.1 Public
`/pricing`, `/features`, `/templates`, `/about`, `/contact`, `/faq`, `/blog` (optional), `/privacy`, `/terms`, `/cookies`, `/verify-email`, `/forgot-password`, `/reset-password`, `/[username]` (enhance: SEO/OG, QR, share, branding badge), 404/suspended-profile page, maintenance page.

### 7.2 User dashboard (`/dashboard/*`)
- `overview` (stats widgets, quick actions, trial banner)
- `links` (drag-and-drop, schedule, thumbnails, toggle)
- `appearance` / `theme` (live phone preview)
- `profile`
- `analytics` (charts, date range, export)
- `billing` (current plan, usage, invoices, upgrade/cancel, payment method)
- `domains`
- `settings` (account, password, sessions, notifications, delete account, data export)
- `support` (tickets)
- `api` (Business: keys, docs)
- `team` (Business)

### 7.3 Admin panel (`/admin/*`, separate layout, role-guarded in middleware and server)
| Page | Content |
|---|---|
| `/admin` | KPI cards, signups chart, revenue/MRR chart, recent signups, recent payments, alerts |
| `/admin/users` + `/[id]` | Table with filters, detail tabs (profile, links, subscription, payments, activity), actions (suspend, ban, grant plan, impersonate, reset password, delete) |
| `/admin/links` | Moderation queue |
| `/admin/subscriptions` | Status filters, extend/cancel |
| `/admin/payments` | Transactions, refunds, export |
| `/admin/plans` | Edit price/limits/features, sync to Razorpay/Stripe |
| `/admin/coupons` | CRUD |
| `/admin/themes` | Template library |
| `/admin/reports` | Abuse reports |
| `/admin/tickets` | Support inbox |
| `/admin/announcements` | Banners |
| `/admin/audit-logs` | Searchable |
| `/admin/webhooks` | Event log, retry |
| `/admin/settings` | Platform settings, admin management |

### 7.4 Middleware (`middleware.ts` / `proxy.ts` in Next 16)
- Protect `/dashboard/*` (logged in) and `/admin/*` (role).
- Custom-domain routing: map `Host` header to the owning username and rewrite to `/[username]`.
- Maintenance mode redirect.
- Security headers (CSP, HSTS, X-Frame-Options, Referrer-Policy).

---

## 8. Payment Integration Design

```
lib/payments/
  types.ts          // PaymentProvider interface
  razorpay.ts
  stripe.ts
  index.ts          // getProvider(name)
  entitlements.ts   // plan -> limits, canUse(user, feature)
```
`PaymentProvider` interface:
```
createCustomer(user)
createCheckout({ user, plan, interval, coupon }) -> { url | orderId, ... }
verifyPayment(payload)           // Razorpay signature
cancelSubscription(id, atPeriodEnd)
changePlan(id, newPlan)
refund(paymentId, amount?)
parseWebhook(rawBody, headers) -> normalized event
```
Rules:
1. Never trust the client; plan is only changed from verified webhook/verification result.
2. Webhooks read raw body (`await req.text()`), verify signature, store in `WebhookEvent` by unique `eventId`, process once.
3. Subscription status drives `User.plan`; cron job downgrades expired subscriptions to `free`.
4. Currency: INR for Razorpay, USD for Stripe (store `currency` per `Plan` price); show localized prices on the pricing page.
5. Keep all Razorpay/Stripe plan IDs in `Plan.providerPlanIds`; admin "Sync" button creates them via API.
6. Dunning: on `payment_failed` mark `past_due`, email user, 7-day grace, then downgrade.
7. Test with Stripe test cards (`4242 4242 4242 4242`) and Razorpay test cards/UPI (`success@razorpay`).

---

## 9. Security Checklist
- [ ] Remove hard-coded JWT fallback; fail boot if secrets missing.
- [ ] httpOnly + Secure + SameSite=Lax cookies, CSRF protection for cookie-authenticated mutations (origin check or double-submit token).
- [ ] bcrypt cost 12; password policy (min 8, not breached optional).
- [ ] Rate limits: login 5/min/IP+email, signup 5/hour/IP, forgot-password 3/hour, tracking 60/min/IP, upload 10/min/user.
- [ ] zod validation on every route; whitelist fields on update.
- [ ] Ownership checks on every resource (`userId === token.userId`).
- [ ] Role checks server-side for `/api/admin/*`; audit every admin mutation.
- [ ] URL validation: only `http`/`https`, block `javascript:`; optional Google Safe Browsing check.
- [ ] Reserved usernames: `admin`, `api`, `dashboard`, `login`, `signup`, `pricing`, `settings`, `r`, `_next`, etc.
- [ ] Upload: MIME sniffing, size cap, signed uploads optional.
- [ ] Webhook signature verification and idempotency.
- [ ] Hash visitor IPs (salted, rotating daily) in analytics; do not store raw IPs.
- [ ] Generic error messages in production; log details to Sentry.
- [ ] `npm audit`, Dependabot, secrets scanning.

---

## 10. Delivery Phases

Payments are deliberately the **last** phase. Everything before it works with manual plan grants from the admin panel, so the product, limits and admin tooling are fully testable without a payment gateway.

```mermaid
flowchart LR
  P0[0 Foundation] --> P1[1 Auth v2] --> P2[2 Core product] --> P3[3 Plans and limits] --> P4[4 Admin panel]
  P4 --> P5[5 Analytics] --> P6[6 Themes, SEO, domains] --> P7[7 Support and legal]
  P7 --> P8[8 Business tier] --> P9[9 Hardening] --> P10[10 Payments] --> P11[11 Go-live]
```

### Phase 0 - Foundation and security fixes
- Goal: safe base before any new feature.
- Tasks:
  - `.env.example`, `lib/env.ts` (zod-validated env, no secret fallbacks), `docker-compose.yml`, scripts in package.json.
  - Add `zod`; shared helpers: `lib/response.ts`, `lib/errors.ts`, `lib/validators/*`.
  - Rewrite `lib/middleware/auth.ts` into `requireAuth`, `requireRole`; add `role` and `status` to the User model.
  - Lock down `/api/users/*` (self only via `/api/me` later), add auth + size/type limits to `/api/upload`.
  - Fix `types/user.ts` `settings` mismatch; remove `NEXTAUTH_*` from README.
  - `scripts/seed-admin.ts`.
- Exit criteria: no route allows acting on another user's data; app refuses to boot with missing secrets; admin user can be seeded.

### Phase 1 - Auth v2
- Goal: production-grade authentication.
- Tasks: httpOnly cookie access + refresh tokens, logout, refresh rotation, email verification by 6-digit code (section 6.3), forgot/reset/change password, `/api/me` (GET/PUT/DELETE, whitelisted fields), reserved usernames, username availability check, login/signup rate limits, suspended/banned block, session list, update Zustand store and axios config to cookie flow, new login/signup/verify/reset pages, optional Google OAuth (`/api/auth/google`, `/callback`, `User.googleId`).
- Exit criteria: localStorage tokens removed; email flows work through Mailpit locally and Brevo in production; unverified users cannot publish a public page; brute-force limited.

### Phase 2 - Core creator product
- Goal: complete link-in-bio experience.
- Tasks: link reorder (drag and drop), toggle, duplicate, URL validation, link types (header/social/email/phone), thumbnails, scheduling fields, public profile fixes (`isPublic`, sort by `order`, suspended users, schedule filter, SEO/OG tags, QR code, share), profile/theme/settings APIs (`/api/me/theme`, `/api/me/settings`), upload hardening (image only, 5 MB, replace and delete old asset), public click redirect `/r/[linkId]` (counts later).
- Exit criteria: a new user can sign up, build a page, and share `baseurl/username` end to end.

### Phase 3 - Plans and entitlements (admin-configurable limits, worldwide price data)
- Goal: all limits come from the database and are editable by admin.
- Tasks:
  - `Plan` model with `limits`, `features`, `prices[]` per currency/region (sections 2.4 and 2.5); `scripts/seed-plans.ts` (Free: `maxLinks: 2`, Pro, Business).
  - `lib/entitlements.ts`: `canCreateLink`, `canUseFeature`, `getLimits(user)` with per-user `limitOverrides`; `requirePlan` helper.
  - Enforce limits in link create, scheduling, theme, domain, branding code paths.
  - Downgrade handling (auto-deactivate extra links), 14-day trial logic (`trialEndsAt`), cron to expire trials.
  - `GET /api/billing/plans` + `GET /api/public/plans` with country-based currency; pricing page reads from API; dashboard shows usage ("2 of 2 links used") and upgrade prompts (upgrade button shows "coming soon" until Phase 10).
  - Manual plan grant API for admin (`grant-plan`).
- Exit criteria: changing `maxLinks` in the DB changes behavior immediately; Free user cannot create a 3rd link; pricing page shows local currency.

### Phase 4 - Admin panel
- Goal: operate the whole platform from the UI.
- Tasks: `/admin` layout + role guard (middleware and server), KPI dashboard (users, signups, active plans, estimated MRR from granted plans), users table (search, filter, detail, suspend/ban/unsuspend, grant plan, set per-user limit overrides, reset password, soft delete, impersonate for superadmin), plans editor (limits, features, prices per currency/region), region/currency table, links moderation and reports, platform settings (signups on/off, maintenance mode, reserved usernames, default trial days), audit log viewer, admin management (superadmin). Every mutation writes `AuditLog`.
- Exit criteria: admin can change Free `maxLinks` from 2 to 3 in the UI and it takes effect; all actions audited.

### Phase 5 - Analytics
- Goal: creators see how their page performs.
- Tasks: `ViewEvent`/`ClickEvent` with TTL, `/api/track/view`, click tracking via `/r/[linkId]`, bot filtering, hashed visitors, daily aggregation cron, `/api/analytics/*`, dashboard charts (recharts), retention by plan, CSV export (Pro+), admin platform-wide analytics.
- Exit criteria: views and clicks appear in the dashboard; retention respects plan limits.

### Phase 6 - Themes, templates, SEO, custom domains
- Goal: differentiation and Pro features.
- Tasks: theme presets and template gallery (`Theme` collection, admin CRUD, premium locking), custom colors/fonts/backgrounds with live preview, branding badge control, SEO fields, sitemap/robots refinements, custom domains (`Domain` model, DNS verification, Vercel domains API, middleware host -> username rewrite).
- Exit criteria: Pro-flagged user can attach a custom domain and use premium themes; Free sees locks.

### Phase 7 - Support, notifications, legal
- Goal: product feels complete and compliant.
- Tasks: contact form, support tickets (user + admin inbox), abuse reports flow, announcements/banners, transactional email templates (welcome, verify, reset, trial ending), pages for Privacy, Terms, Cookies, About, FAQ, Help, Contact, footer links fixed.
- Exit criteria: no dead footer links; users can contact support and report profiles.

### Phase 8 - Business tier
- Goal: team and developer features.
- Tasks: `Team`/`TeamMember` with roles, invitations, shared workspace, API keys (hashed, prefix, revoke), `/api/v1/*` public API with rate limits, white label option, API docs page.
- Exit criteria: a Business user can invite members and call the API with a key.

### Phase 9 - Hardening (pre-payment)
- Goal: stable, secure, observable before money is involved.
- Tasks: Vitest route tests, Playwright E2E for core flows, Sentry, structured logging, health check, security headers/CSP, CSRF checks, rate-limit audit, indexes review, performance (ISR/caching of public pages), GDPR export/delete, backups, `npm audit`, seed demo data, staging environment on Vercel.
- Exit criteria: green CI (typecheck, lint, tests), no open items in the section 9 security checklist.

### Phase 10 - Payments (last)
- Goal: take real money, worldwide.
- Tasks:
  - Confirm provider routing (section 2.5) and decide tax approach (Stripe Tax or Merchant of Record).
  - `PaymentProvider` abstraction, `Subscription`, `Payment`, `Invoice`, `Coupon`, `WebhookEvent` models.
  - Create provider products/prices from the admin plan editor (sync button) per currency.
  - Checkout, Razorpay signature verification, Stripe Checkout/portal, change plan, cancel/resume, coupons, invoices.
  - Webhooks (idempotent) -> update `Subscription` and `User.plan`; dunning and grace period; cron for expiry and reminders.
  - Billing page in dashboard; admin subscriptions, payments, refunds, coupons, webhook inspector.
  - Replace the "coming soon" upgrade buttons; Free -> Pro flow with trial.
- Exit criteria: full test-mode flow works in both providers (subscribe, renew, fail, cancel, refund); plan only changes from verified events.

### Phase 11 - Go-live
- Goal: launch safely.
- Tasks: switch to live keys, live webhooks, production env on Vercel, own domain and cookie domain, email domain (SPF/DKIM/DMARC), monitoring and alerts, backup test, smoke-test checklist with a real small payment and refund, support process, announce.
- Exit criteria: production checklist signed off.

### Phase summary
| Phase | Name | Depends on | Payment needed |
|---|---|---|---|
| 0 | Foundation and security | none | no |
| 1 | Auth v2 | 0 | no |
| 2 | Core creator product | 1 | no |
| 3 | Plans, limits, price data | 1, 2 | no |
| 4 | Admin panel | 3 | no |
| 5 | Analytics | 2, 3 | no |
| 6 | Themes, SEO, domains | 3, 4 | no |
| 7 | Support, notifications, legal | 4 | no |
| 8 | Business tier | 3, 4 | no |
| 9 | Hardening | 0-8 | no |
| 10 | Payments | 3, 4, 9 | yes |
| 11 | Go-live | 10 | yes |

Suggested folder additions:
```
app/admin/**                 app/api/admin/**         app/api/billing/**
app/api/webhooks/**          app/api/cron/**          app/api/analytics/**
app/api/me/**                app/r/[linkId]/route.ts
lib/{env,errors,response,rate-limit,email,entitlements}.ts
lib/payments/**              lib/middleware/{auth,role,plan}.ts
lib/validators/**            server/models/** (new collections)
scripts/{seed-admin,seed-plans,seed-demo}.ts
emails/** (templates)        tests/**
```

---

## 11. Ready-to-use Implementation Prompt

Paste this into your AI coding assistant, one phase at a time (replace `<PHASE>`):

```
You are working on "Droplink", a Linktree-style SaaS built with Next.js 16 (App Router),
React 19, TypeScript, Tailwind 4, Zustand, Axios, MongoDB/Mongoose, Cloudinary.
Read docs/PROJECT_PLAN.md fully before starting; it is the source of truth for architecture,
models, API routes, env variables and security rules.

Task: implement <PHASE> from section 10 of docs/PROJECT_PLAN.md.

Rules:
1. Follow the existing structure: API in app/api/**, models in server/models/**,
   client services in services/**, stores in store/**, types in types/**.
2. Use zod for every request body/query; return { success, message, data?, meta? }.
3. Use requireAuth / requireRole / requirePlan helpers; never trust client-sent role,
   plan, isPremium or userId. Whitelist updatable fields.
4. Never hard-code secrets; read env via lib/env.ts. Add any new variable to .env.example.
5. Payments go through the PaymentProvider abstraction; plan changes only happen from
   verified webhooks or server-side verification. Webhooks must be idempotent.
6. All admin mutations write an AuditLog entry.
7. Add indexes for every query pattern, paginate every list endpoint.
8. Do not leak internal error messages in production responses.
9. Write Vitest tests for new route handlers (happy path, unauthorized, forbidden,
   validation failure) and update the API list in docs/PROJECT_PLAN.md if routes change, and tick the finished
   items in docs/PHASE_TRACKER.md.
10. Keep changes minimal and consistent with existing code style; run
    `npm run typecheck` and `npm run lint` before finishing, and summarize what was
    added, what env/config the developer must set, and how to test it locally.
```

---

## 12. Immediate Next Steps (to start now)
1. Create `.env.local` from section 4.3 and run `docker compose up -d`.
2. Rotate any secrets previously committed or shared; set strong `JWT_*` secrets.
3. Fix critical issues first: lock down `/api/users/*`, `/api/upload`, remove the JWT fallback (Phase 0).
4. Create Razorpay and/or Stripe **test** accounts later; the keys are only needed in Phase 10.
5. Decide later (not blocking Phases 0-9): default Free `maxLinks` (set in admin, e.g. 2), trial behavior (card-less 14 days as advertised), regional price tiers, tax approach.
6. Start Phase 0, then Phase 1.
