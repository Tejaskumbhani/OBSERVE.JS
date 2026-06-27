import type { PluginContext } from "@observejs/browser";
import { debounce } from "./../utils";

export function setupWindowTracker(ctx: PluginContext): () => void {
  if (typeof window === "undefined") return () => {};

  const viewport = () => ({
    width: window.innerWidth,
    height: window.innerHeight,
    dpr: window.devicePixelRatio,
    orientation:
      typeof screen !== "undefined" && screen.orientation
        ? screen.orientation.type
        : window.innerWidth >= window.innerHeight
        ? "landscape"
        : "portrait",
  });

  const onResize = debounce(() => {
    ctx.enqueue({
      type: "track",
      eventName: "$viewport_resize",
      properties: viewport(),
    });
  }, 250);

  const onOrient = () => {
    ctx.enqueue({
      type: "track",
      eventName: "$orientation_change",
      properties: viewport(),
    });
  };

  window.addEventListener("resize", onResize, { passive: true });
  window.addEventListener("orientationchange", onOrient, { passive: true });

  ctx.logger.debug("[auto-track] window tracker enabled");

  return () => {
    onResize.cancel();
    window.removeEventListener("resize", onResize);
    window.removeEventListener("orientationchange", onOrient);
  };
}
