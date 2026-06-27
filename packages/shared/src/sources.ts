/**
 * @observejs/shared — Traffic source classification.
 *
 * Given a referrer URL and UTM params, produces a normalised source.
 * Used by the Analytics Worker so every plugin / API agrees on what
 * "google → search" or "direct → none" means.
 */

const SEARCH_ENGINES = new Set([
  "google", "bing", "yahoo", "duckduckgo", "baidu", "yandex",
  "ecosia", "qwant", "kagi", "brave",
]);
const SOCIAL = new Set([
  "facebook", "twitter", "x", "linkedin", "instagram", "tiktok",
  "reddit", "pinterest", "youtube", "threads", "mastodon", "bsky",
]);

export type SourceType = "direct" | "search" | "social" | "referral" | "campaign" | "email";

export interface SourceClassification {
  sourceType: SourceType;
  referrerHost: string;
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  utmTerm?: string;
  utmContent?: string;
}

function safeUrl(input: string | null | undefined): URL | null {
  if (!input) return null;
  try { return new URL(input); } catch { return null; }
}

function rootDomain(host: string): string {
  return host.replace(/^www\./i, "").toLowerCase();
}

export function classifySource(referrer: string | null | undefined, url: string | null | undefined): SourceClassification {
  const ref = safeUrl(referrer);
  const cur = safeUrl(url);
  const params = cur?.searchParams;

  const utm = {
    utmSource:   params?.get("utm_source")   ?? undefined,
    utmMedium:   params?.get("utm_medium")   ?? undefined,
    utmCampaign: params?.get("utm_campaign") ?? undefined,
    utmTerm:     params?.get("utm_term")     ?? undefined,
    utmContent:  params?.get("utm_content")  ?? undefined,
  };

  if (utm.utmSource || utm.utmCampaign || utm.utmMedium) {
    const medium = (utm.utmMedium ?? "").toLowerCase();
    let sourceType: SourceType = "campaign";
    if (medium === "email") sourceType = "email";
    else if (medium === "social") sourceType = "social";
    else if (medium === "organic") sourceType = "search";
    else if (medium === "referral") sourceType = "referral";
    return { sourceType, referrerHost: ref ? rootDomain(ref.host) : "(direct)", ...utm };
  }

  if (!ref || (cur && ref.host === cur.host)) {
    return { sourceType: "direct", referrerHost: "(direct)", ...utm };
  }

  const host = rootDomain(ref.host);
  const root = host.split(".")[0];
  if (SEARCH_ENGINES.has(root)) return { sourceType: "search", referrerHost: host, ...utm };
  if (SOCIAL.has(root))         return { sourceType: "social", referrerHost: host, ...utm };
  return { sourceType: "referral", referrerHost: host, ...utm };
}
