"use client";

import { Observe } from "@observejs/browser";

/**
 * Returns the singleton Observe.js client. Convenience hook so consumers
 * don't have to import from `@observejs/browser` directly.
 */
export function useObserve() {
  return Observe;
}
