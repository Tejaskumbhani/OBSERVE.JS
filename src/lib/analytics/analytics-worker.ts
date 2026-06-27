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

export const analyticsWorker: Worker<ProcessedBatch> = {
  name: "analytics-aggregator",
  async handle(batch: ProcessedBatch, _ctx: WorkerHandlerContext): Promise<void> {
    if (!batch.events.length) return;
    // Sessions must run BEFORE visitors so visitor's total_sessions can
    // diff against the now-current analytics_sessions rows.
    await upsertSessions(batch.siteId, batch.events);
    await upsertVisitors(batch.siteId, batch.events);
    await aggregatePageviews(batch.siteId, batch.events);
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
