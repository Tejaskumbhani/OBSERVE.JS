import type { PluginContext } from "@observejs/browser";

export function setupOnlineTracker(ctx: PluginContext): () => void {
  if (typeof window === "undefined") return () => {};

  let wasOffline = typeof navigator !== "undefined" && navigator.onLine === false;

  const conn = (navigator as unknown as { connection?: { effectiveType?: string; downlink?: number; rtt?: number } })
    .connection;
  const connInfo = () => ({
    effectiveType: conn?.effectiveType,
    downlink: conn?.downlink,
    rtt: conn?.rtt,
  });

  const onOnline = () => {
    if (wasOffline) {
      wasOffline = false;
      ctx.enqueue({
        type: "track",
        eventName: "$connection_restored",
        properties: connInfo(),
      });
    } else {
      ctx.enqueue({
        type: "track",
        eventName: "$online",
        properties: connInfo(),
      });
    }
  };

  const onOffline = () => {
    wasOffline = true;
    ctx.enqueue({
      type: "track",
      eventName: "$offline",
      properties: connInfo(),
    });
  };

  window.addEventListener("online", onOnline);
  window.addEventListener("offline", onOffline);

  ctx.logger.debug("[auto-track] online tracker enabled");

  return () => {
    window.removeEventListener("online", onOnline);
    window.removeEventListener("offline", onOffline);
  };
}
