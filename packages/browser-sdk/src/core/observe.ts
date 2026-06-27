import type {
  EventLevel,
  Identity,
  Logger,
  ObserveConfig,
  ObserveEvent,
  Plugin,
  PluginContext,
  PluginHook,
  ResolvedConfig,
} from "../types";
import { INGEST_API_VERSION, SDK_NAME, SDK_VERSION } from "../types";
import { resolveConfig } from "./config";
import { IdentityManager } from "../identity/identity";
import { EventQueue } from "../queue/queue";
import { Transport } from "../transport/transport";
import { Emitter } from "../utils/emitter";
import { createLogger, safe } from "../utils/logger";
import { collectDeviceInfo } from "../utils/device";
import { uuid } from "../utils/uuid";
import { iso, now } from "../utils/time";
import { currentUrl, matchIgnore, parseUtm } from "../utils/url";
import { session } from "../utils/storage";

type InternalEvents = {
  init: ResolvedConfig;
  event: ObserveEvent;
  beforeSend: ObserveEvent;
  page: ObserveEvent;
  identify: { userId: string; traits?: Record<string, unknown> };
  flush: { size: number };
  shutdown: void;
};

const UTM_KEY = "obs.utm";

class ObserveClient {
  private config: ResolvedConfig | null = null;
  private identityMgr: IdentityManager | null = null;
  private queue: EventQueue | null = null;
  private transport: Transport | null = null;
  private logger: Logger = createLogger(false);
  private emitter = new Emitter<InternalEvents>();
  private pluginTeardowns: Array<() => void> = [];
  private unloadOff: (() => void) | null = null;
  private initialized = false;

  /* ------------------------------- Lifecycle ------------------------------ */

  init(config: ObserveConfig): void {
    if (this.initialized) {
      this.logger.warn("init() called twice; ignoring second call");
      return;
    }
    try {
      const cfg = resolveConfig(config);
      this.config = cfg;
      this.logger = createLogger(cfg.debug);

      if (!cfg.enabled) {
        this.logger.info("disabled via config.enabled=false");
        return;
      }

      this.identityMgr = new IdentityManager(cfg.sessionTimeout);
      this.transport = new Transport(cfg, this.logger);
      this.queue = new EventQueue(cfg, this.transport, this.logger);

      // Capture UTM at session start (sticky for the session).
      this.captureSessionUtm();
      // Bind page lifecycle for auto-flush.
      this.bindUnload();

      // Register plugins. Failures are isolated.
      for (const plugin of cfg.plugins) this.registerPlugin(plugin);

      this.initialized = true;
      this.emitter.emit("init", cfg);
      this.logger.info(`initialized ${SDK_NAME}@${SDK_VERSION} (api ${INGEST_API_VERSION})`);
    } catch (e) {
      // Never break the host app.
      console.warn("[observe] init failed:", e);
    }
  }

  reset = safe(() => {
    this.identityMgr?.reset();
    this.logger.debug("identity reset");
  }, this.logger, "reset");

  shutdown = safe(async () => {
    this.emitter.emit("shutdown", undefined);
    for (const off of this.pluginTeardowns) {
      try { off(); } catch { /* ignore */ }
    }
    this.pluginTeardowns = [];
    this.unloadOff?.();
    this.unloadOff = null;
    await this.queue?.destroy();
    this.emitter.clear();
    this.initialized = false;
  }, this.logger, "shutdown");

  /* --------------------------------- API --------------------------------- */

  track = safe((eventName: string, properties?: Record<string, unknown>) => {
    if (!this.ensure()) return;
    const e = this.buildEvent({ type: "track", eventName, properties });
    if (e) this.dispatch(e);
  }, this.logger, "track");

  page = safe((properties?: Record<string, unknown>) => {
    if (!this.ensure()) return;
    const e = this.buildEvent({ type: "page", eventName: "$page", properties });
    if (e) {
      this.dispatch(e);
      this.emitter.emit("page", e);
    }
  }, this.logger, "page");

