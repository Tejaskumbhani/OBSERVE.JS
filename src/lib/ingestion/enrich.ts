/**
 * Server-side enrichment. Today we add IP hash + a placeholder for geo;
 * future workers extend this without changing the contract.
 */

import type { BaseEvent } from "@observejs/types";
import { hashIp, todayUtcSalt } from "@observejs/shared";

export interface EnrichmentContext {
  /** Client IP from request headers (CF-Connecting-IP / X-Forwarded-For). */
  ip?: string | null;
  /** User-Agent from the request. */
  userAgent?: string | null;
  /** Country / region from edge headers, when available. */
  country?: string | null;
  region?: string | null;
}

export interface EnrichedEvent extends BaseEvent {
  country?: string;
  region?: string;
  ipHash?: string;
  userAgent?: string;
}

export async function enrichEvent(
  event: BaseEvent,
  ctx: EnrichmentContext,
): Promise<EnrichedEvent> {
  const salt = todayUtcSalt();
  const ipHash = ctx.ip ? await hashIp(ctx.ip, salt) : null;
  return {
    ...event,
    country: ctx.country ?? undefined,
    region: ctx.region ?? undefined,
    ipHash: ipHash ?? undefined,
    userAgent: ctx.userAgent ?? undefined,
  };
}

/** Pull edge headers from the request (works on Cloudflare Workers). */
export function readEdgeContext(request: Request): EnrichmentContext {
  const h = request.headers;
  const ip =
    h.get("cf-connecting-ip") ??
    h.get("x-real-ip") ??
    (h.get("x-forwarded-for")?.split(",")[0]?.trim() ?? null);
  return {
    ip,
    userAgent: h.get("user-agent"),
    country: h.get("cf-ipcountry"),
    region: h.get("cf-region"),
  };
}
