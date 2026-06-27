import type { PluginContext } from "@observejs/browser";
import type { ResolvedAutoTrackOptions } from "./../options";
import { buildSelector, matchesAny } from "./../utils";

/**
 * Reports clipboard actions only — never the clipboard contents.
 */
export function setupClipboardTracker(ctx: PluginContext, opts: ResolvedAutoTrackOptions): () => void {
  if (typeof window === "undefined") return () => {};

  const handler = (action: "copy" | "cut" | "paste") => (e: Event) => {
    const target = e.target as Element | null;
    if (!target || matchesAny(target, opts.ignoreSelectors)) return;
    ctx.enqueue({
      type: "track",
      eventName: `$clipboard_${action}`,
      properties: {
        tag: target.tagName?.toLowerCase(),
        id: (target as HTMLElement).id || undefined,
        selector: buildSelector(target),
      },
    });
  };

  const onCopy = handler("copy");
  const onCut = handler("cut");
  const onPaste = handler("paste");

  document.addEventListener("copy", onCopy, { capture: true, passive: true });
  document.addEventListener("cut", onCut, { capture: true, passive: true });
  document.addEventListener("paste", onPaste, { capture: true, passive: true });

  ctx.logger.debug("[auto-track] clipboard tracker enabled");

  return () => {
    document.removeEventListener("copy", onCopy, { capture: true } as EventListenerOptions);
    document.removeEventListener("cut", onCut, { capture: true } as EventListenerOptions);
    document.removeEventListener("paste", onPaste, { capture: true } as EventListenerOptions);
  };
}
