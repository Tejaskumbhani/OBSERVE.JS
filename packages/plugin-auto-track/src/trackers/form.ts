import type { PluginContext } from "@observejs/browser";
import type { ResolvedAutoTrackOptions } from "./../options";
import { buildSelector, debounce, isSensitiveField, matchesAny, truncate } from "./../utils";

export function setupFormTracker(ctx: PluginContext, opts: ResolvedAutoTrackOptions): () => void {
  if (typeof window === "undefined") return () => {};

  const describeField = (el: Element) => {
    const e = el as HTMLInputElement;
    const tag = e.tagName.toLowerCase();
    return {
      tag,
      type: (e.type || "").toLowerCase() || undefined,
      name: e.name || undefined,
      id: e.id || undefined,
      ariaLabel: e.getAttribute("aria-label") || undefined,
      formId: e.form?.id || undefined,
      formName: e.form?.name || undefined,
      selector: buildSelector(el),
    };
  };

  const safeValue = (el: Element): string | boolean | undefined => {
    const e = el as HTMLInputElement;
    if (matchesAny(el, opts.ignoreSelectors)) return undefined;
    if (isSensitiveField(el, opts)) return undefined;
    const type = (e.type || "").toLowerCase();
    if (type === "checkbox" || type === "radio") return e.checked;
    if (e.tagName === "SELECT") {
      const sel = el as unknown as HTMLSelectElement;
      return truncate(sel.options[sel.selectedIndex]?.text ?? sel.value, 120);
    }
    return truncate(e.value, 120);
  };

  // ----- submit / reset -----
  const onSubmit = (e: Event) => {
    const form = e.target as HTMLFormElement | null;
    if (!form || matchesAny(form, opts.ignoreSelectors)) return;
    ctx.enqueue({
      type: "track",
      eventName: "$form_submit",
      properties: {
        formId: form.id || undefined,
        formName: form.name || undefined,
        action: form.action || undefined,
        method: form.method || undefined,
        fieldCount: form.elements?.length ?? 0,
        selector: buildSelector(form),
      },
    });
  };

  const onReset = (e: Event) => {
    const form = e.target as HTMLFormElement | null;
    if (!form || matchesAny(form, opts.ignoreSelectors)) return;
    ctx.enqueue({
      type: "track",
      eventName: "$form_reset",
      properties: { formId: form.id || undefined, selector: buildSelector(form) },
    });
  };

  // ----- focus / blur -----
  const onFocus = (e: Event) => {
    const el = e.target as Element | null;
    if (!el || !isFormField(el) || matchesAny(el, opts.ignoreSelectors)) return;
    ctx.enqueue({
      type: "track",
      eventName: "$input_focus",
      properties: describeField(el),
    });
  };
  const onBlur = (e: Event) => {
    const el = e.target as Element | null;
    if (!el || !isFormField(el) || matchesAny(el, opts.ignoreSelectors)) return;
    ctx.enqueue({
      type: "track",
      eventName: "$input_blur",
      properties: describeField(el),
    });
  };

  // ----- change (immediate for checkbox/radio/select) -----
  const onChange = (e: Event) => {
    const el = e.target as Element | null;
    if (!el || !isFormField(el) || matchesAny(el, opts.ignoreSelectors)) return;
    const type = ((el as HTMLInputElement).type || "").toLowerCase();
    const eventName =
      type === "checkbox" ? "$checkbox_change" :
      type === "radio" ? "$radio_change" :
      el.tagName === "SELECT" ? "$select_change" :
      el.tagName === "TEXTAREA" ? "$textarea_change" :
      "$input_change";
    ctx.enqueue({
      type: "track",
      eventName,
      properties: { ...describeField(el), value: safeValue(el) },
    });
  };

  // ----- input (debounced) -----
  const debouncedInput = debounce((el: Element) => {
    if (!el.isConnected) return;
    if (matchesAny(el, opts.ignoreSelectors)) return;
    if (el.tagName !== "INPUT" && el.tagName !== "TEXTAREA") return;
    const type = ((el as HTMLInputElement).type || "").toLowerCase();
    // change handles these already
    if (type === "checkbox" || type === "radio") return;
    ctx.enqueue({
      type: "track",
      eventName: "$input",
      properties: { ...describeField(el), value: safeValue(el) },
    });
  }, opts.inputDebounce);

  const onInput = (e: Event) => {
    const el = e.target as Element | null;
    if (!el) return;
    debouncedInput(el);
  };

  document.addEventListener("submit", onSubmit, { capture: true });
  document.addEventListener("reset", onReset, { capture: true });
  document.addEventListener("focusin", onFocus, { capture: true });
  document.addEventListener("focusout", onBlur, { capture: true });
  document.addEventListener("change", onChange, { capture: true });
  document.addEventListener("input", onInput, { capture: true, passive: true });

  ctx.logger.debug("[auto-track] form tracker enabled");

  return () => {
    debouncedInput.cancel();
    document.removeEventListener("submit", onSubmit, { capture: true } as EventListenerOptions);
    document.removeEventListener("reset", onReset, { capture: true } as EventListenerOptions);
    document.removeEventListener("focusin", onFocus, { capture: true } as EventListenerOptions);
    document.removeEventListener("focusout", onBlur, { capture: true } as EventListenerOptions);
    document.removeEventListener("change", onChange, { capture: true } as EventListenerOptions);
    document.removeEventListener("input", onInput, { capture: true } as EventListenerOptions);
  };
}

function isFormField(el: Element): boolean {
  const tag = el.tagName;
  return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";
}
