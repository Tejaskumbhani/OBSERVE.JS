/**
 * Aggregation Engine — daily and hourly rollups.
 *
 * Each call computes the delta produced by a single batch and merges
 * it into the matching aggregate row(s). Read-modify-write pattern is
 * used to stay portable across Postgres / Cloudflare D1; switch to a
 * Postgres UPSERT … SET col = col + EXCLUDED.col when scale demands.
 */

import type { EnrichedEvent } from "../ingestion/enrich";
import { isPageview, classifySource } from "@observejs/shared";
import { supabaseAdmin } from "@/integrations/supabase/client.server";

function dayKey(ts: string): string {
  return new Date(ts).toISOString().slice(0, 10);
}
function hourKey(ts: string): string {
  const d = new Date(ts);
  d.setUTCMinutes(0, 0, 0);
  return d.toISOString();
}

interface Counter { visits: number; visitors: Set<string> }
function counter(): Counter { return { visits: 0, visitors: new Set() }; }

async function bulkMerge(
  table: string,
  conflictCols: string[],
  rows: Record<string, unknown>[],
  countCols: ("visits" | "visitors" | "views" | "sessions" | "pageviews" | "events_count")[],
): Promise<void> {
  if (rows.length === 0) return;
  // Fetch existing for the keys we touch
  const orFilter = rows
    .map((r) => conflictCols.map((c) => `${c}.eq.${JSON.stringify(r[c])}`).join(","))
    .map((s) => `and(${s})`)
    .join(",");
  const { data: existing } = await supabaseAdmin
    .from(table as never)
    .select("*")
    .or(orFilter);
  const key = (r: Record<string, unknown>) => conflictCols.map((c) => String(r[c])).join("|");
  const prevMap = new Map<string, Record<string, unknown>>();
  for (const row of (existing as Array<Record<string, unknown>> | null) ?? []) {
    prevMap.set(key(row), row);
  }
  const merged = rows.map((r) => {
    const prev = prevMap.get(key(r));
    const out = { ...r };
    for (const col of countCols) {
      out[col] = ((prev?.[col] as number | undefined) ?? 0) + ((r[col] as number | undefined) ?? 0);
    }
    return out;
  });
  const { error } = await supabaseAdmin
    .from(table as never)
    .upsert(merged as never, { onConflict: conflictCols.join(",") });
  if (error) throw new Error(`${table} merge failed: ${error.message}`);
}

