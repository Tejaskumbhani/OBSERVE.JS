/**
 * Analytics Worker — subscribes to `events.processed` on the internal
 * event bus and updates every analytics aggregate.
 *
 * Independent from the persist worker so future workers (Replay,
 * Errors, Network, Performance, AI) can subscribe to the same bus
 * without touching this file.
 */

import type { Worker, WorkerHandlerContext } from "@observejs/types";
import { eventBus, type ProcessedBatch } from "./event-bus";
import { upsertSessions } from "./session-engine";
import { upsertVisitors } from "./visitor-engine";
import { aggregatePageviews } from "./aggregation";
import { writeDeadLetter } from "../ingestion/storage";
import { supabaseAdmin } from "@/integrations/supabase/client.server";

export const analyticsWorker: Worker<ProcessedBatch> = {
  name: "analytics-aggregator",
  async handle(batch: ProcessedBatch, _ctx: WorkerHandlerContext): Promise<void> {
    if (!batch.events.length) return;

    // Pre-batch snapshots so session-engine and visitor-engine see the
    // same "before" state. Without this, whichever engine runs first
    // races the other.
    const visitorIds = [...new Set(batch.events.map((e) => e.visitorId).filter(Boolean))];
    const sessionIds = [...new Set(batch.events.map((e) => e.sessionId).filter(Boolean))];

    const [{ data: knownV }, { data: knownS }] = await Promise.all([
      supabaseAdmin.from("analytics_visitors" as never).select("visitor_id")
        .eq("site_id", batch.siteId as never).in("visitor_id", visitorIds as never),
      supabaseAdmin.from("analytics_sessions" as never).select("session_id")
        .eq("site_id", batch.siteId as never).in("session_id", sessionIds as never),
    ]);
    const knownVisitors = new Set(((knownV as Array<{ visitor_id: string }> | null) ?? []).map((r) => r.visitor_id));
    const knownSessions = new Set(((knownS as Array<{ session_id: string }> | null) ?? []).map((r) => r.session_id));

    await Promise.all([
      upsertSessions(batch.siteId, batch.events, knownVisitors),
      upsertVisitors(batch.siteId, batch.events, knownSessions),
      aggregatePageviews(batch.siteId, batch.events),
    ]);
  },
};

let registered = false;

/**
 * Wire the Analytics Worker into the event bus. Idempotent — safe to
 * call from multiple entry points (route handler, tests). Future
 * workers register the same way.
 */
export function registerAnalyticsWorker(): void {
  if (registered) return;
  registered = true;
  eventBus.subscribe("events.processed", async (batch) => {
    try {
      await analyticsWorker.handle(batch, { attempt: 1, enqueuedAt: Date.now() });
    } catch (err) {
      await writeDeadLetter("analytics", (err as Error).message, batch, err);
    }
  });
}
