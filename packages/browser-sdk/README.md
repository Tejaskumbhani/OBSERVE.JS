# @observejs/browser

Framework-agnostic browser SDK for Observe.js. Provides identity, event queue,
transport, and plugin infrastructure that all future Observe modules
(auto-track, replay, heatmaps, errors, network, performance, AI) build on.

## Install

```bash
npm install @observejs/browser
```

## Quick start

```ts
import { Observe } from "@observejs/browser";

Observe.init({
  apiKey: "obs_pk_live_xxx",
  apiUrl: "https://ingest.observejs.com",
  environment: "production",
  debug: false,
});

Observe.identify("user_123", { email: "ada@example.com", plan: "pro" });
Observe.track("Signup Completed", { source: "landing" });
Observe.page();
```

## Public API

| Method | Purpose |
| --- | --- |
| `Observe.init(config)` | Boot the SDK. Idempotent. |
| `Observe.track(name, props?)` | Record a custom event. |
| `Observe.page(props?)` | Record a pageview with URL/referrer context. |
| `Observe.identify(userId, traits?)` | Bind the current visitor to a user. |
| `Observe.alias(newId, previousId?)` | Merge an anonymous visitor into a user. |
| `Observe.group(groupId, traits?)` | Associate the user with an account/org. |
| `Observe.setUserProperties(traits)` | Update user traits without re-identifying. |
| `Observe.setGlobalContext(ctx)` | Attach extra context to every event. |
| `Observe.captureException(err, ctx?)` | Send an error event. |
| `Observe.captureMessage(msg, level?, ctx?)` | Send a log message. |
| `Observe.flush()` | Force-flush the queue. Returns a Promise. |
| `Observe.reset()` | Clear identity + session, keep config. |
| `Observe.shutdown()` | Flush + tear down listeners. |

## Plugins

```ts
import { Observe, definePlugin } from "@observejs/browser";

const myPlugin = definePlugin({
  name: "my-plugin",
  setup(ctx) {
    const off = ctx.on("event", (e) => console.log(e));
    return () => off();
  },
});

Observe.init({ apiKey: "...", plugins: [myPlugin] });
```

Plugins receive a `PluginContext` (config, identity, queue, hooks) and may
register listeners on `event`, `page`, `identify`, `flush`, `shutdown`.
Plugins must never throw into customer code — exceptions are caught and
logged in debug mode only.

## Configuration

```ts
Observe.init({
  apiKey: string,            // project tracking key — required
  apiUrl?: string,           // default https://ingest.observejs.com
  environment?: string,      // "production" | "staging" | ...
  release?: string,          // app version / commit sha
  debug?: boolean,           // verbose console logs
  batchSize?: number,        // default 20
  flushInterval?: number,    // ms, default 5000
  offlineQueue?: boolean,    // default true (localStorage backup)
  sampling?: number,         // 0..1, default 1
  ignoreUrls?: (string | RegExp)[],
  ignoreSelectors?: string[],
  globalContext?: Record<string, unknown>,
  sessionTimeout?: number,   // ms inactivity, default 30 min
  plugins?: Plugin[],
});
```

## Architecture

```
src/
├── core/         init, lifecycle, config, observe singleton
├── identity/     visitor / device / session IDs, user binding
├── queue/        in-memory + offline (localStorage) batch queue
├── transport/    fetch + sendBeacon with retry/backoff
├── plugins/      plugin contract + registry
├── utils/        uuid, time, ua parsing, screen, utm, referrer
└── types.ts      public TypeScript surface
```

The core SDK is ~10KB gzipped and tree-shakeable. Wrappers for React,
Next.js, Vue, Angular, Laravel, Node.js, and React Native will live in
sibling packages and re-export from this core.
