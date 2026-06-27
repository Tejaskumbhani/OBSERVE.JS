import type { PluginContext } from "@observejs/browser";

/** Categories that can be individually toggled. */
export interface AutoTrackCategories {
  page: boolean;
  click: boolean;
  form: boolean;
  scroll: boolean;
  mouse: boolean;
  clipboard: boolean;
  visibility: boolean;
  session: boolean;
  online: boolean;
  window: boolean;
}

export interface AutoTrackOptions {
  /** Toggle individual categories. All on by default. */
  categories?: Partial<AutoTrackCategories>;
  /** CSS selectors whose interactions should never produce events. */
  ignoreSelectors?: string[];
  /** Field names / id / aria-label substrings to mask in form events. Case-insensitive. */
  maskFields?: string[];
  /** URL patterns to ignore (in addition to the SDK-level ignoreUrls). */
  ignoreUrls?: Array<string | RegExp>;
  /** Max chars captured for input/button/link text. Default 120. */
  maxTextLength?: number;
  /** Debounce ms for form input changes. Default 400. */
  inputDebounce?: number;
}

export interface ResolvedAutoTrackOptions {
  categories: AutoTrackCategories;
  ignoreSelectors: string[];
  maskFields: string[];
  ignoreUrls: Array<string | RegExp>;
  maxTextLength: number;
  inputDebounce: number;
}

export const DEFAULT_MASK_FIELDS = [
  "password",
  "passwd",
  "pwd",
  "secret",
  "token",
  "apikey",
  "api_key",
  "auth",
  "authorization",
  "ssn",
  "social",
  "credit",
  "card",
  "cvv",
  "cvc",
  "ccv",
  "cardnumber",
  "card_number",
  "pin",
  "otp",
  "mfa",
  "verification",
];

export const DEFAULT_IGNORE_SELECTORS = [
  "[data-obs-ignore]",
  "[data-observe-ignore]",
  ".obs-ignore",
];

const DEFAULT_CATEGORIES: AutoTrackCategories = {
  page: true,
  click: true,
  form: true,
  scroll: true,
  mouse: true,
  clipboard: true,
  visibility: true,
  session: true,
  online: true,
  window: true,
};

export function resolveOptions(input: AutoTrackOptions = {}): ResolvedAutoTrackOptions {
  return {
    categories: { ...DEFAULT_CATEGORIES, ...(input.categories ?? {}) },
    ignoreSelectors: [...DEFAULT_IGNORE_SELECTORS, ...(input.ignoreSelectors ?? [])],
    maskFields: [...DEFAULT_MASK_FIELDS, ...(input.maskFields ?? []).map((s) => s.toLowerCase())],
    ignoreUrls: input.ignoreUrls ?? [],
    maxTextLength: Math.max(16, input.maxTextLength ?? 120),
    inputDebounce: Math.max(0, input.inputDebounce ?? 400),
  };
}

/** Convenience: combines SDK ignoreUrls + plugin ignoreUrls. */
export function shouldIgnoreUrl(
  url: string,
  ctx: PluginContext,
  opts: ResolvedAutoTrackOptions,
): boolean {
  const pats = [...ctx.config.ignoreUrls, ...opts.ignoreUrls];
  if (!url || !pats.length) return false;
  for (const p of pats) {
    if (typeof p === "string" ? url.includes(p) : p.test(url)) return true;
  }
  return false;
}
