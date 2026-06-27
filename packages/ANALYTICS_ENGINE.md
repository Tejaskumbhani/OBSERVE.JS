# Analytics Processing Engine

Phase 8 transforms raw events into fast, queryable analytics that power
every dashboard widget. The dashboard never reads `raw_events` directly.

```
SDK
  ↓
Ingestion API → Queue → persistWorker → raw_events
                                ↓
                         eventBus.publishProcessed()
                                ↓
            ┌───────────────────┼───────────────────┐
   analyticsWorker        (future) replayWorker  (future) errorWorker
            ↓
   ┌────────┴────────┐
sessionEngine    visitorEngine    aggregationEngine
   ↓                 ↓                     ↓
analytics_sessions analytics_visitors  agg_daily_* / agg_hourly_traffic
                                ↓
                    Analytics read helpers (src/lib/analytics/reads.ts)
                                ↓
                    Dashboard server fns (src/lib/analytics.functions.ts)
                                ↓
                            Dashboard UI
```

## Modules

| Module | Responsibility |
| ------ | -------------- |
| `event-bus.ts`        | In-memory pub/sub. Topics: `events.processed`, `events.<category>`. |
| `analytics-worker.ts` | Subscribes to `events.processed`, fans out to engines. |
| `session-engine.ts`   | Maintains `analytics_sessions` (start/end, duration, bounce, returning). |
| `visitor-engine.ts`   | Maintains `analytics_visitors` (lifetime totals). |
| `aggregation.ts`      | Updates `agg_daily_*` and `agg_hourly_traffic`. |
| `reads.ts`            | Read-only helpers — the ONLY dashboard query surface. |
| `index.ts`            | Side-effect registers `analyticsWorker` on the bus. |

## Storage

| Table | Purpose |
| ----- | ------- |
| `analytics_sessions`  | Per-session: start, end, duration, pageviews, entry/exit path, bounce, returning, source, UTM, device. |
| `analytics_visitors`  | Per-visitor lifetime: first/last seen, total sessions/pageviews/events. |
| `agg_daily_visitors`  | Daily site totals (visitors/sessions/pageviews). |
| `agg_daily_pageviews` | Daily per-path pageviews/visitors. |
| `agg_daily_referrers` | Daily per-referrer-host visits/visitors + source type. |
| `agg_daily_devices`   | Daily per-device visits/visitors. |
| `agg_daily_browsers`  | Daily per-browser visits/visitors. |
| `agg_daily_countries` | Daily per-country visits/visitors. |
| `agg_daily_utm`       | Daily UTM source/medium/campaign visits/visitors. |
| `agg_hourly_traffic`  | Hourly visitors/sessions/pageviews/events. |

Raw events stay in `raw_events`. Aggregates are **never** mixed with raw rows.

## Shared contracts

- **Taxonomy** — `@observejs/shared/taxonomy` defines `TAXONOMY` (per category)
  plus helpers `isPageview`, `coerceCategory`. Plugins must use these names;
  unknown categories are coerced to `custom`.
- **Metrics** — `@observejs/shared/metrics` defines `METRICS` (id, label, unit,
  goal). Every dashboard widget references a metric id; helpers `bounceRate`,
  `pagesPerSession`, `avg` compute them uniformly.
- **Sources** — `@observejs/shared/sources.classifySource(referrer, url)`
  returns `{ sourceType, referrerHost, utm* }`. Both the session engine and
  the aggregation engine call it so dashboards agree on "what is a search
  visit".

## Dashboard API

Server functions in `src/lib/analytics.functions.ts`. All require
`requireSupabaseAuth` and verify site ownership before reading:

- `getDashboardOverview` — bundle: summary + trend + hourly + top pages,
  referrers, devices, browsers, countries + traffic sources + active sessions.
- `getAnalyticsSummary` — KPIs (visitors, sessions, pageviews, bounce,
  avg duration, pages/session, new/returning).
- `getAnalyticsTrend` — daily timeseries.
- `getAnalyticsHourly` — hourly timeseries for the range.
- `getTopPages`, `getTopReferrers`, `getTopDevices`, `getTopBrowsers`,
  `getTopCountries`, `getTrafficSources`.
- `getRecentSessions`, `getActiveSessions`.

## Extending

To add a new worker (Replay, Errors, Network, …):

```ts
// src/lib/replay/replay-worker.ts
eventBus.subscribe("events.replay", async (batch) => {
  await processReplayChunks(batch);
});
```

No change to the SDK, the ingestion API, the persist worker, or the
analytics worker is needed. The bus delivers each category topic to all
subscribers; failures are isolated per subscriber.
