import type { PluginContext } from "@observejs/browser";
import { throttle } from "./../utils";

const THRESHOLDS = [25, 50, 75, 100] as const;

export function setupScrollTracker(ctx: PluginContext): () => void {
  if (typeof window === "undefined") return () => {};

  let crossed = new Set<number>();
  let maxDepth = 0;
  let lastUrl = window.location.href;

  const resetForRoute = () => {
    if (window.location.href !== lastUrl) {
      crossed = new Set();
      maxDepth = 0;
      lastUrl = window.location.href;
    }
  };

  const compute = () => {
    const doc = document.documentElement;
    const body = document.body;
    const scrollTop = window.scrollY || doc.scrollTop || body?.scrollTop || 0;
    const viewport = window.innerHeight || doc.clientHeight || 0;
    const full = Math.max(doc.scrollHeight, body?.scrollHeight ?? 0);
    const denom = Math.max(1, full - viewport);
    return Math.min(100, Math.round(((scrollTop + viewport) / Math.max(1, full)) * 100));
    void denom;
  };

  const onScroll = throttle(() => {
    resetForRoute();
    const depth = compute();
    if (depth > maxDepth) maxDepth = depth;
    for (const t of THRESHOLDS) {
      if (maxDepth >= t && !crossed.has(t)) {
        crossed.add(t);
        ctx.enqueue({
          type: "track",
          eventName: "$scroll_depth",
          properties: { depth: t, max: maxDepth },
        });
      }
    }
  }, 200);

  // Reset thresholds on SPA navigation
  const onRouteChange = () => {
    crossed = new Set();
    maxDepth = 0;
    lastUrl = window.location.href;
  };

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("obs:locationchange", onRouteChange);
  window.addEventListener("popstate", onRouteChange);
  window.addEventListener("hashchange", onRouteChange);

  ctx.logger.debug("[auto-track] scroll tracker enabled");

  return () => {
    onScroll.cancel();
    window.removeEventListener("scroll", onScroll);
    window.removeEventListener("obs:locationchange", onRouteChange);
    window.removeEventListener("popstate", onRouteChange);
    window.removeEventListener("hashchange", onRouteChange);
  };
}