  identify = safe((userId: string, traits?: Record<string, unknown>) => {
    if (!this.ensure() || !userId) return;
    this.identityMgr!.identify(userId, traits);
    const e = this.buildEvent({ type: "identify", eventName: "$identify", properties: traits });
    if (e) {
      this.dispatch(e);
      this.emitter.emit("identify", { userId, traits });
    }
  }, this.logger, "identify");

  alias = safe((newId: string, previousId?: string) => {
    if (!this.ensure() || !newId) return;
    const e = this.buildEvent({
      type: "alias",
      eventName: "$alias",
      properties: { newId, previousId: previousId ?? this.identityMgr!.snapshot.visitorId },
    });
    this.identityMgr!.identify(newId);
    if (e) this.dispatch(e);
  }, this.logger, "alias");

  group = safe((groupId: string, traits?: Record<string, unknown>) => {
    if (!this.ensure() || !groupId) return;
    this.identityMgr!.group(groupId, traits);
    const e = this.buildEvent({
      type: "group",
      eventName: "$group",
      properties: { groupId, ...traits },
    });
    if (e) this.dispatch(e);
  }, this.logger, "group");

  setUserProperties = safe((traits: Record<string, unknown>) => {
    if (!this.ensure() || !traits) return;
    this.identityMgr!.setUserProperties(traits);
  }, this.logger, "setUserProperties");

  setGlobalContext = safe((ctx: Record<string, unknown>) => {
    if (!this.ensure() || !ctx) return;
    this.config!.globalContext = { ...this.config!.globalContext, ...ctx };
  }, this.logger, "setGlobalContext");

  captureException = safe((err: unknown, context?: Record<string, unknown>) => {
    if (!this.ensure()) return;
    const norm = normalizeError(err);
    const e = this.buildEvent({
      type: "error",
      eventName: "$exception",
      level: "error",
      properties: { ...norm, ...context },
    });
    if (e) this.dispatch(e);
  }, this.logger, "captureException");

  captureMessage = safe((message: string, level: EventLevel = "info", context?: Record<string, unknown>) => {
    if (!this.ensure()) return;
    const e = this.buildEvent({
      type: "message",
      eventName: "$message",
      level,
      properties: { message, ...context },
    });
    if (e) this.dispatch(e);
  }, this.logger, "captureMessage");

  async flush(): Promise<void> {
    if (!this.queue) return;
    const size = this.queue.size();
    await this.queue.flush();
    this.emitter.emit("flush", { size });
  }

  /* ------------------------------ Introspect ----------------------------- */

  get version(): string {
    return SDK_VERSION;
  }

  get isInitialized(): boolean {
    return this.initialized;
  }

  getIdentity(): Identity | null {
    return this.identityMgr?.snapshot ?? null;
  }

  /* ------------------------------- Plugins ------------------------------- */

  use(plugin: Plugin): void {
    if (!this.ensure()) {
      // Allow registering before init by stashing into pending config.
      this.logger.warn(`plugin "${plugin.name}" registered before init; ignored`);
      return;
    }
    this.registerPlugin(plugin);
  }

  private registerPlugin(plugin: Plugin): void {
    try {
      const ctx: PluginContext = {
        config: this.config!,
        getIdentity: () => this.identityMgr!.snapshot,
        enqueue: (partial) => {
          const e = this.buildEvent({
            type: partial.type,
            eventName: partial.eventName,
            properties: partial.properties,
            metadata: partial.metadata,
            level: partial.level,
          });
          if (e) this.dispatch(e);
        },
        on: <T>(hook: PluginHook, fn: (p: T) => void) =>
          this.emitter.on(hook as keyof InternalEvents, fn as (p: unknown) => void),
        logger: this.logger,
      };
      const teardown = plugin.setup(ctx);
      if (teardown && typeof (teardown as Promise<unknown>).then === "function") {
        (teardown as Promise<void | (() => void)>).then((fn) => {
          if (typeof fn === "function") this.pluginTeardowns.push(fn);
        });
      } else if (typeof teardown === "function") {
        this.pluginTeardowns.push(teardown);
      }
      this.logger.debug(`plugin registered: ${plugin.name}${plugin.version ? `@${plugin.version}` : ""}`);
    } catch (e) {
      this.logger.error(`plugin "${plugin.name}" setup failed:`, e);
    }
  }

