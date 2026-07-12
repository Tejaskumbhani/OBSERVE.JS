import { z } from "zod";
import {
  EVENT_CATEGORIES,
  SCHEMA_VERSION,
  type BaseEvent,
  type IngestRejectionCode,
} from "@observejs/types";
import { LIMITS, RESERVED_PROPERTY_KEYS, KIND_TO_CATEGORY } from "./constants";

/* -----------------------------------------------------------------------
 * Primitive helpers
 * --------------------------------------------------------------------- */

const safeString = (max: number) => z.string().max(max);
const optString  = (max: number) => z.string().max(max).optional();

const jsonScalar = z.union([z.string(), z.number(), z.boolean(), z.null()]);
const jsonValue: z.ZodType<unknown> = z.lazy(() =>
  z.union([jsonScalar, z.array(jsonValue), z.record(jsonValue)]),
);
const jsonObject = z.record(jsonValue);

/* -----------------------------------------------------------------------
 * Base event schema — every plugin must produce events that pass this.
 * --------------------------------------------------------------------- */

export const baseEventSchema = z.object({
  eventId: z.string().min(8).max(128),
  eventName: safeString(LIMITS.MAX_EVENT_NAME_LENGTH),
  eventType: safeString(64).default("track"),
  eventCategory: z.enum(EVENT_CATEGORIES).optional(),

  schemaVersion: z.number().int().min(1).max(SCHEMA_VERSION + 10).default(SCHEMA_VERSION),
  sdkName: optString(128),
  sdkVersion: optString(32),
  apiVersion: optString(8),

  timestamp: z.string().datetime().optional(),
  sentAt: z.number().int().optional(),

  sessionId: safeString(128),
  visitorId: safeString(128),
  deviceId: safeString(128),
  userId: optString(256),

  projectKey: optString(128),                       // server fills from header if absent
  workspaceId: optString(128),
  environment: safeString(64).default("production"),
  release: optString(64),

  page: optString(512),
  url: optString(LIMITS.MAX_URL_LENGTH),
  path: optString(LIMITS.MAX_URL_LENGTH),
  referrer: optString(LIMITS.MAX_URL_LENGTH),

  browser: optString(64),
  browserVersion: optString(64),
  os: optString(64),
  osVersion: optString(64),
  // Legacy SDK sends `device` as a nested object { browser, os, device: "desktop", ... }.
  // Unwrap it to the string form before enum validation; `normalizeEvent` re-hydrates
  // the browser/os/etc. fields onto the root afterward.
  device: z
    .preprocess((v) => {
      if (v && typeof v === "object" && !Array.isArray(v)) {
        const nested = (v as { device?: unknown }).device;
        return typeof nested === "string" ? nested : undefined;
      }
      return v;
    }, z.enum(["desktop", "mobile", "tablet", "bot", "unknown"]).optional())
    .optional(),
  language: optString(32),
  timezone: optString(64),

  level: z.enum(["debug", "info", "warn", "error", "fatal"]).optional(),

  // The legacy SDK nests browser/device under `device` and `sdk`. Accept both.
  sdk: z.object({ name: z.string(), version: z.string(), api: z.string() }).partial().optional(),
  metadata: jsonObject.optional(),
  properties: jsonObject.optional(),
});

export const ingestRequestSchema = z.object({
  events: z.array(baseEventSchema).min(1).max(LIMITS.MAX_BATCH_EVENTS),
  batchId: optString(128),
});

/* -----------------------------------------------------------------------
 * Validation result type
 * --------------------------------------------------------------------- */

export interface EventValidationResult {
  valid: boolean;
  event?: BaseEvent;
  code?: IngestRejectionCode;
  message?: string;
}

/**
 * Validate a single event with all the extra semantic rules that Zod can't
 * express well (clock skew, payload size, reserved keys).
 */
export function validateEvent(input: unknown, opts: { now?: number } = {}): EventValidationResult {
  const parsed = baseEventSchema.safeParse(input);
  if (!parsed.success) {
    return {
      valid: false,
      code: "payload_invalid",
      message: parsed.error.issues[0]?.message ?? "invalid event",
    };
  }
  const e = parsed.data as unknown as BaseEvent;

  // Strip reserved keys from properties (don't let plugins shadow them).
  if (e.properties) {
    for (const k of Object.keys(e.properties)) {
      if (RESERVED_PROPERTY_KEYS.has(k)) delete (e.properties as Record<string, unknown>)[k];
    }
    const propsBytes = byteLengthOfJson(e.properties);
    if (propsBytes > LIMITS.MAX_PROPERTIES_BYTES) {
      return { valid: false, code: "payload_too_large", message: `properties exceed ${LIMITS.MAX_PROPERTIES_BYTES} bytes` };
    }
  }

  // Schema version bounds
  if (e.schemaVersion > SCHEMA_VERSION + 1) {
    return { valid: false, code: "schema_too_new", message: `schemaVersion ${e.schemaVersion} not supported` };
  }
  if (e.schemaVersion < 1) {
    return { valid: false, code: "schema_too_old", message: `schemaVersion ${e.schemaVersion} unsupported` };
  }

  // Clock skew / age
  const now = opts.now ?? Date.now();
  if (e.timestamp) {
    const tsMs = Date.parse(e.timestamp);
    if (Number.isFinite(tsMs)) {
      if (Math.abs(now - tsMs) > LIMITS.MAX_CLOCK_SKEW_MS && tsMs > now) {
        return { valid: false, code: "payload_invalid", message: "timestamp too far in the future" };
      }
      if (now - tsMs > LIMITS.MAX_EVENT_AGE_MS) {
        return { valid: false, code: "payload_invalid", message: "event older than retention window" };
      }
    }
  } else {
    e.timestamp = new Date(now).toISOString();
  }

  // Backfill category from eventType if not supplied.
  if (!e.eventCategory) {
    const cat = (KIND_TO_CATEGORY as Record<string, string>)[e.eventType as string];
    e.eventCategory = (cat as BaseEvent["eventCategory"]) ?? "custom";
  }

  return { valid: true, event: e };
}

export function validatePayloadSize(raw: string): EventValidationResult {
  // string.length is char count, not bytes — accurate enough as an upper bound for JSON.
  if (raw.length > LIMITS.MAX_PAYLOAD_BYTES * 2) {
    return { valid: false, code: "payload_too_large", message: "payload too large" };
  }
  return { valid: true };
}

function byteLengthOfJson(v: unknown): number {
  try {
    return JSON.stringify(v).length;
  } catch {
    return Number.MAX_SAFE_INTEGER;
  }
}
