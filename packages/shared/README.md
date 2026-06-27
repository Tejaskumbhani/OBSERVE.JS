# @observejs/shared

Runtime utilities shared between the SDK, plugins, and the Observe.js
Ingestion server.

## Modules

### `validation` — Zod schemas + semantic checks
- `baseEventSchema` — Zod schema for `BaseEvent` (matches `@observejs/types`)
- `ingestRequestSchema` — full `{ events, batchId? }` envelope
- `validateEvent(input, { now? })` — Zod parse + clock-skew, schema-version,
  payload-size, and reserved-key checks. Returns `{ valid, event?, code?, message? }`.

### `normalize` — canonical event shape
- `normalizeEvent(event)` — flattens legacy SDK `device`/`sdk` sub-objects,
  fills `eventCategory` from `eventType`, lowercases environment, and trims
  oversized strings. Idempotent.
- `hashIp(ip, salt)` — SHA-256 visitor-bucketing hash with a non-crypto
  fallback. **Never** persist raw IPs.
- `todayUtcSalt()` — daily-rotating salt for `hashIp`.

### `constants`
- `INGEST_PATH`, `HEALTH_PATH`
- `LIMITS` (max batch events, payload bytes, string lengths, clock skew)
- `RESERVED_PROPERTY_KEYS` — names plugins must not put under `properties`
  (server strips them automatically)
- `HEADERS` — wire headers (`x-observe-key`, `x-observe-sdk`, …)
- `KIND_TO_CATEGORY` — default mapping when a client omits `eventCategory`

## Why a separate package?

The SDK and the server must agree on validation, normalization, and limits
forever. Putting the rules here removes any chance of drift.
