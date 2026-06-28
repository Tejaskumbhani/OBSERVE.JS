"use client";

import { Observe } from "@observejs/browser";

/** Public surface of the Observe singleton exposed to Next.js consumers. */
export interface ObserveApi {
  readonly version: string;
  readonly isInitialized: boolean;
  track: (eventName: string, properties?: Record<string, unknown>) => void;
  page: (properties?: Record<string, unknown>) => void;
  identify: (userId: string, traits?: Record<string, unknown>) => void;
  alias: (newId: string, previousId?: string) => void;
  group: (groupId: string, traits?: Record<string, unknown>) => void;
  setUserProperties: (traits: Record<string, unknown>) => void;
  setGlobalContext: (ctx: Record<string, unknown>) => void;
  captureException: (err: unknown, context?: Record<string, unknown>) => void;
  captureMessage: (
    message: string,
    level?: "debug" | "info" | "warn" | "error" | "fatal",
    context?: Record<string, unknown>,
  ) => void;
  flush: () => Promise<void>;
  reset: () => void;
  shutdown: () => Promise<void> | void;
}

/**
 * Returns the singleton Observe.js client. Convenience hook so consumers
 * don't have to import from `@observejs/browser` directly.
 */
export function useObserve(): ObserveApi {
  return Observe as unknown as ObserveApi;
}
