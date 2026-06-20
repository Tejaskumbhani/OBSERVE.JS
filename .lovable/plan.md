## What we're building

A polished marketing site for **Observe.js** — a SaaS that drops a tracking SDK into any website (React, Vue, Shopify, Webflow, vanilla, etc.) and surfaces clicks, page views, form submits, network requests, JS errors, funnels, and a feature-usage heatmap in a team dashboard. **No app/dashboard or auth in this phase — marketing site only.**

## Design system (locked from chosen direction "Observability grade dark")

In `src/styles.css`:
- Tokens: `--color-background #09090b`, `--color-foreground #fafafa`, `--color-muted #71717a`, `--color-primary #06b6d4` (cyan), `--color-border #27272a`
- Fonts: Inter (sans), JetBrains Mono (mono) — loaded via `<link>` in `__root.tsx`
- Utilities: `.animate-slide-up`, `.dot-grid` background, `blink` keyframe

## Routes (TanStack Start, file-based)

Each route gets its own `head()` with unique title + description + og tags.

```
src/routes/
  __root.tsx           shell: fonts <link>, dark <body>, shared Nav + Footer, <Outlet/>
  index.tsx            home (hero, dashboard preview, what-we-track grid, integrations logo wall, pricing CTA)
  features.tsx         deep dive on every captured signal (8 cards: pageviews, clicks, forms, network, JS errors, funnels, feature heatmap, session timeline)
  integrations.tsx     platforms & frameworks grid (React, Next, Vue, Svelte, Angular, Shopify, WordPress, Webflow, Wix, vanilla JS, Node, etc.) + per-platform snippet
  pricing.tsx          3 tiers (Free / Pro / Team) with team-collaboration callout
  docs.tsx             quick-start: install snippet, init options, framework recipes (teaser)
  about.tsx            mission, team-focused positioning
  contact.tsx          contact form (UI only, no backend) + email/links
```

## Shared components

```
src/components/
  site-nav.tsx         sticky nav with OBSERVE.JS logo, links, Get Started CTA
  site-footer.tsx      dark footer, 3 columns
  code-snippet.tsx     macOS-style window with syntax-tinted snippet (used on home, integrations, docs)
  dashboard-mockup.tsx generated hero image + overlaid "Uncaught TypeError" callout card
  track-grid.tsx       4 or 8-up signal grid with hairline borders
  logo-wall.tsx        framework wordmarks, grayscale/opacity-40
  feature-card.tsx     numbered card with mono index + title + muted body
  pricing-card.tsx     tier card with feature list
  cta-section.tsx      "Ready to stop guessing?" centered band
```

## Home page composition (matches prototype exactly)

1. Hero: live-dot badge, "Every click. / Every error." (cyan accent on line 2), 50-ch sub, 2 CTAs (primary cyan + outline), code snippet card on right with macOS dots
2. Dashboard Preview: title + Heatmap/Funnels/Network pill toggle (visual only), generated dashboard image with absolute error-callout card overlay
3. The Track grid: 4 numbered cards (01–04) in hairline grid (Page Views, Clicks & Input, Network Fetch, JS Errors)
4. Integrations logo wall: 6 framework wordmarks, grayscale opacity-40
5. Pricing CTA band: "Ready to stop guessing?" + single primary CTA
6. Footer

## Images to generate

- `src/assets/dashboard-preview.jpg` — dark dashboard with heatmap overlay on a website wireframe, error charts, session list (1440×800, standard quality for legibility)

## Technical notes

- Pure presentation, no `createServerFn`, no Lovable Cloud, no auth — marketing only as requested
- All routes static; loaders not needed
- Add `defaultNotFoundComponent` + `defaultErrorComponent` on the router
- Use `<Link to="...">` everywhere; nav highlights active route via `activeProps`
- Replace placeholder `src/routes/index.tsx` content
- Keep dot-grid hero bg via custom utility in styles.css

## Scope guardrails

- No dashboard/app UI beyond the marketing mockup image
- No signup/login flows wired up — buttons are visual CTAs only
- No payment integration in pricing page — tier cards are presentational

## Out of scope (next phases, ask later)

- Real auth + teams
- Tracking SDK package
- Ingestion endpoint + database
- Real dashboard with heatmap/funnel/error views
