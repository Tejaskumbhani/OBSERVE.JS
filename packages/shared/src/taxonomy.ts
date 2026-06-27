/**
 * @observejs/shared — Canonical event taxonomy.
 *
 * Every plugin (auto-track, errors, network, replay, performance, AI)
 * MUST emit events whose `eventCategory` + `eventName` come from this file.
 * Plugins are NOT allowed to invent new categories. They MAY add new
 * names within an existing category, but those names should be added
 * here so the analytics engine treats them consistently.
 */

import type { EventCategory } from "@observejs/types";

/* --------------------------------------------------------------------- */
/*  Standard event names, grouped by category                             */
/* --------------------------------------------------------------------- */

export const TAXONOMY = {
  navigation: ["page_view", "route_change", "hashchange"],
  interaction: [
    "click",
    "double_click",
    "context_menu",
    "scroll",
    "form_submit",
    "form_change",
    "form_input",
    "focus",
    "blur",
    "copy",
    "cut",
    "paste",
    "mouse_move",
  ],
  session: ["session_start", "session_end", "session_resume", "session_heartbeat"],
  network: ["network_request", "network_response", "network_error"],
  error: ["exception", "promise_rejection", "console_error"],
  replay: ["dom_mutation", "mouse_track", "input_capture"],
  heatmap: ["click_heatmap", "scroll_heatmap", "move_heatmap"],
  performance: ["lcp", "cls", "inp", "fcp", "ttfb", "long_task"],
  feature: ["feature_used", "feature_enabled", "feature_disabled"],
  system: [
    "sdk_init",
    "sdk_shutdown",
    "tab_visible",
    "tab_hidden",
    "online",
    "offline",
    "window_resize",
  ],
  custom: ["custom_event"],
} as const satisfies Record<EventCategory, readonly string[]>;

export type TaxonomyMap = typeof TAXONOMY;
export type TaxonomyEventName<C extends EventCategory = EventCategory> =
  TaxonomyMap[C][number];

/** Quick lookup set for validation. */
const KNOWN: Record<EventCategory, Set<string>> = Object.fromEntries(
  Object.entries(TAXONOMY).map(([k, v]) => [k, new Set(v)]),
) as Record<EventCategory, Set<string>>;

/** True if the (category, name) pair is part of the standard taxonomy. */
export function isStandardEvent(category: EventCategory, name: string): boolean {
  return KNOWN[category]?.has(name) ?? false;
}

/** Coerce arbitrary input to a known category; defaults to `custom`. */
export function coerceCategory(input: string | undefined | null): EventCategory {
  if (!input) return "custom";
  return (input in TAXONOMY ? (input as EventCategory) : "custom");
}

/* --------------------------------------------------------------------- */
/*  Lifecycle helpers used by the analytics worker                        */
/* --------------------------------------------------------------------- */

export const PAGEVIEW_NAMES = new Set<string>([
  "page_view",
  "route_change",
  "$pageview",
  "pageview",
]);

export const SESSION_START_NAMES = new Set<string>([
  "session_start",
  "$session_start",
]);

export const SESSION_END_NAMES = new Set<string>([
  "session_end",
  "$session_end",
]);

export function isPageview(name: string): boolean {
  return PAGEVIEW_NAMES.has(name);
}
