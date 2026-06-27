import { definePlugin, type Plugin } from "@observejs/browser";
import { resolveOptions, type AutoTrackOptions } from "./options";
import { setupPageTracker } from "./trackers/page";
import { setupClickTracker } from "./trackers/click";
import { setupFormTracker } from "./trackers/form";
import { setupScrollTracker } from "./trackers/scroll";
import { setupMouseTracker } from "./trackers/mouse";
import { setupClipboardTracker } from "./trackers/clipboard";
import { setupVisibilityTracker } from "./trackers/visibility";
import { setupSessionTracker } from "./trackers/session";
import { setupOnlineTracker } from "./trackers/online";
import { setupWindowTracker } from "./trackers/window";

export type { AutoTrackOptions, AutoTrackCategories } from "./options";

/**
 * @observejs/plugin-auto-track
 *
 * Automatically captures pageviews, clicks, form interactions, scroll depth,
 * mouse enter/leave, clipboard, browser visibility, session lifecycle,
 * online/offline, and window resize/orientation — all without manual wiring.
 *
 * Usage:
 *   import { Observe } from "@observejs/browser";
 *   import { autoTrackPlugin } from "@observejs/plugin-auto-track";
 *   Observe.init({ apiKey: "...", plugins: [autoTrackPlugin()] });
 */
export function autoTrackPlugin(options: AutoTrackOptions = {}): Plugin {
  const opts = resolveOptions(options);

  return definePlugin({
    name: "auto-track",
    version: "0.1.0",
    setup(ctx) {
      // Don't run in non-browser environments.
      if (typeof window === "undefined" || typeof document === "undefined") {
        ctx.logger.debug("[auto-track] skipped (non-browser environment)");
        return;
      }

      ctx.logger.debug("[auto-track] initializing", opts);

      const teardowns: Array<() => void> = [];
      const safeSetup = (label: string, fn: () => () => void) => {
        try {
          teardowns.push(fn());
        } catch (e) {
          ctx.logger.error(`[auto-track] ${label} setup failed:`, e);
        }
      };

      const cats = opts.categories;
      // Order matters slightly — page tracker patches history first so the
      // scroll/session trackers can listen to obs:locationchange.
      if (cats.page) safeSetup("page", () => setupPageTracker(ctx, opts));
      if (cats.click) safeSetup("click", () => setupClickTracker(ctx, opts));
      if (cats.form) safeSetup("form", () => setupFormTracker(ctx, opts));
      if (cats.scroll) safeSetup("scroll", () => setupScrollTracker(ctx));
      if (cats.mouse) safeSetup("mouse", () => setupMouseTracker(ctx, opts));
      if (cats.clipboard) safeSetup("clipboard", () => setupClipboardTracker(ctx, opts));
      if (cats.visibility) safeSetup("visibility", () => setupVisibilityTracker(ctx));
      if (cats.session) safeSetup("session", () => setupSessionTracker(ctx, ctx.config.sessionTimeout));
      if (cats.online) safeSetup("online", () => setupOnlineTracker(ctx));
      if (cats.window) safeSetup("window", () => setupWindowTracker(ctx));

      ctx.logger.info(`[auto-track] enabled (${teardowns.length} trackers)`);

      // Teardown returned to the SDK — runs on Observe.shutdown().
      return () => {
        for (const t of teardowns) {
          try { t(); } catch { /* ignore */ }
        }
        ctx.logger.debug("[auto-track] torn down");
      };
    },
  });
}

export default autoTrackPlugin;
