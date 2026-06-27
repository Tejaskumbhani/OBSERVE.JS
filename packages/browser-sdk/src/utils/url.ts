import type { UtmParams } from "../types";

export function currentUrl(): { url: string; path: string; referrer: string } {
  if (typeof window === "undefined") return { url: "", path: "", referrer: "" };
  return {
    url: window.location.href,
    path: window.location.pathname + window.location.search,
    referrer: document.referrer || "",
  };
}

export function parseUtm(search: string = typeof window !== "undefined" ? window.location.search : ""): UtmParams {
  if (!search) return {};
  const params = new URLSearchParams(search.startsWith("?") ? search.slice(1) : search);
  const utm: UtmParams = {};
  const map: Array<[string, keyof UtmParams]> = [
    ["utm_source", "source"],
    ["utm_medium", "medium"],
    ["utm_campaign", "campaign"],
    ["utm_term", "term"],
    ["utm_content", "content"],
  ];
  for (const [q, k] of map) {
    const v = params.get(q);
    if (v) utm[k] = v;
  }
  return utm;
}

export function matchIgnore(url: string, list: Array<string | RegExp>): boolean {
  if (!url || !list?.length) return false;
  for (const pat of list) {
    if (typeof pat === "string") {
      if (url.includes(pat)) return true;
    } else if (pat instanceof RegExp && pat.test(url)) return true;
  }
  return false;
}
