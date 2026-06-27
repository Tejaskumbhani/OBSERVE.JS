/**
 * Tiny in-memory FIFO queue with retry semantics. Implements the shared
 * `Queue<T>` contract so the pipeline can be ported to Redis / Kafka / SQS
 * without touching the workers.
 *
 * For the Worker runtime we use a single in-process queue. In a future phase
 * this is swapped for a Cloudflare Queue / KV-backed implementation and the
 * import in `pipeline.ts` is the only line that has to change.
 */

import type { Queue, QueueMessage } from "@observejs/types";

export interface InMemoryQueueOptions {
  maxAttempts?: number;
  /** Called when a message exceeds maxAttempts. */
  onDeadLetter?: (msg: QueueMessage<unknown>, reason: string) => void | Promise<void>;
}

export class InMemoryQueue<T> implements Queue<T> {
  private items: QueueMessage<T>[] = [];
  private inFlight = new Map<string, QueueMessage<T>>();
  private seq = 0;
  private maxAttempts: number;
  private onDeadLetter?: InMemoryQueueOptions["onDeadLetter"];

  constructor(opts: InMemoryQueueOptions = {}) {
    this.maxAttempts = opts.maxAttempts ?? 5;
    this.onDeadLetter = opts.onDeadLetter;
  }

  enqueue(payload: T): void {
    this.items.push({
      id: `q_${Date.now().toString(36)}_${(this.seq++).toString(36)}`,
      attempts: 0,
      enqueuedAt: Date.now(),
      payload,
    });
  }

  dequeueBatch(max: number): QueueMessage<T>[] {
    const batch = this.items.splice(0, Math.max(1, max));
    for (const m of batch) this.inFlight.set(m.id, m);
    return batch;
  }

  ack(id: string): void {
    this.inFlight.delete(id);
  }

  async nack(id: string, opts: { requeue?: boolean; reason?: string } = {}): Promise<void> {
    const msg = this.inFlight.get(id);
    if (!msg) return;
    this.inFlight.delete(id);
    msg.attempts += 1;
    if (opts.requeue !== false && msg.attempts < this.maxAttempts) {
      // Exponential backoff (best-effort in-memory): tail of the queue suffices.
      this.items.push(msg);
    } else if (this.onDeadLetter) {
      await this.onDeadLetter(msg as QueueMessage<unknown>, opts.reason ?? "max_attempts");
    }
  }

  size(): number {
    return this.items.length;
  }

  inFlightSize(): number {
    return this.inFlight.size;
  }
}
