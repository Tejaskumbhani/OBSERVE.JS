import type { PluginContext } from "@observejs/browser";
import type { ResolvedAutoTrackOptions } from "./../options";
import { buildSelector, collectDataAttrs, matchesAny, truncate } from "./../utils";

type ClickKind = "click" | "dblclick" | "contextmenu";

export function setupClickTracker(ctx: PluginContext, opts: ResolvedAutoTrackOptions): () => void {
  if (typeof window === "undefined") return () => {};

  const handler = (kind: ClickKind) => (e: Event) => {
    const me = e as MouseEvent;
    const target = me.target as Element | null;
    if (!target) return;
    // Ignore non-element nodes and ignored areas.
    if (matchesAny(target, opts.ignoreSelectors)) return;

    const interactive = target.closest(
      "a, button, [role=button], [role=link], input[type=button], input[type=submit], [data-track]",
    ) as HTMLElement | null;
    const el = (interactive ?? target) as HTMLElement;

    const tag = el.tagName.toLowerCase();
    const text = truncate(el.innerText || el.getAttribute("aria-label") || el.getAttribute("title"), opts.maxTextLength);
    const href = (el as HTMLAnchorElement).href || undefined;
    const role = el.getAttribute("role") || undefined;
    const id = el.id || undefined;
    const name = (el as HTMLInputElement).name || undefined;
    const klass = el.getAttribute("class") || undefined;
    const ariaLabel = el.getAttribute("aria-label") || undefined;

    ctx.enqueue({
      type: "track",
      eventName: kind === "click" ? "$click" : kind === "dblclick" ? "$dblclick" : "$contextmenu",
      properties: {
        tag,
        role,
        id,
        name,
        class: klass,
        text,
        href,
        ariaLabel,
        button: me.button,
        modifiers: {
          alt: me.altKey,
          ctrl: me.ctrlKey,
          meta: me.metaKey,
          shift: me.shiftKey,
        },
        data: collectDataAttrs(el),
        selector: buildSelector(el),
      },
    });
  };

  const onClick = handler("click");
  const onDbl = handler("dblclick");
  const onCtx = handler("contextmenu");

  // Capture-phase so we see clicks even if stopPropagation is called later.
  document.addEventListener("click", onClick, { capture: true, passive: true });
  document.addEventListener("dblclick", onDbl, { capture: true, passive: true });
  document.addEventListener("contextmenu", onCtx, { capture: true, passive: true });

  ctx.logger.debug("[auto-track] click tracker enabled");

  return () => {
    document.removeEventListener("click", onClick, { capture: true } as EventListenerOptions);
    document.removeEventListener("dblclick", onDbl, { capture: true } as EventListenerOptions);
    document.removeEventListener("contextmenu", onCtx, { capture: true } as EventListenerOptions);
  };
}
