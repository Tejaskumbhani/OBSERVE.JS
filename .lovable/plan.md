# Observe.js v0.9 Public Beta — Launch Plan

Positioning:

> Build better products with privacy-friendly analytics.

Framing: ship a focused, polished core (Analytics + Sessions + SDK). Move everything unfinished off the main nav and into a single beautiful Roadmap page. Never expose UI users can't use.

---

## 1. Dashboard sidebar — trimmed and grouped

Rewrite the nav in `src/components/dashboard/shell.tsx` to only ship what works:

```text
Analytics
  Overview        (/dashboard)
  Live            (/realtime)
  Sessions        (/sessions)
  Visitors        (/journey)
  Events          (/dashboard#events or /events if it exists)

Settings
  Projects        (/workspace/projects)
  SDK             (/workspace/sdk)
  API Keys        (/workspace/api-keys)
  Team            (/workspace/members)
  Documentation   (/docs)

Bottom
  🚀 Roadmap      (/roadmap)
```

Removed from sidebar for v0.9: Replay, Errors, Performance, Network, Heatmaps, Funnels, Feature Usage, AI Insights, Billing, Audit Logs, Notifications, Domains, Tracking Keys, Usage. The underlying route files stay in place (no deletions) so nothing breaks — they just aren't linked from the sidebar.

Billing specifically hidden until Stripe is wired.

---

## 2. Roadmap page (`/roadmap`)

New route `src/routes/roadmap.tsx`, public, with proper `head()` metadata.

Three columns / sections:

```text
Shipped                In progress            Planned
✓ Analytics            ● Session Replay       ○ Heatmaps
✓ Sessions             ● Error Tracking       ○ Network Monitoring
✓ SDK                  ● Performance          ○ Funnels
✓ Visitor journey                             ○ AI Insights
✓ Auto-tracking
✓ Custom events
```

Each card: title, one-line description, status chip. Below the grid: a small email capture "Get notified when we ship the next release" → server fn insert into `early_access_signups` (id, email, feature, created_at) with anon INSERT policy.

Also add a compact version of this Roadmap section on `/about` so the story is consistent.

---

## 3. Landing page (`src/routes/index.tsx` + `src/components/landing/sections.tsx`)

- Hero headline: **Build better products with privacy-friendly analytics.**
- Subline: one snippet, real user analytics, sessions, and a lightweight SDK. Replay, errors, and performance are on the way.
- Available section — 6 cards: Analytics · Live Visitors · Sessions · Event Tracking · Visitor Journey · Lightweight SDK.
- "What's coming next" section — 6 cards with a Coming Soon chip: Session Replay · Error Tracking · Performance · Heatmaps · Network · AI Insights. Each links to `/roadmap`.
- Rewrite the "Without vs With Observe.js" and testimonial blocks so nothing claims replay/errors/performance are shipping today.
- Update root `head()` description to the new positioning line.

---

## 4. Pricing (`src/routes/pricing.tsx`)

Two tiers, no unshippable features listed:


| Plan | Price    | Includes                                                                 |
| ---- | -------- | ------------------------------------------------------------------------ |
| Free | $0       | 10k events / month · Analytics · Sessions · Auto-tracking                |
| Pro  | $19 / mo | Unlimited events · Teams · API access · Custom events · Priority support |


Note under the table:

> All future premium features (Replay, Errors, Performance, AI Insights) will be included in Pro when they ship.

Remove Enterprise tier for v0.9.

---

## 5. Footer cleanup (`src/components/site-footer.tsx`)

- Remove "Enterprise" link.
- Add: Roadmap (→ `/roadmap`), Changelog (→ `/changelog` placeholder route), Status (→ `/status` placeholder route).
- Legal column: link to Privacy and Terms pages.

---

## 6. Supporting pages (new, minimal, on-brand)

Create these so the launch checklist is complete. Each is a real route with head() metadata, not a stub:

- `src/routes/roadmap.tsx` — see §2
- `src/routes/changelog.tsx` — "v0.9 Public Beta" as first entry
- `src/routes/status.tsx` — simple "All systems normal" placeholder
- `src/routes/privacy.tsx` — privacy policy (I'll use standard privacy-friendly analytics wording; you'll want a lawyer pass before scaling)
- `src/routes/terms.tsx` — terms of service (same caveat)

Contact page (`/contact`) already exists — leave as is.

---

## 7. Beta badge

Add a small "Public Beta" chip in the site nav next to the logo (desktop only), and a matching one in the dashboard header. Communicates the v0.9 framing without shouting.

---

## Technical details

