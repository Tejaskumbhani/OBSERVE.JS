/**
 * @observejs/types
 *
 * The single source of truth for every contract used by:
 *   - the Browser SDK (@observejs/browser)
 *   - every official plugin (@observejs/plugin-*)
 *   - every framework wrapper (@observejs/{react,nextjs,vue,angular,node})
 *   - the Ingestion API (server side)
 *
 * No runtime code lives here — only types & enums (string unions). Importing
 * this package is zero-cost at runtime.
 */

/* =========================================================================
 * Versioning
 * ========================================================================= */

/** Current shared event schema version. Bump for breaking schema changes. */
export const SCHEMA_VERSION = 1 as const;
/** Current ingestion API version. Reflected in /v1/ingest. */
export const API_VERSION = "v1" as const;
export type ApiVersion = typeof API_VERSION;

/* =========================================================================
 * Event categories & types
 * ========================================================================= */

export const EVENT_CATEGORIES = [
  "interaction",
  "navigation",
  "performance",
  "network",
  "error",
  "replay",
  "heatmap",
  "session",
  "feature",
  "system",
  "custom",
] as const;

export type EventCategory = (typeof EVENT_CATEGORIES)[number];

/** Top-level event family used by ingestion routing. */
export type EventKind = "page" | "track" | "identify" | "alias" | "group" | "error" | "message";

export type EventLevel = "debug" | "info" | "warn" | "error" | "fatal";

export type DeviceClass = "desktop" | "mobile" | "tablet" | "bot" | "unknown";

/* =========================================================================
 * Base event contract — every plugin MUST extend this. No duplication allowed.
 * ========================================================================= */

export interface BaseEvent {
  /** Client UUID; used for server-side dedupe. */
  eventId: string;
  /** Event name namespaced with `$` for SDK-emitted events. */
  eventName: string;
  /** Bucket used by ingestion routing. */
  eventType: EventKind | string;
  /** Standardised category. */
  eventCategory: EventCategory;

  /** Versioning */
  schemaVersion: number;
  sdkName: string;
  sdkVersion: string;
  apiVersion: ApiVersion | string;

  /** Timing */
  timestamp: string;      // ISO-8601 client clock
  sentAt?: number;        // epoch ms client clock

  /** Identity */
  sessionId: string;
  visitorId: string;
  deviceId: string;
  userId?: string;

  /** Tenancy */
  projectKey: string;
  /** Resolved server-side; not required from clients. */
  workspaceId?: string;
  environment: string;
  release?: string;

  /** Page / URL context */
  page?: string;          // document.title
  url?: string;
  path?: string;
  referrer?: string;

  /** Device / browser */
  browser?: string;
  browserVersion?: string;
  os?: string;
  osVersion?: string;
  device?: DeviceClass;
  language?: string;
  timezone?: string;

  /** Severity for messages/errors. */
  level?: EventLevel;

  /** Static context merged from globalContext / server-side enrichment. */
  metadata?: Record<string, unknown>;
  /** Per-event custom properties. */
  properties?: Record<string, unknown>;
}

/* =========================================================================
 * Per-category event shapes — plugin authors extend the base, never replace.
 * ========================================================================= */

export interface InteractionEvent extends BaseEvent { eventCategory: "interaction"; }
export interface NavigationEvent  extends BaseEvent { eventCategory: "navigation"; }
export interface SessionEvent     extends BaseEvent { eventCategory: "session"; }
export interface SystemEvent      extends BaseEvent { eventCategory: "system"; }
export interface FeatureEvent     extends BaseEvent { eventCategory: "feature"; }
export interface CustomEvent      extends BaseEvent { eventCategory: "custom"; }
export interface PerformanceEvent extends BaseEvent { eventCategory: "performance"; }
export interface NetworkEvent     extends BaseEvent { eventCategory: "network"; }
export interface ReplayEvent      extends BaseEvent { eventCategory: "replay"; }
export interface HeatmapEvent     extends BaseEvent { eventCategory: "heatmap"; }
export interface ErrorEvent       extends BaseEvent {
  eventCategory: "error";
  level: EventLevel;
  properties?: { name?: string; message?: string; stack?: string; [k: string]: unknown };
}

export type AnyEvent =
  | InteractionEvent | NavigationEvent | SessionEvent | SystemEvent
  | FeatureEvent | CustomEvent | PerformanceEvent | NetworkEvent
  | ReplayEvent | HeatmapEvent | ErrorEvent;

/* =========================================================================
 * Ingestion request / response
 * ========================================================================= */

export interface IngestRequest {
  events: BaseEvent[];
  /** Optional client-supplied batch id (debugging / dedupe). */
  batchId?: string;
}

export type IngestRejectionCode =
  | "missing_key"
  | "invalid_key"
  | "project_disabled"
  | "env_mismatch"
  | "schema_too_new"
  | "schema_too_old"
  | "payload_too_large"
  | "payload_invalid"
  | "rate_limited"
  | "internal_error";

export interface IngestResponse {
  accepted: number;
  rejected: number;
  duplicates: number;
  batchId?: string;
  errors?: Array<{ index: number; code: IngestRejectionCode; message: string }>;
}

/* =========================================================================
 * Plugin contract (mirrors @observejs/browser plugin shape, kept here so
 * non-browser packages can type-check plugins without importing the SDK).
 * ========================================================================= */

export type PluginHook =
  | "init" | "event" | "beforeSend" | "page"
  | "identify" | "flush" | "shutdown";

export interface PluginContract {
  name: string;
  version?: string;
  setup: (ctx: unknown) => void | (() => void) | Promise<void | (() => void)>;
}

/* =========================================================================
 * Queue & worker contracts (server side)
 * ========================================================================= */

export interface QueueMessage<T = unknown> {
  id: string;
  attempts: number;
  enqueuedAt: number;
  payload: T;
}

export interface Queue<T = unknown> {
  enqueue(payload: T): Promise<void> | void;
  dequeueBatch(max: number): Promise<QueueMessage<T>[]> | QueueMessage<T>[];
  ack(id: string): Promise<void> | void;
  nack(id: string, opts?: { requeue?: boolean; reason?: string }): Promise<void> | void;
  size(): Promise<number> | number;
}

export interface WorkerHandlerContext {
  attempt: number;
  enqueuedAt: number;
}

export interface Worker<T = unknown> {
  name: string;
  /** Process one queue message. Throw to nack/retry. */
  handle(payload: T, ctx: WorkerHandlerContext): Promise<void>;
}

/* =========================================================================
 * Transport contract (client-side; mirrored from SDK)
 * ========================================================================= */

export interface TransportResult {
  ok: boolean;
  status: number;
  retriable: boolean;
}

/* =========================================================================
 * Analytics aggregation
 * ========================================================================= */

export interface DailyPageviewRow {
  siteId: string;
  day: string;          // YYYY-MM-DD
  path: string;
  views: number;
  visitors: number;
}

export interface DailyVisitorRow {
  siteId: string;
  day: string;
  visitors: number;
  sessions: number;
  pageviews: number;
}
