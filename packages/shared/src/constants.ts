/**
 * Constants shared between the SDK, plugins, and the ingestion server.
 * Anything that would otherwise drift between client and server lives here.
 */

export const INGEST_PATH = "/api/public/v1/ingest" as const;
export const HEALTH_PATH = "/api/public/v1/health" as const;

/** Hard limits enforced by the server and respected by the client. */
export const LIMITS = {
  MAX_BATCH_EVENTS: 250,
  MAX_PAYLOAD_BYTES: 1_000_000,            // 1 MB
  MAX_PROPERTIES_BYTES: 64 * 1024,         // 64 KB JSON per event
  MAX_STRING_LENGTH: 8 * 1024,             // any single string field
  MAX_URL_LENGTH: 2048,
  MAX_EVENT_NAME_LENGTH: 128,
  /** Reject events with a client timestamp more than this far from now. */
  MAX_CLOCK_SKEW_MS: 24 * 60 * 60 * 1000,  // 1 day
  /** Reject batches whose oldest event is older than this. */
  MAX_EVENT_AGE_MS: 7 * 24 * 60 * 60 * 1000, // 7 days
} as const;

/**
 * Reserved property keys. Plugins must NOT shadow these in `properties`.
 * The validator strips them automatically.
 */
export const RESERVED_PROPERTY_KEYS = new Set<string>([
  "eventId", "eventName", "eventType", "eventCategory",
  "sessionId", "visitorId", "deviceId", "userId",
  "projectKey", "workspaceId", "environment",
  "schemaVersion", "sdkVersion", "sdkName", "apiVersion",
  "timestamp", "sentAt", "url", "path", "referrer",
  "browser", "browserVersion", "os", "osVersion",
  "device", "language", "timezone", "level",
  "ipHash", "country", "region",
]);

/** Headers used on the wire. Kept in sync with the SDK Transport. */
export const HEADERS = {
  API_KEY: "x-observe-key",
  SDK: "x-observe-sdk",
  ENV: "x-observe-env",
  SCHEMA: "x-observe-schema",
  BATCH_ID: "x-observe-batch-id",
} as const;

/** Mapping from SDK event kind → standard category, used when the client
 *  doesn't supply `eventCategory`. */
export const KIND_TO_CATEGORY = {
  page: "navigation",
  track: "interaction",
  identify: "session",
  alias: "session",
  group: "session",
  error: "error",
  message: "system",
} as const;
