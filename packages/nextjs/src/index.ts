"use client";

/**
 * @observejs/nextjs — Next.js bindings for Observe.js.
 *
 * Single-line integration for the Next.js App Router (and pages router).
 *
 *   import { ObserveProvider } from "@observejs/nextjs";
 *
 *   <ObserveProvider apiKey={process.env.NEXT_PUBLIC_OBSERVE_API_KEY!}>
 *     {children}
 *   </ObserveProvider>
 */

export { ObserveProvider } from "./provider";
export { usePageView } from "./use-page-view";
export { useObserve } from "./use-observe";
