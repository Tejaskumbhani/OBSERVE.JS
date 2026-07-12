/**
 * Public TypeScript surface for @observejs/browser.
 * Anything imported by wrappers (React, Vue, Next, etc.) lives here.
 */

export const SDK_NAME = "@observejs/browser";
export const SDK_VERSION = "0.1.0";
export const INGEST_API_VERSION = "v1";

/* -------------------------------- Config -------------------------------- */

export interface ObserveConfig {
  /** Project tracking key (publishable). Required. */
  apiKey?: string;
  /** @deprecated Use `apiKey`. Kept so older snippets do not fail silently. */
  key?: string;
  /** Ingestion base URL. Defaults to https://observejs.lovable.app/api/public */
  apiUrl?: string;
  /** Environment slug (e.g. "production", "staging"). */
  environment?: string;
  /** Application release / commit sha for source-map correlation. */
  release?: string;
  /** Verbose console logging. Off by default. */
  debug?: boolean;
  /** Number of events that triggers an auto-flush. Default 20. */
  batchSize?: number;
  /** Auto-flush interval in ms. Default 5000. */
  flushInterval?: number;
  /** Persist queue to localStorage while offline. Default true. */
  offlineQueue?: boolean;
  /** Sampling 0..1. Events outside the sample are dropped. Default 1. */
  sampling?: number;
  /** Drop events whose `url` matches any entry. */
  ignoreUrls?: Array<string | RegExp>;
  /** Selectors that auto-track plugins should ignore. */
  ignoreSelectors?: string[];
  /** Static properties merged into every event. */
  globalContext?: Record<string, unknown>;
  /** Inactivity (ms) after which a new session starts. Default 30 min. */
  sessionTimeout?: number;
  /** Plugins to register on init. */
  plugins?: Plugin[];
  /** Optional fetch implementation override (SSR / tests). */
  fetchImpl?: typeof fetch;
  /** Disable everything — useful for opt-out flows. */
  enabled?: boolean;
}

export type ResolvedConfig = Required<
  Omit<ObserveConfig, "key" | "release" | "fetchImpl" | "plugins" | "ignoreUrls" | "ignoreSelectors" | "globalContext">
> & {
  release?: string;
  fetchImpl?: typeof fetch;
  plugins: Plugin[];
  ignoreUrls: Array<string | RegExp>;
  ignoreSelectors: string[];
  globalContext: Record<string, unknown>;
};

/* -------------------------------- Events -------------------------------- */

export type EventLevel = "debug" | "info" | "warn" | "error" | "fatal";

export interface DeviceInfo {
  browser: string;
  browserVersion: string;
  os: string;
  osVersion: string;
  device: "desktop" | "mobile" | "tablet" | "bot" | "unknown";
  screen: { width: number; height: number; dpr: number };
  language: string;
  timezone: string;
  userAgent: string;
}

export interface UtmParams {
  source?: string;
  medium?: string;
  campaign?: string;
  term?: string;
  content?: string;
}

export interface ObserveEvent {
  /** Unique per-event UUID. */
  eventId: string;
  /** Event name. e.g. "page", "track", "identify", "error". */
  eventName: string;
  /** Event type bucket used by ingestion routing. */
  type: "page" | "track" | "identify" | "alias" | "group" | "error" | "message";
  /** ISO-8601 timestamp. */
  timestamp: string;
  /** Epoch ms for client clock. */
  sentAt: number;
  /** Visitor / session / device identifiers. */
  sessionId: string;
  visitorId: string;
  deviceId: string;
  /** Identified user, if any. */
  userId?: string;
  /** Project tracking key. */
  projectKey: string;
  /** Environment slug. */
  environment: string;
  /** Release / version. */
  release?: string;
  /** URL context. */
  url: string;
  path: string;
  referrer: string;
  /** UTM context captured at session start. */
  utm?: UtmParams;
  /** Device/browser/OS info. */
  device: DeviceInfo;
  /** Severity for messages/errors. */
  level?: EventLevel;
  /** Free-form per-event metadata. */
  metadata?: Record<string, unknown>;
  /** Custom user-supplied properties. */
  properties?: Record<string, unknown>;
  /** SDK self-describing tag for compatibility. */
  sdk: { name: string; version: string; api: string };
}

/* ------------------------------- Identity ------------------------------- */

export interface Identity {
  visitorId: string;
  deviceId: string;
  sessionId: string;
  sessionStartedAt: number;
  userId?: string;
  userTraits?: Record<string, unknown>;
  groupId?: string;
  groupTraits?: Record<string, unknown>;
}

/* -------------------------------- Plugins ------------------------------- */

export type PluginHook =
  | "init"
  | "event"
  | "beforeSend"
  | "page"
  | "identify"
  | "flush"
  | "shutdown";

export interface PluginContext {
  /** Resolved, frozen config. */
  readonly config: ResolvedConfig;
  /** Read-only identity snapshot helper. */
  getIdentity: () => Identity;
  /** Enqueue an event from inside a plugin. */
  enqueue: (event: Partial<ObserveEvent> & { eventName: string; type: ObserveEvent["type"] }) => void;
  /** Subscribe to an internal hook. Returns an unsubscribe fn. */
  on: <T = unknown>(hook: PluginHook, fn: (payload: T) => void) => () => void;
  /** Logger gated by debug mode. */
  logger: Logger;
}

export interface Plugin {
  /** Globally unique slug. */
  name: string;
  /** Optional semver of the plugin. */
  version?: string;
  /** Called once during Observe.init. Return an optional teardown fn. */
  setup: (ctx: PluginContext) => void | (() => void) | Promise<void | (() => void)>;
}

/* -------------------------------- Logger -------------------------------- */

export interface Logger {
  debug: (...args: unknown[]) => void;
  info: (...args: unknown[]) => void;
  warn: (...args: unknown[]) => void;
  error: (...args: unknown[]) => void;
}
