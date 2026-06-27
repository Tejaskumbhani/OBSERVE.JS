import type { PluginContext } from "@observejs/browser";
import type { ResolvedAutoTrackOptions } from "./../options";
import { buildSelector, matchesAny, truncate } from "./../utils";

/**
 * Tracks coarse mouse enter/leave on tagged elements only (those with
 * `data-track-hover` or `[data-track]`). We deliberately do NOT track every
 * mouseenter on the DOM — that would flood the queue. The replay plugin
 * (later phase) handles continuous mouse paths.
 */
export function setupMouseTracker(ctx: PluginContext, opts: ResolvedAutoTrackOptions): () => void {
  if (typeof window === "undefined") return () => {};

  const HOVER_TARGET = "[data-track-hover], [data-track]";

  // Track hover-start time per element to support future hover-duration metrics.
  const entered = new WeakMap<Element, number>();

  const describe = (el: Element) => ({
    tag: el.tagName.toLowerCase(),
    id: (el as HTMLElement).id || undefined,
    name: (el as HTMLInputElement).name || undefined,
    text: truncate((el as HTMLElement).innerText, opts.maxTextLength),
    selector: buildSelector(el),
  });

  const onOver = (e: Event) => {
    const target = e.target as Element | null;
    if (!target) return;
    const el = target.closest(HOVER_TARGET) as Element | null;
    if (!el || matchesAny(el, opts.ignoreSelectors)) return;
    if (entered.has(el)) return; // already inside
    entered.set(el, Date.now());
    ctx.enqueue({
      type: "track",
      eventName: "$mouse_enter",
      properties: describe(el),
    });
  };

  const onOut = (e: Event) => {
    const target = e.target as Element | null;
    const related = (e as MouseEvent).relatedTarget as Element | null;
    if (!target) return;
    const el = target.closest(HOVER_TARGET) as Element | null;
    if (!el || matchesAny(el, opts.ignoreSelectors)) return;
    // Still inside the same hover target (moving between children) — ignore.
    if (related && el.contains(related)) return;
    const started = entered.get(el);
    entered.delete(el);
    ctx.enqueue({
      type: "track",
      eventName: "$mouse_leave",
      properties: {
        ...describe(el),
        durationMs: started ? Date.now() - started : undefined,
      },
    });
  };

  document.addEventListener("mouseover", onOver, { capture: true, passive: true });
  document.addEventListener("mouseout", onOut, { capture: true, passive: true });

  ctx.logger.debug("[auto-track] mouse tracker enabled");

  return () => {
    document.removeEventListener("mouseover", onOver, { capture: true } as EventListenerOptions);
    document.removeEventListener("mouseout", onOut, { capture: true } as EventListenerOptions);
  };
}
