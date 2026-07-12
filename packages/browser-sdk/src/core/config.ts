import type { ObserveConfig, ResolvedConfig } from "../types";

export const DEFAULTS = {
  apiUrl: "https://observejs.lovable.app/api/public",
  environment: "production",
  debug: false,
  batchSize: 20,
  flushInterval: 5000,
  offlineQueue: true,
  sampling: 1,
  sessionTimeout: 30 * 60 * 1000,
  enabled: true,
} as const;

export function resolveConfig(input: ObserveConfig): ResolvedConfig {
  const apiKey = input?.apiKey ?? input?.key;
  if (!input || !apiKey || typeof apiKey !== "string") {
    throw new Error("[observe] init: `apiKey` is required");
  }
  return {
    apiKey,
    apiUrl: (input.apiUrl ?? DEFAULTS.apiUrl).replace(/\/+$/, ""),
    environment: input.environment ?? DEFAULTS.environment,
    release: input.release,
    debug: input.debug ?? DEFAULTS.debug,
    batchSize: Math.max(1, input.batchSize ?? DEFAULTS.batchSize),
    flushInterval: Math.max(500, input.flushInterval ?? DEFAULTS.flushInterval),
    offlineQueue: input.offlineQueue ?? DEFAULTS.offlineQueue,
    sampling: clamp01(input.sampling ?? DEFAULTS.sampling),
    sessionTimeout: Math.max(60_000, input.sessionTimeout ?? DEFAULTS.sessionTimeout),
    enabled: input.enabled ?? DEFAULTS.enabled,
    ignoreUrls: input.ignoreUrls ?? [],
    ignoreSelectors: input.ignoreSelectors ?? [],
    globalContext: { ...(input.globalContext ?? {}) },
    plugins: input.plugins ?? [],
    fetchImpl: input.fetchImpl,
  };
}

function clamp01(n: number): number {
  if (Number.isNaN(n)) return 1;
  return Math.max(0, Math.min(1, n));
}
