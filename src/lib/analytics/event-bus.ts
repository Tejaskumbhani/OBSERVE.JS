/**
 * Internal Event Bus.
 *
 * The pipeline publishes processed event batches here after the
 * persistWorker has stored them in raw_events. Workers (Analytics,
 * Replay, Errors, Network, Performance, AI) subscribe to topics
 * independently — no worker knows about any other.
 *
 * Implementation is intentionally trivial (in-memory pub/sub) so the
 * same interface can later be swapped for Redis Streams, NATS, or
 * Cloudflare Queues without changing publishers or subscribers.
 */

import type { EnrichedEvent } from "../ingestion/enrich";

export type BusTopic =
  | "events.processed"   // every accepted event
  | "events.navigation"
  | "events.session"
  | "events.error"
  | "events.network"
  | "events.replay"
  | "events.performance"
  | "events.custom";

export interface ProcessedBatch {
  siteId: string;
  teamId: string;
  events: EnrichedEvent[];
}

type Handler = (batch: ProcessedBatch) => void | Promise<void>;

class EventBus {
  private subs = new Map<BusTopic, Set<Handler>>();

  subscribe(topic: BusTopic, handler: Handler): () => void {
    if (!this.subs.has(topic)) this.subs.set(topic, new Set());
    this.subs.get(topic)!.add(handler);
    return () => this.subs.get(topic)?.delete(handler);
  }

  async publish(topic: BusTopic, batch: ProcessedBatch): Promise<void> {
    const handlers = this.subs.get(topic);
    if (!handlers || handlers.size === 0) return;
    // Fan out — never let one failing subscriber break others.
    await Promise.allSettled([...handlers].map((h) => Promise.resolve(h(batch))));
  }

  /** Convenience: publish to `events.processed` AND every category topic. */
  async publishProcessed(batch: ProcessedBatch): Promise<void> {
    await this.publish("events.processed", batch);
    // Group events by category once and dispatch to category-specific topics.
    const byCat = new Map<string, ProcessedBatch>();
    for (const e of batch.events) {
      const topic = `events.${e.eventCategory}` as BusTopic;
      if (!byCat.has(topic)) byCat.set(topic, { siteId: batch.siteId, teamId: batch.teamId, events: [] });
      byCat.get(topic)!.events.push(e);
    }
    await Promise.allSettled(
      [...byCat.entries()].map(([topic, b]) => this.publish(topic as BusTopic, b)),
    );
  }
}

export const eventBus = new EventBus();
