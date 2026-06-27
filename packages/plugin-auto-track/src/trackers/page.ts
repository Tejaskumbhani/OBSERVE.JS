import type { PluginContext } from "@observejs/browser";
import type { ResolvedAutoTrackOptions } from "../options";
import { shouldIgnoreUrl } from "../options";

/** Emits page events on initial load and any SPA route change. */
export function setupPageTracker(ctx: PluginContext, opts: ResolvedAutoTrackOptions): () => void {
  if (typeof window === "undefined") return () => {};

  let lastUrl = window.location.href;

  const emitPage = (trigger: "initial" | "pushstate" | "replacestate" | "popstate" | "hashchange") => {
    const url = window.location.href;
    if (shouldIgnoreUrl(url, ctx, opts)) return;
    ctx.enqueue({
      type: "page",
      eventName: "$page",
      properties: {
        title: typeof document !== "undefined" ? document.title : undefined,
        trigger,
        previousUrl: lastUrl === url ? undefined : lastUrl,
      },
    });
    lastUrl = url;
  };

  // Initial pageview
  emitPage("initial");

  // Patch history methods so SPA frameworks emit a synthetic event.
  const origPush = window.history.pushState;
  const origReplace = window.history.replaceState;
  const fireLocationChanged = (type: "pushstate" | "replacestate") => {
    window.dispatchEvent(new CustomEvent(`obs:locationchange`, { detail: { type } }));
  };
  window.history.pushState = function (...args) {
    const r = origPush.apply(this, args as never);
    fireLocationChanged("pushstate");
    return r;
  };
  window.history.replaceState = function (...args) {
    const r = origReplace.apply(this, args as never);
    fireLocationChanged("replacestate");
    return r;
  };

  const onLocationChange = (e: Event) => {
    const detail = (e as CustomEvent).detail as { type: "pushstate" | "replacestate" } | undefined;
    if (window.location.href !== lastUrl) emitPage(detail?.type ?? "pushstate");
  };
  const onPop = () => {
    if (window.location.href !== lastUrl) emitPage("popstate");
  };
  const onHash = () => {
    if (window.location.href !== lastUrl) emitPage("hashchange");
  };

  window.addEventListener("obs:locationchange", onLocationChange);
  window.addEventListener("popstate", onPop);
  window.addEventListener("hashchange", onHash);

  ctx.logger.debug("[auto-track] page tracker enabled");

  return () => {
    window.removeEventListener("obs:locationchange", onLocationChange);
    window.removeEventListener("popstate", onPop);
    window.removeEventListener("hashchange", onHash);
    window.history.pushState = origPush;
    window.history.replaceState = origReplace;
  };
}
