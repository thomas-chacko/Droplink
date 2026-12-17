# AGENTS.md

Guidelines for AI coding agents working in the **Droplink** repository.

## Project Overview

Droplink is a link-in-bio SaaS built with **Next.js (App Router)**, **React 19**, **TypeScript**, **Tailwind CSS v4**, and **MongoDB (Mongoose)**.

- **Dev server:** `npm run dev` (runs on `http://localhost:3333`)
- **Checks (run after edits):**
  - `npm run typecheck` (`tsc --noEmit`)
  - `npm run lint` (`eslint`)
  - `npm run build`
- **Database & Seed scripts:**
  - `npm run db:indexes` — sync Mongoose indexes
  - `npm run seed:plans` — seed Free & Pro Lifetime plans
  - `npm run seed:themes` — seed theme presets
  - `npm run seed:admin` — create initial admin user

## Key Conventions

### 1. Styling & Theme Tokens
- All core UI colors are centralized in `app/globals.css` (`:root` CSS custom properties + Tailwind v4 `@theme inline` tokens).
- Always use semantic theme classes instead of hardcoding hex colors:
  - Backgrounds: `bg-bg-primary` (`#090B10`), `bg-bg-alt` (`#0F121A`)
  - Surfaces & borders: `bg-surface-1`, `bg-surface-2`, `bg-surface-3`, `border-border-subtle`
  - Brand & accents: `bg-brand`, `hover:bg-brand-hover`, `text-brand-accent`
  - Text: `text-text-on-brand`, `text-text-primary`, `text-text-muted`

### 2. Backend, Auth & Security
- **Environment variables:** Read validated env vars from `lib/env.ts` (never use hardcoded secret fallbacks or `process.env` directly in auth/payment code).
- **API Route structure:**
  - Auth & RBAC: `requireAuth(request)` and `requireRole(auth, ADMIN_ROLES)` from `lib/auth/guards.ts`.
  - Validation: `parseBody(request, zodSchema)` from `lib/validators/common.ts`.
  - Rate limiting: `enforceRateLimit(...)` from `lib/rate-limit.ts`.
  - Responses & errors: `ok()` / `fail()` from `lib/response.ts` and `handleError(error)` from `lib/errors.ts`.
- **Sessions:** `httpOnly` access + refresh cookies (`lib/auth/session.ts`) backed by `RefreshToken` in MongoDB.
- **Google OAuth:** Always match by `googleId` first; if matching by email on an unverified account, clear any pre-existing unverified password and revoke old refresh tokens before linking.

### 3. Plans, Uploads & Public Profiles
- **Plans:** Two-plan model (`free` and one-time `pro` Lifetime) with region-based `INR` / `USD` pricing resolved server-side via `lib/plans.ts`.
- **Cloudinary uploads:** Route image uploads through `app/api/upload/route.ts` with `category` (`profiles`, `covers`, `themes`, `links`), storing under `droplink/<category>/<userId>` with both `folder` and `asset_folder` set.
- **Public profiles (`/[username]`):** Rendered by `app/[username]/page.tsx` and `components/PublicProfileClient.tsx`; use `components/BrandIcon.tsx` for automatic URL brand icon detection.
- **Docs:** Keep `docs/PHASE_TRACKER.md` updated when completing roadmap phases.

---

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
