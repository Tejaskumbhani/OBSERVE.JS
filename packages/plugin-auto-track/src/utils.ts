import type { ResolvedAutoTrackOptions } from "./options";

/** Debounce — leading=false, trailing=true. */
export function debounce<T extends (...args: any[]) => void>(fn: T, ms: number): T & { cancel: () => void } {
  let t: ReturnType<typeof setTimeout> | null = null;
  const wrapped = ((...args: unknown[]) => {
    if (t) clearTimeout(t);
    t = setTimeout(() => {
      t = null;
      fn(...args);
    }, ms);
  }) as T & { cancel: () => void };
  wrapped.cancel = () => {
    if (t) clearTimeout(t);
    t = null;
  };
  return wrapped;
}

/** Throttle — leading=true, trailing=true. */
export function throttle<T extends (...args: any[]) => void>(fn: T, ms: number): T & { cancel: () => void } {
  let last = 0;
  let t: ReturnType<typeof setTimeout> | null = null;
  let pendingArgs: unknown[] | null = null;
  const wrapped = ((...args: unknown[]) => {
    const elapsed = Date.now() - last;
    if (elapsed >= ms) {
      last = Date.now();
      fn(...args);
    } else {
      pendingArgs = args;
      if (!t) {
        t = setTimeout(() => {
          last = Date.now();
          t = null;
          if (pendingArgs) {
            fn(...pendingArgs);
            pendingArgs = null;
          }
        }, ms - elapsed);
      }
    }
  }) as T & { cancel: () => void };
  wrapped.cancel = () => {
    if (t) clearTimeout(t);
    t = null;
    pendingArgs = null;
  };
  return wrapped;
}

/** Truthy & matches any selector in the list (safely). */
export function matchesAny(el: Element | null, selectors: string[]): boolean {
  if (!el || !selectors.length) return false;
  for (const sel of selectors) {
    try {
      if (el.matches?.(sel)) return true;
      if (el.closest?.(sel)) return true;
    } catch {
      /* invalid selector — ignore */
    }
  }
  return false;
}

/** Build a stable-ish CSS selector path for an element. */
export function buildSelector(el: Element | null, maxDepth = 5): string {
  if (!el) return "";
  const path: string[] = [];
  let node: Element | null = el;
  let depth = 0;
  while (node && node.nodeType === 1 && depth < maxDepth) {
    let part = node.tagName.toLowerCase();
    const id = (node as HTMLElement).id;
    if (id) {
      part += `#${cssEscape(id)}`;
      path.unshift(part);
      break;
    }
    const cls = (node.getAttribute("class") || "")
      .split(/\s+/)
      .filter((c) => c && !c.startsWith("hover:") && !c.startsWith("focus:") && c.length < 32)
      .slice(0, 2)
      .map(cssEscape)
      .join(".");
    if (cls) part += `.${cls}`;
    const parent = node.parentElement;
    if (parent) {
      const siblings = Array.from(parent.children).filter((c) => c.tagName === node!.tagName);
      if (siblings.length > 1) part += `:nth-of-type(${siblings.indexOf(node) + 1})`;
    }
    path.unshift(part);
    node = node.parentElement;
    depth++;
  }
  return path.join(" > ");
}

function cssEscape(s: string): string {
  if (typeof CSS !== "undefined" && CSS.escape) return CSS.escape(s);
  return s.replace(/[^a-zA-Z0-9_-]/g, (c) => `\\${c}`);
}

/** Truncate text to a max length with ellipsis. */
export function truncate(s: string | null | undefined, max: number): string {
  if (!s) return "";
  const t = s.replace(/\s+/g, " ").trim();
  return t.length > max ? t.slice(0, max - 1) + "…" : t;
}

/** Collect data-* attributes from an element. */
export function collectDataAttrs(el: Element): Record<string, string> {
  const out: Record<string, string> = {};
  const attrs = (el as HTMLElement).attributes;
  if (!attrs) return out;
  for (let i = 0; i < attrs.length; i++) {
    const a = attrs[i];
    if (a.name.startsWith("data-") && a.name !== "data-obs-ignore" && a.name !== "data-observe-ignore") {
      out[a.name.slice(5)] = truncate(a.value, 200);
    }
  }
  return out;
}

/** Should this element be masked / not have its value captured? */
export function isSensitiveField(el: Element, opts: ResolvedAutoTrackOptions): boolean {
  const e = el as HTMLInputElement;
  const type = (e.type || "").toLowerCase();
  if (type === "password" || type === "hidden") return true;
  // Browser autocomplete hints
  const ac = (e.getAttribute("autocomplete") || "").toLowerCase();
  if (
    ac.includes("password") ||
    ac.includes("cc-") ||
    ac.includes("credit-card") ||
    ac.includes("one-time-code")
  ) return true;
  const haystack = [
    e.name,
    e.id,
    e.getAttribute("aria-label"),
    e.getAttribute("placeholder"),
    e.getAttribute("data-field"),
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
  for (const needle of opts.maskFields) {
    if (haystack.includes(needle)) return true;
  }
  return false;
}

/** Safe activeElement read. */
export function activeElement(): Element | null {
  try {
    return typeof document !== "undefined" ? document.activeElement : null;
  } catch {
    return null;
  }
}
