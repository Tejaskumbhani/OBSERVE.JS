# @observejs/types

Pure TypeScript contracts shared by every Observe.js package.

This package contains **only types** (and a few string-union constants) —
nothing is bundled at runtime when you import from it.

## What lives here

- `BaseEvent` and the per-category interfaces (`InteractionEvent`,
  `NavigationEvent`, `ErrorEvent`, `ReplayEvent`, `NetworkEvent`,
  `PerformanceEvent`, `HeatmapEvent`, `SessionEvent`, `SystemEvent`,
  `FeatureEvent`, `CustomEvent`)
- `EVENT_CATEGORIES`, `EventCategory`, `EventKind`, `EventLevel`, `DeviceClass`
- `SCHEMA_VERSION`, `API_VERSION`
- `IngestRequest`, `IngestResponse`, `IngestRejectionCode`
- `Queue<T>`, `QueueMessage<T>`, `Worker<T>`, `WorkerHandlerContext`
- `PluginContract`, `PluginHook`
- `TransportResult`, `DailyPageviewRow`, `DailyVisitorRow`

## Rules

1. **Every plugin must extend `BaseEvent`.** Do not declare a parallel event
   shape — append plugin-specific fields under `properties` instead.
2. **Never redeclare common fields.** Browser, OS, URL, identity, etc. are
   already on `BaseEvent`. If you find yourself wanting to add one, extend
   `BaseEvent` here.
3. **Bump `SCHEMA_VERSION` for breaking schema changes.** Otherwise the
   server will reject events from clients that have not been updated.

## Consumers

- `@observejs/browser`
- `@observejs/shared`
- `@observejs/plugin-*`
- `@observejs/{react,nextjs,vue,angular,node}`
- The Observe.js Ingestion API (`src/routes/api/public/v1/ingest.ts`)

All packages must import from `@observejs/types` rather than redefining
these shapes locally.