export async function aggregatePageviews(siteId: string, events: EnrichedEvent[]): Promise<void> {
  const byDayPath = new Map<string, Counter>();
  const byDay = new Map<string, { visits: number; sessions: Set<string>; visitors: Set<string>; pageviews: number }>();
  const byHour = new Map<string, { visits: number; sessions: Set<string>; visitors: Set<string>; pageviews: number; events: number }>();
  const byDayCountry = new Map<string, Counter>();
  const byDayDevice = new Map<string, Counter>();
  const byDayBrowser = new Map<string, Counter>();
  const byDayReferrer = new Map<string, Counter & { sourceType: string }>();
  const byDayUtm = new Map<string, Counter & { source: string; medium: string; campaign: string }>();

  for (const e of events) {
    const d = dayKey(e.timestamp);
    const h = hourKey(e.timestamp);

    // hourly traffic (all events)
    let hAgg = byHour.get(h);
    if (!hAgg) { hAgg = { visits: 0, sessions: new Set(), visitors: new Set(), pageviews: 0, events: 0 }; byHour.set(h, hAgg); }
    hAgg.events += 1;
    hAgg.sessions.add(e.sessionId);
    hAgg.visitors.add(e.visitorId);

    if (isPageview(e.eventName)) {
      hAgg.pageviews += 1;

      const path = e.path || "/";
      const pkey = `${d}|${path}`;
      let p = byDayPath.get(pkey);
      if (!p) { p = counter(); byDayPath.set(pkey, p); }
      p.visits += 1; p.visitors.add(e.visitorId);

      let day = byDay.get(d);
      if (!day) { day = { visits: 0, sessions: new Set(), visitors: new Set(), pageviews: 0 }; byDay.set(d, day); }
      day.pageviews += 1; day.sessions.add(e.sessionId); day.visitors.add(e.visitorId);

      if (e.country) {
        const ck = `${d}|${e.country}`;
        let c = byDayCountry.get(ck); if (!c) { c = counter(); byDayCountry.set(ck, c); }
        c.visits += 1; c.visitors.add(e.visitorId);
      }
      if (e.device) {
        const ck = `${d}|${e.device}`;
        let c = byDayDevice.get(ck); if (!c) { c = counter(); byDayDevice.set(ck, c); }
        c.visits += 1; c.visitors.add(e.visitorId);
      }
      if (e.browser) {
        const ck = `${d}|${e.browser}`;
        let c = byDayBrowser.get(ck); if (!c) { c = counter(); byDayBrowser.set(ck, c); }
        c.visits += 1; c.visitors.add(e.visitorId);
      }

      const src = classifySource(e.referrer, e.url);
      const rk = `${d}|${src.referrerHost}`;
      let r = byDayReferrer.get(rk);
      if (!r) { r = { ...counter(), sourceType: src.sourceType }; byDayReferrer.set(rk, r); }
      r.visits += 1; r.visitors.add(e.visitorId);

      if (src.utmSource || src.utmMedium || src.utmCampaign) {
        const ukey = `${d}|${src.utmSource ?? ""}|${src.utmMedium ?? ""}|${src.utmCampaign ?? ""}`;
        let u = byDayUtm.get(ukey);
        if (!u) {
          u = { ...counter(), source: src.utmSource ?? "", medium: src.utmMedium ?? "", campaign: src.utmCampaign ?? "" };
          byDayUtm.set(ukey, u);
        }
        u.visits += 1; u.visitors.add(e.visitorId);
      }
    }
  }

  // Hourly traffic (one row per hour bucket)
  const hourlyRows = [...byHour.entries()].map(([h, v]) => ({
    site_id: siteId, hour_ts: h,
    visitors: v.visitors.size, sessions: v.sessions.size,
    pageviews: v.pageviews, events_count: v.events,
  }));
  await bulkMerge("agg_hourly_traffic", ["site_id", "hour_ts"], hourlyRows,
    ["visitors", "sessions", "pageviews", "events_count"]);

  // Daily site totals (agg_daily_visitors)
  const dailyRows = [...byDay.entries()].map(([d, v]) => ({
    site_id: siteId, day: d,
    visitors: v.visitors.size, sessions: v.sessions.size, pageviews: v.pageviews,
  }));
  await bulkMerge("agg_daily_visitors", ["site_id", "day"], dailyRows,
    ["visitors", "sessions", "pageviews"]);

  // Daily per-path pageviews
  const pageRows = [...byDayPath.entries()].map(([k, c]) => {
    const [day, ...rest] = k.split("|");
    return { site_id: siteId, day, path: rest.join("|"), views: c.visits, visitors: c.visitors.size };
  });
  await bulkMerge("agg_daily_pageviews", ["site_id", "day", "path"], pageRows, ["views", "visitors"]);

  const mkRows = <T extends Record<string, unknown>>(
    map: Map<string, T & { visits: number; visitors: Set<string> }>,
    extract: (k: string, v: T & { visits: number; visitors: Set<string> }) => Record<string, unknown>,
  ) => [...map.entries()].map(([k, v]) => ({
    ...extract(k, v), visits: v.visits, visitors: v.visitors.size,
  }));

  await bulkMerge("agg_daily_countries", ["site_id", "day", "country"], mkRows(byDayCountry, (k) => {
    const [day, country] = k.split("|"); return { site_id: siteId, day, country };
  }), ["visits", "visitors"]);

  await bulkMerge("agg_daily_devices", ["site_id", "day", "device"], mkRows(byDayDevice, (k) => {
    const [day, device] = k.split("|"); return { site_id: siteId, day, device };
  }), ["visits", "visitors"]);

  await bulkMerge("agg_daily_browsers", ["site_id", "day", "browser"], mkRows(byDayBrowser, (k) => {
    const [day, browser] = k.split("|"); return { site_id: siteId, day, browser };
  }), ["visits", "visitors"]);

  await bulkMerge("agg_daily_referrers", ["site_id", "day", "referrer_host"], mkRows(byDayReferrer, (k, v) => {
    const [day, host] = k.split("|");
    return { site_id: siteId, day, referrer_host: host, source_type: v.sourceType };
  }), ["visits", "visitors"]);

  await bulkMerge("agg_daily_utm",
    ["site_id", "day", "utm_source", "utm_medium", "utm_campaign"],
    [...byDayUtm.values()].map((u) => ({
      site_id: siteId,
      day: [...byDayUtm.entries()].find(([, val]) => val === u)![0].split("|")[0],
      utm_source: u.source, utm_medium: u.medium, utm_campaign: u.campaign,
      visits: u.visits, visitors: u.visitors.size,
    })),
    ["visits", "visitors"],
  );
}
