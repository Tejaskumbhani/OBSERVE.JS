import type { Logger, ObserveEvent, ResolvedConfig } from "../types";
import { INGEST_API_VERSION, SDK_NAME, SDK_VERSION } from "../types";

export interface TransportResult {
  ok: boolean;
  status: number;
  retriable: boolean;
}

export class Transport {
  constructor(private config: ResolvedConfig, private logger: Logger) {}

  private endpoint(): string {
    return `${this.config.apiUrl}/${INGEST_API_VERSION}/ingest`;
  }

  private headers(): Record<string, string> {
    return {
      "content-type": "application/json",
      "x-observe-key": this.config.apiKey,
      "x-observe-sdk": `${SDK_NAME}@${SDK_VERSION}`,
      "x-observe-env": this.config.environment,
    };
  }

  /** Best-effort send during unload using sendBeacon. */
  sendBeacon(events: ObserveEvent[]): boolean {
    if (typeof navigator === "undefined" || typeof navigator.sendBeacon !== "function") return false;
    try {
      const blob = new Blob([JSON.stringify({ events })], { type: "application/json" });
      return navigator.sendBeacon(`${this.endpoint()}?key=${encodeURIComponent(this.config.apiKey)}`, blob);
    } catch (e) {
      this.logger.debug("beacon failed", e);
      return false;
    }
  }

  /** Standard fetch send with timeout. */
  async send(events: ObserveEvent[], { timeoutMs = 10_000 } = {}): Promise<TransportResult> {
    const f = this.config.fetchImpl ?? (typeof fetch !== "undefined" ? fetch : undefined);
    if (!f) return { ok: false, status: 0, retriable: true };

    const ctrl = typeof AbortController !== "undefined" ? new AbortController() : undefined;
    const timer = ctrl ? setTimeout(() => ctrl.abort(), timeoutMs) : undefined;
    try {
      const res = await f(this.endpoint(), {
        method: "POST",
        headers: this.headers(),
        body: JSON.stringify({ events }),
        keepalive: true,
        signal: ctrl?.signal,
      });
      const retriable = res.status === 0 || res.status === 408 || res.status === 429 || res.status >= 500;
      return { ok: res.ok, status: res.status, retriable };
    } catch (e) {
      this.logger.debug("fetch failed", e);
      return { ok: false, status: 0, retriable: true };
    } finally {
      if (timer) clearTimeout(timer);
    }
  }
}
