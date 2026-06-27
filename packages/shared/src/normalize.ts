import type { BaseEvent, EventCategory } from "@observejs/types";
import { KIND_TO_CATEGORY } from "./constants";

/**
 * Normalize a validated event into the canonical shape that the worker
 * pipeline and `raw_events` table expect. Idempotent — running it twice
 * yields the same result.
 *
 * - Lowercases environment.
 * - Truncates the URL/path/referrer to safe lengths.
 * - Fills `eventCategory` from `eventType` when missing.
 * - Flattens the legacy SDK `device`/`sdk` sub-objects onto the root.
 */
export function normalizeEvent(input: BaseEvent & { device?: unknown; sdk?: unknown }): BaseEvent {
  const e: BaseEvent = { ...input };

  // Legacy SDK shape compatibility (browser-sdk 0.1.0 nests these)
  const legacyDevice = input.device as
    | { browser?: string; browserVersion?: string; os?: string; osVersion?: string; device?: BaseEvent["device"]; language?: string; timezone?: string; userAgent?: string; screen?: unknown }
    | undefined;
  if (legacyDevice && typeof legacyDevice === "object" && "browser" in legacyDevice) {
    e.browser ??= legacyDevice.browser;
    e.browserVersion ??= legacyDevice.browserVersion;
    e.os ??= legacyDevice.os;
    e.osVersion ??= legacyDevice.osVersion;
    e.device = (legacyDevice.device as BaseEvent["device"]) ?? e.device;
    e.language ??= legacyDevice.language;
    e.timezone ??= legacyDevice.timezone;
  } else if (typeof input.device === "string") {
    e.device = input.device as BaseEvent["device"];
  }

  const legacySdk = input.sdk as { name?: string; version?: string; api?: string } | undefined;
  if (legacySdk && typeof legacySdk === "object") {
    if (legacySdk.name && !e.sdkName) e.sdkName = legacySdk.name;
    if (legacySdk.version && !e.sdkVersion) e.sdkVersion = legacySdk.version;
    if (legacySdk.api && !e.apiVersion) e.apiVersion = legacySdk.api;
  }

  e.environment = (e.environment || "production").toLowerCase();

  if (!e.eventCategory) {
    const cat = (KIND_TO_CATEGORY as Record<string, EventCategory>)[e.eventType as string];
    e.eventCategory = cat ?? "custom";
  }

  // Trim oversized strings (defense in depth — validator already enforces).
  e.url      = trunc(e.url, 2048);
  e.path     = trunc(e.path, 2048);
  e.referrer = trunc(e.referrer, 2048);
  e.page     = trunc(e.page, 512);

  return e;
}

function trunc(s: string | undefined, max: number): string | undefined {
  if (!s) return s;
  return s.length > max ? s.slice(0, max) : s;
}

/**
 * Hash an IP address with a per-day salt so analytics can de-dupe visitors
 * without ever persisting the raw IP. Uses SubtleCrypto when available
 * (Workers, modern Node), with a non-crypto fallback for legacy runtimes.
 */
export async function hashIp(ip: string | null | undefined, salt: string): Promise<string | null> {
  if (!ip) return null;
  const input = `${salt}:${ip}`;
  const g = globalThis as { crypto?: Crypto };
  if (g.crypto?.subtle) {
    const buf = await g.crypto.subtle.digest("SHA-256", new TextEncoder().encode(input));
    const bytes = new Uint8Array(buf);
    let hex = "";
    for (let i = 0; i < bytes.length; i++) hex += bytes[i].toString(16).padStart(2, "0");
    return hex.slice(0, 32); // 128 bits is plenty for visitor bucketing
  }
  // Fallback (FNV-1a 64-bit hex) — only hit on very old runtimes.
  let h = 0xcbf29ce484222325n;
  for (let i = 0; i < input.length; i++) {
    h ^= BigInt(input.charCodeAt(i));
    h = (h * 0x100000001b3n) & 0xffffffffffffffffn;
  }
  return h.toString(16).padStart(16, "0");
}

/** Today's UTC date as YYYY-MM-DD; used as the IP-hash salt. */
export function todayUtcSalt(now: Date = new Date()): string {
  return now.toISOString().slice(0, 10);
}