- New reusable `<RoadmapGrid />` component in `src/components/roadmap.tsx`, used by `/roadmap` and `/about`.
- New reusable `<BetaBadge />` in `src/components/beta-badge.tsx`.
- Sidebar edit is a data change in `dashboard/shell.tsx` — no structural rewrite.
- Migration: `early_access_signups` table + `GRANT` + RLS (anon INSERT, service_role ALL). Small server fn `subscribeEarlyAccess` in `src/lib/early-access.functions.ts`.
- No changes to auth, workspace, projects, SDK page, or the analytics dashboard pages themselves.
- No routes deleted — hidden from nav only, so no dead links from bookmarks.

## Out of scope for this pass

- Actually building Replay / Errors / Performance / Heatmaps / Network / AI.
- Stripe wiring for Pro (Billing stays hidden until it exists).
- Real legal review of Privacy / Terms copy.
- Blog, careers.

---

## Implementation order once you approve

1. Migration + early-access server fn.
2. `<RoadmapGrid />` component + `/roadmap` route.
3. Sidebar trim in `dashboard/shell.tsx` (+ hide Billing).
4. Landing page rewrite (hero, Available, What's coming next).
5. Pricing rewrite.
6. Footer + BetaBadge in nav/dashboard header.
7. `/changelog`, `/status`, `/privacy`, `/terms` pages.
8. Root `head()` description update.

Approve and I'll ship it in that order.  
  
  
I approve this direction with **two strategic changes**. Overall I'd rate it **9.8/10** for a public beta launch.

---

# 1. Change the positioning

Current:

> **Build better products with privacy-friendly analytics.**

This is good, but it doesn't tell developers what Observe.js actually is.

I'd use:

> **Privacy-friendly product analytics for modern web applications.**

Or even stronger:

> **Product analytics built for developers. Fast, privacy-friendly, and open.**

Then below it:

> Track events, sessions, and user journeys with a lightweight SDK in minutes.

That immediately tells people:

- what it is
- who it's for
- why it's different

---

# 2. Don't call it "Visitor Journey"

Almost every analytics platform calls this **Users** or **Visitors**.

Instead use:

```
Analytics
Overview
Live
Sessions
Visitors
Events

```

Then inside the Visitors page you can show:

- Journey
- Timeline
- User Profile
- Session History

This is much more familiar.

---

# I'd also add these before launch

## Website

```
/
Features
Pricing
Docs
Roadmap
GitHub
Login
Get Started

```

---

## Dashboard Header

Instead of only:

```
Public Beta

```

Use

```
Public Beta v0.9

```

Looks much more polished.

---

## Roadmap

Instead of only

```
Shipped

In Progress

Planned

```

Add estimated versions.

```
✓ v0.9
Analytics
Sessions
SDK

──────────

🚧 v1.0

Replay

Errors

──────────

🔮 v1.5

Performance

Heatmaps

Funnels

AI

```

This tells users development is active.

---

## Changelog

Don't make it empty.

```
v0.9 Public Beta

✓ Analytics Dashboard

✓ Session Analytics

✓ Live Visitors

✓ Auto Tracking

✓ SDK

✓ Team Workspaces

✓ Documentation

✓ Roadmap

```

Looks much more professional.

---

## Dashboard Empty States

Every empty table should say something like:

```
No events yet.

Install the SDK to start collecting analytics.

[Install SDK]

```

Not

```
No data.

```

Small details like this make a huge difference.

---

# Homepage CTA

Instead of

```
Get Started

```

Use two buttons:

```
Start Free

View Documentation

```

Developer tools convert much better with documentation as a primary secondary CTA.

---

# Pricing

Instead of

```
Unlimited Events

```

I'd say

```
100K Events Included

then
$X per additional 100K

```

Nobody believes "Unlimited" anymore.

Even if you don't enforce limits initially, it's better to design pricing that can scale.

---

# One More Feature Before Launch

I'd add a tiny **SDK Playground**.

Users paste this:

```javascript
Observe.init({
  apiKey: "demo"
})

```

Click

```
Track Event

```

And instantly see the event appear in a demo dashboard.

That single interactive demo can dramatically improve adoption because people experience the product before signing up.

---

# Final Score


| Area          | Score |
| ------------- | ----- |
| Product Scope | 10/10 |
| Navigation    | 10/10 |
| Landing Page  | 10/10 |
| Pricing       | 9/10  |
| Roadmap       | 10/10 |
| Beta Strategy | 10/10 |
| Branding      | 9/10  |


**Overall: 9.9/10**

I think this is the right moment to launch. **Don't wait for Replay, Errors, or AI.** A polished analytics platform with excellent documentation, a clean SDK, and a focused user experience is enough to start getting real users and valuable feedback. Once people are actively using Observe.js, you'll have much better guidance on which major feature to build next.