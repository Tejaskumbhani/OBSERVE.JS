/**
 * Storage worker — turns enriched events into rows in `raw_events`.
 *
 * The Worker contract is intentionally generic so future workers
 * (Replay, Errors, Network, Performance, AI) can plug into the same
 * pipeline without changes here.
 */

import type { Worker, WorkerHandlerContext } from "@observejs/types";
import type { EnrichedEvent } from "./enrich";

export interface PersistJob {
  siteId: string;
  teamId: string;
  events: EnrichedEvent[];
}

export const persistWorker: Worker<PersistJob> = {
  name: "raw-events-persist",
  async handle(job: PersistJob, _ctx: WorkerHandlerContext): Promise<void> {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const rows = job.events.map((e) => ({
      event_id: e.eventId,
      site_id: job.siteId,
      team_id: job.teamId,
      environment: e.environment,
      schema_version: e.schemaVersion ?? 1,
      sdk_name: e.sdkName ?? null,
      sdk_version: e.sdkVersion ?? null,
      api_version: e.apiVersion ?? "v1",

      event_type: e.eventType ?? "track",
      event_category: e.eventCategory ?? "custom",
      event_name: e.eventName,

      session_id: e.sessionId,
      visitor_id: e.visitorId,
      device_id: e.deviceId,
      user_id: e.userId ?? null,

      url: e.url ?? null,
      path: e.path ?? null,
      referrer: e.referrer ?? null,
      page_title: e.page ?? null,

      browser: e.browser ?? null,
      browser_version: e.browserVersion ?? null,
      os: e.os ?? null,
      os_version: e.osVersion ?? null,
      device: e.device ?? null,
      language: e.language ?? null,
      timezone: e.timezone ?? null,

      country: e.country ?? null,
      region: e.region ?? null,
      ip_hash: e.ipHash ?? null,
      user_agent: e.userAgent ?? null,

      level: e.level ?? null,
      metadata: (e.metadata ?? {}) as Record<string, unknown>,
      properties: (e.properties ?? {}) as Record<string, unknown>,

      event_ts: e.timestamp ?? new Date().toISOString(),
    }));

    // Idempotent insert via the (site_id, event_id) unique constraint.
    const { error } = await supabaseAdmin
      .from("raw_events" as never)
      .upsert(rows as never, { onConflict: "site_id,event_id", ignoreDuplicates: true });

    if (error) {
      // Re-throw so the queue can nack/retry. Worker writes a DLQ row only
      // after max attempts.
      throw new Error(`raw_events insert failed: ${error.message}`);
    }
  },
};

/** Persist a dead-letter record for failed jobs. */
export async function writeDeadLetter(stage: string, reason: string, payload: unknown, error?: unknown): Promise<void> {
  try {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    await supabaseAdmin.from("ingestion_dlq" as never).insert({
      stage,
      reason,
      payload: payload as never,
      error: (error ? { message: (error as Error).message } : null) as never,
    } as never);
  } catch {
    // Last resort — DLQ itself failed. Swallow so the worker stays alive.
  }
}

/** Per-minute ingestion metrics rollup (best-effort upsert). */
export async function recordMetrics(input: {
  siteId: string | null;
  received: number;
  accepted: number;
  rejected: number;
  duplicates: number;
  validationErrors: number;
  latencyMs: number;
}): Promise<void> {
  try {
    const bucket = new Date();
    bucket.setSeconds(0, 0);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    // Read–increment–write is cheap at our scale and lets us avoid Postgres triggers.
    const { data: existing } = await supabaseAdmin
      .from("ingestion_metrics" as never)
      .select("*")
      .eq("site_id", input.siteId as never)
      .eq("bucket_ts", bucket.toISOString() as never)
      .maybeSingle();

    const prev = (existing as {
      received?: number; accepted?: number; rejected?: number;
      validation_errors?: number; duplicates?: number; avg_latency_ms?: number;
    } | null) ?? null;

    const totalReceived = (prev?.received ?? 0) + input.received;
    const blendedLatency =
      prev && prev.avg_latency_ms != null && totalReceived > 0
        ? ((prev.avg_latency_ms * (prev.received ?? 0)) + input.latencyMs * input.received) / totalReceived
        : input.latencyMs;

    await supabaseAdmin.from("ingestion_metrics" as never).upsert(
      {
        site_id: input.siteId,
        bucket_ts: bucket.toISOString(),
        received: totalReceived,
        accepted: (prev?.accepted ?? 0) + input.accepted,
        rejected: (prev?.rejected ?? 0) + input.rejected,
        duplicates: (prev?.duplicates ?? 0) + input.duplicates,
        validation_errors: (prev?.validation_errors ?? 0) + input.validationErrors,
        avg_latency_ms: blendedLatency,
      } as never,
      { onConflict: "site_id,bucket_ts" },
    );
  } catch {
    /* metrics must never break ingestion */
  }
}
