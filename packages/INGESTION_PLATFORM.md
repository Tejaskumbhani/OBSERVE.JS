# Observe.js — Phase 7: Event Ingestion Platform

This document is the contract every future Observe.js capability builds on.
Read it before adding a plugin, a framework wrapper, or a new analytics
surface.

## Monorepo layout

```
packages/
├── types/                  source of truth — interfaces, enums, contracts
├── shared/                 runtime helpers — validation, normalize, constants
├── browser-sdk/            @observejs/browser (SDK foundation, Phase 5)
├── plugin-auto-track/      @observejs/plugin-auto-track (Phase 6)
├── plugin-errors/          reserved — Phase 8
├── plugin-network/         reserved
├── plugin-replay/          reserved
├── plugin-performance/     reserved
├── plugin-heatmaps/        reserved
├── plugin-ai/              reserved
├── react/                  framework wrapper — reserved
├── nextjs/                 reserved
├── vue/                    reserved
├── angular/                reserved
└── node/                   server-side wrapper — reserved
```

The dashboard app remains in `src/`. Inter-package imports use
`@observejs/<name>` (mapped via `tsconfig.paths`).

## Event flow

```
┌────────┐   POST /api/public/v1/ingest    ┌──────────┐
│ Plugin │──────────────────────────────▶ │ Route    │
└────────┘                                 │ handler  │
                                           └────┬─────┘
                                                ▼
                                         ┌─────────────┐
                                         │ runIngestion│ pipeline.ts
                                         └────┬────────┘
              ┌─────────────────────┬─────────┴────────┬──────────────┐
              ▼                     ▼                  ▼              ▼
           AUTH               VALIDATE/NORMALIZE     ENRICH        ENQUEUE
        auth.ts              shared/validation     enrich.ts      queue.ts
                              shared/normalize                   (InMemoryQueue)
                                                                       │
                                                                       ▼
                                                              ┌────────────────┐
                                                              │ persistWorker  │
                                                              │ storage.ts     │
                                                              └──────┬─────────┘
                                                                     ▼
                                                  raw_events + ingestion_metrics
                                                          (DLQ on failure)
```

Everything between `auth` and `persistWorker` is wired through interfaces
in `@observejs/types`. Future workers (Replay, Errors, Network, AI) implement
the `Worker<T>` contract and consume jobs from the same queue.

## Shared event contract

```ts
import type { BaseEvent } from "@observejs/types";
```

Every plugin must emit `BaseEvent` (or one of the per-category interfaces).
Plugin-specific data goes under `properties` — **never** add a new top-level
field by hand. If a field is universal (a new `userPlan`, say) it must be
added to `BaseEvent` in `packages/types` so every consumer sees it.

`SCHEMA_VERSION` is exported from `@observejs/types`. Bump it for breaking
changes; the ingestion server rejects events with a `schemaVersion` more
than one major ahead of the deployed version.

## HTTP surface

| Method | Path                          | Purpose                       |
| ------ | ----------------------------- | ----------------------------- |
| POST   | `/api/public/v1/ingest`       | Single or batch events        |
| GET    | `/api/public/v1/health`       | Liveness probe (returns API/schema versions) |

### Request

```http
POST /api/public/v1/ingest HTTP/1.1
content-type: application/json
x-observe-key:    obs_pk_live_xxx
x-observe-sdk:    @observejs/browser@0.1.0
x-observe-env:    production
x-observe-schema: 1

{
  "batchId": "b_01abc",
  "events": [ { /* BaseEvent */ }, ... ]
}
```

`sendBeacon` callers may pass the key as `?key=...` instead of a header.

### Responses

- `202 Accepted` — all events accepted
- `207 Multi-Status` — some events accepted, some rejected (see `errors[]`)
- `400 Bad Request` — payload malformed or no events accepted
- `401 Unauthorized` — missing / invalid key
- `403 Forbidden` — project disabled
- `500 Internal Server Error` — persist failed (job goes to DLQ)

```json
{
  "accepted": 4,
  "rejected": 1,
  "duplicates": 0,
  "batchId": "b_01abc",
  "errors": [{ "index": 2, "code": "payload_invalid", "message": "timestamp too far in the future" }]
}
```

## Storage

- **`raw_events`** — canonical event store. One row per event, deduped by
  `(site_id, event_id)`. Workers, dashboards, and exports read from here.
- **`ingestion_dlq`** — payloads that failed validation or persistence.
  Service-role only.
- **`ingestion_metrics`** — per-minute counters (received / accepted /
  rejected / duplicates / validation errors / avg latency) for the future
  Observe-on-Observe dashboard.
- **`agg_daily_pageviews`** and **`agg_daily_visitors`** — analytics
  aggregates kept separate from raw events so dashboards stay fast.

## Reliability features (built in)

- Idempotent inserts via `UNIQUE (site_id, event_id)` (duplicate batches
  from retried beacons silently dedupe).
- In-memory queue with retry (max 5 attempts) + DLQ via `onDeadLetter`.
- Worker errors are caught; the pipeline never throws into the route handler.
- Metrics are best-effort — a metrics failure can never block ingestion.

## Reliability features (designed for, swappable later)

- The `Queue<T>` interface in `@observejs/types` lets us replace
  `InMemoryQueue` with Cloudflare Queues, Redis Streams, Kafka, or SQS by
  changing one import in `pipeline.ts`.
- The `Worker<T>` interface lets new plugin workers (Replay segmenter,
  Error grouper, Network aggregator, AI summarizer) drain the same queue
  without touching ingestion.
- Backpressure: when the queue size exceeds a threshold the route handler
  can return `429` instead of enqueuing — implementation will land with the
  durable-queue swap.

## Security

- Auth uses the publishable tracking key (per-site, rotatable from settings).
- Disabled projects (`sites.settings.disabled = true`) are rejected at the
  auth stage.
- Payload size hard-limited (`LIMITS.MAX_PAYLOAD_BYTES`).
- Per-event property size hard-limited (`LIMITS.MAX_PROPERTIES_BYTES`).
- Reserved keys (identity, env, version, etc.) are stripped from
  `properties` so plugins cannot spoof tenancy.
- Raw IPs are never stored — only `ipHash` with a daily-rotating salt.
- CORS is wide-open by design (this is a public ingestion endpoint).

## Adding a new plugin

1. Create `packages/plugin-<name>` with a `definePlugin({...})` export.
2. Inside `setup(ctx)`, call `ctx.enqueue({ eventName, type, properties })` —
   the SDK fills the rest of `BaseEvent` and ships through the same
   transport.
3. If your plugin needs server-side processing beyond `raw_events`, ship a
   `Worker<T>` implementation that drains a new job type from the queue.
4. No changes to `@observejs/browser` or the Ingestion API are required.

## Adding a new framework wrapper

1. Create `packages/<framework>` that re-exports `Observe` from
   `@observejs/browser` and adds idiomatic helpers (hooks, providers,
   directives).
2. Bring your own router-integration helper for pageviews.
3. No changes to the SDK core or the platform are required.
