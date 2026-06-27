import type { PluginContext } from "@observejs/browser";

export function setupVisibilityTracker(ctx: PluginContext): () => void {
  if (typeof window === "undefined" || typeof document === "undefined") return () => {};

  let hiddenAt: number | null = null;

  const onVis = () => {
    if (document.visibilityState === "hidden") {
      hiddenAt = Date.now();
      ctx.enqueue({
        type: "track",
        eventName: "$tab_hidden",
        properties: { at: hiddenAt },
      });
    } else if (document.visibilityState === "visible") {
      const hiddenDurationMs = hiddenAt ? Date.now() - hiddenAt : undefined;
      hiddenAt = null;
      ctx.enqueue({
        type: "track",
        eventName: "$tab_visible",
        properties: { hiddenDurationMs },
      });
    }
  };

  const onBeforeUnload = () => {
    ctx.enqueue({
      type: "track",
      eventName: "$beforeunload",
      properties: { url: window.location.href },
    });
  };

  const onPageHide = (e: PageTransitionEvent) => {
    ctx.enqueue({
      type: "track",
      eventName: "$pagehide",
      properties: { persisted: e.persisted, url: window.location.href },
    });
  };

  document.addEventListener("visibilitychange", onVis);
  window.addEventListener("beforeunload", onBeforeUnload);
  window.addEventListener("pagehide", onPageHide as EventListener);

  ctx.logger.debug("[auto-track] visibility tracker enabled");

  return () => {
    document.removeEventListener("visibilitychange", onVis);
    window.removeEventListener("beforeunload", onBeforeUnload);
    window.removeEventListener("pagehide", onPageHide as EventListener);
  };
}