  /* ------------------------------ Internals ----------------------------- */

  private ensure(): boolean {
    if (!this.initialized || !this.config || !this.identityMgr || !this.queue) {
      console.warn("[observe] call init() before using the SDK");
      return false;
    }
    return true;
  }

  private buildEvent(input: {
    type: ObserveEvent["type"];
    eventName: string;
    properties?: Record<string, unknown>;
    metadata?: Record<string, unknown>;
    level?: EventLevel;
  }): ObserveEvent | null {
    const cfg = this.config!;
    // Sampling — drop deterministically per call.
    if (cfg.sampling < 1 && Math.random() > cfg.sampling) return null;

    const url = currentUrl();
    if (matchIgnore(url.url, cfg.ignoreUrls)) {
      this.logger.debug("ignored by ignoreUrls:", url.url);
      return null;
    }

    const id = this.identityMgr!;
    id.touch();
    const snap = id.snapshot;
    const device = collectDeviceInfo();
    const t = now();
    const utm = this.readSessionUtm();

    return {
      eventId: uuid(),
      eventName: input.eventName,
      type: input.type,
      timestamp: iso(t),
      sentAt: t,
      sessionId: snap.sessionId,
      visitorId: snap.visitorId,
      deviceId: snap.deviceId,
      userId: snap.userId,
      projectKey: cfg.apiKey,
      environment: cfg.environment,
      release: cfg.release,
      url: url.url,
      path: url.path,
      referrer: url.referrer,
      utm,
      device,
      level: input.level,
      metadata: { ...cfg.globalContext, ...(input.metadata ?? {}) },
      properties: input.properties,
      sdk: { name: SDK_NAME, version: SDK_VERSION, api: INGEST_API_VERSION },
    };
  }

  private dispatch(event: ObserveEvent): void {
    this.emitter.emit("event", event);
    this.emitter.emit("beforeSend", event);
    this.queue!.enqueue(event);
  }

  private captureSessionUtm(): void {
    const existing = session.get(UTM_KEY);
    if (existing) return;
    const utm = parseUtm();
    if (Object.keys(utm).length) {
      try { session.set(UTM_KEY, JSON.stringify(utm)); } catch { /* ignore */ }
    }
  }

  private readSessionUtm() {
    const raw = session.get(UTM_KEY);
    if (!raw) return undefined;
    try { return JSON.parse(raw); } catch { return undefined; }
  }

  private bindUnload(): void {
    if (typeof window === "undefined") return;
    const onHidden = () => {
      if (document.visibilityState === "hidden") void this.queue?.flush({ final: true });
    };
    const onPageHide = () => { void this.queue?.flush({ final: true }); };
    document.addEventListener("visibilitychange", onHidden);
    window.addEventListener("pagehide", onPageHide);
    this.unloadOff = () => {
      document.removeEventListener("visibilitychange", onHidden);
      window.removeEventListener("pagehide", onPageHide);
    };
  }
}

function normalizeError(err: unknown): Record<string, unknown> {
  if (err instanceof Error) {
    return { name: err.name, message: err.message, stack: err.stack };
  }
  if (typeof err === "string") return { message: err };
  try {
    return { message: JSON.stringify(err) };
  } catch {
    return { message: String(err) };
  }
}

/** Singleton exported as the public API. */
export const Observe = new ObserveClient();
export type { ObserveClient };
