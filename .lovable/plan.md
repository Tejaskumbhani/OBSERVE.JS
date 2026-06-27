## What we're building

Phase 2 of **Observe.js**: the actual product. We go from a static marketing site to a working SaaS with a tracking SDK, event ingestion, team auth, and a real dashboard that shows live data.

## High-level architecture

```text
Client websites  →  Tracking SDK (vanilla JS snippet)
                         ↓
              Ingestion API  (/api/public/ingest)
                         ↓
              Lovable Cloud (PostgreSQL + Auth)
                         ↓
              Dashboard app (React, replaces marketing mockup)
```

## 1. Backend foundation — Lovable Cloud

Enable Lovable Cloud to get PostgreSQL, Auth, and Storage.

## 2. Database schema

Tables created via migration (with RLS + GRANTs):

- `sites` — each tracked website (id, name, domain, tracking_key, team_id, created_at)
- `events` — raw telemetry (id, site_id, session_id, type, path, data, timestamp, metadata JSONB)
- `sessions` — grouped sessions (id, site_id, session_id, started_at, ended_at, pageviews, country, ua)
- `teams` — billing/ownership unit (id, name, slug, owner_user_id, plan, created_at)
- `team_members` — many-to-many users ↔ teams (id, team_id, user_id, role, joined_at)

RLS policies: users see only sites/events/sessions belonging to their teams.

## 3. Tracking SDK (`packages/sdk` or `public/observe.js`)

A single `<script>` tag users paste into their `<head>`. It:

- Auto-captures: pageviews, clicks, form submits, JS errors, fetch/XHR network requests
- Sends batched events to `/api/public/ingest?key=SITE_KEY`
- Throttles + retries with `navigator.sendBeacon` on unload
- Exposes `window.observe.track('custom_event', {...})` API
- ~3 KB gzipped, zero dependencies

## 4. Ingestion endpoint (`src/routes/api/public/ingest.ts`)

Public POST endpoint (no auth required — keyed by `tracking_key`). Validates key, batches events into `events` table, returns 204.

## 5. Auth & teams

- Supabase Auth with email/password + Google OAuth
- Sign-up flow creates a personal `team` automatically
- Team switcher in nav
- Invite members by email (team_members with role: owner/admin/viewer)

## 6. Real dashboard (`src/routes/_authenticated/dashboard.tsx`)

Replaces the marketing mockup. Authenticated route with:

- Site selector (dropdown of user's teams → sites)
- Time-range picker (24h / 7d / 30d)
- Cards: total pageviews, unique sessions, avg session duration, error rate
- Live event stream (last 50 events, auto-refresh)
- Funnel builder (define steps, see drop-off %)
- Feature heatmap (aggregate clicks by DOM element / page section)
- Error feed (JS errors with stack trace, frequency, affected pages)
- Network log (slow/failed fetch/XHR calls)

Data fetched via `createServerFn` with `requireSupabaseAuth` middleware.

## 7. Routing changes

- New layout route `src/routes/_authenticated.tsx` — auth gate, redirects to `/auth` if not logged in
- Move dashboard under `_authenticated/dashboard.tsx`
- Add `src/routes/auth.tsx` — login / signup UI (Supabase Auth UI or custom)
- Marketing pages (`/`, `/features`, `/pricing`, etc.) remain public

## 8. Shared components (new)

```
src/components/
  auth-gate.tsx          — redirect wrapper
  team-switcher.tsx      — dropdown in nav for active team
  time-range-picker.tsx  — 24h / 7d / 30d / custom
  stat-card.tsx          — big number + delta
  event-stream.tsx       — live table of recent events
  funnel-builder.tsx     — step definition + conversion chart
  heatmap-view.tsx       — click density by element
  error-feed.tsx         — grouped JS errors
  network-log.tsx        — slow/failed request list
```

## Technical notes

- SDK built as a standalone IIFE script, served from `/public/observe.js`
- Ingestion endpoint uses Zod validation, rate-limits by IP + key
- Dashboard queries use PostgreSQL `time_bucket` or date_trunc for rollups
- All server functions under `_authenticated` use `requireSupabaseAuth`
- Global `attachSupabaseAuth` middleware registered in `src/start.ts`

## Scope guardrails

- No payment/billing integration yet (plan column is enum: free/pro/team)
- No email notifications or alerts yet
- No session replay video (event stream + heatmap only)
- SDK supports web only (no React Native / mobile native yet)

## Out of scope (Phase 3)

- Alerting / webhooks
- Session replay (video-style)
- Public API for querying data
- Admin panel
- Billing with Stripe/Paddle