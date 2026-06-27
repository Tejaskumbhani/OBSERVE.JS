import type { Logger, ObserveEvent, ResolvedConfig } from "../types";
import type { Transport } from "../transport/transport";
import { local } from "../utils/storage";

const OFFLINE_KEY = "obs.q";
const MAX_OFFLINE_EVENTS = 500;
const MAX_RETRIES = 5;

export class EventQueue {
  private buffer: ObserveEvent[] = [];
  private timer: ReturnType<typeof setInterval> | null = null;
  private inflight = false;
  private retryCount = 0;
  private destroyed = false;

  constructor(
    private config: ResolvedConfig,
    private transport: Transport,
    private logger: Logger,
  ) {
    if (config.offlineQueue) this.restoreOffline();
    this.startTimer();
  }

  enqueue(event: ObserveEvent): void {
    if (this.destroyed) return;
    this.buffer.push(event);
    this.logger.debug("enqueued", event.eventName, "(buffer:", this.buffer.length, ")");
    if (this.buffer.length >= this.config.batchSize) {
      void this.flush();
    } else if (this.config.offlineQueue) {
      this.persistOffline();
    }
  }

  /** Force-flush. Resolves once the in-flight batch settles. */
  async flush(opts: { final?: boolean } = {}): Promise<void> {
    if (this.destroyed && !opts.final) return;
    if (this.inflight) return;
    if (this.buffer.length === 0) return;

    const batch = this.buffer.splice(0, this.buffer.length);

    // Final flush during unload — prefer beacon, it is more likely to deliver.
    if (opts.final) {
      const sent = this.transport.sendBeacon(batch);
      if (sent) {
        this.clearOffline();
        return;
      }
    }

    this.inflight = true;
    const res = await this.transport.send(batch);
    this.inflight = false;

    if (res.ok) {
      this.retryCount = 0;
      this.clearOffline();
      return;
    }

    if (res.retriable && this.retryCount < MAX_RETRIES) {
      this.retryCount += 1;
      // Put events back at the head and back off exponentially.
      this.buffer.unshift(...batch);
      if (this.config.offlineQueue) this.persistOffline();
      const backoff = Math.min(30_000, 500 * 2 ** this.retryCount);
      this.logger.warn(`send failed (status ${res.status}), retrying in ${backoff}ms`);
      setTimeout(() => void this.flush(), backoff);
      return;
    }

    // Permanent failure (4xx other than 408/429). Drop to avoid poison-batch loops.
    this.logger.warn(`dropping ${batch.length} event(s) after permanent failure (status ${res.status})`);
    this.retryCount = 0;
    this.clearOffline();
  }

  startTimer(): void {
    if (this.timer) return;
    this.timer = setInterval(() => {
      void this.flush();
    }, this.config.flushInterval);
  }

  stopTimer(): void {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }

  /** Flush + clear timer. Called from Observe.shutdown(). */
  async destroy(): Promise<void> {
    this.destroyed = true;
    this.stopTimer();
    await this.flush({ final: true });
  }

  size(): number {
    return this.buffer.length;
  }

  /* ------------------------------ offline ------------------------------ */

  private persistOffline(): void {
    try {
      const slice = this.buffer.slice(-MAX_OFFLINE_EVENTS);
      local.set(OFFLINE_KEY, JSON.stringify(slice));
    } catch {
      /* localStorage may be full or unavailable */
    }
  }

  private restoreOffline(): void {
    const raw = local.get(OFFLINE_KEY);
    if (!raw) return;
    try {
      const events = JSON.parse(raw) as ObserveEvent[];
      if (Array.isArray(events) && events.length) {
        this.buffer.push(...events.slice(-MAX_OFFLINE_EVENTS));
        this.logger.debug("restored", events.length, "offline events");
      }
    } catch {
      /* ignore */
    }
  }

  private clearOffline(): void {
    if (!this.config.offlineQueue) return;
    if (this.buffer.length === 0) local.del(OFFLINE_KEY);
    else this.persistOffline();
  }
}
