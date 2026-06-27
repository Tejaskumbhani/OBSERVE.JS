/**
 * Analytics read helpers — the ONLY way the dashboard reads analytics.
 *
 * Every helper queries one or more aggregate tables. Raw event scans
 * are intentionally not exposed here so the dashboard cannot regress
 * to a "SELECT * FROM raw_events" pattern.
 */

import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { bounceRate, pagesPerSession } from "@observejs/shared";

export interface DateRange { from: string; to: string }   // ISO datetimes
export interface DayRange  { fromDay: string; toDay: string } // YYYY-MM-DD

function dayOf(iso: string): string { return iso.slice(0, 10); }

export function toDayRange(r: DateRange): DayRange {
  return { fromDay: dayOf(r.from), toDay: dayOf(r.to) };
}

/* ---------- Summary ---------- */

export async function getSummary(siteId: string, range: DateRange) {
  const { fromDay, toDay } = toDayRange(range);

  const [{ data: daily }, { data: sessionsAgg }] = await Promise.all([
    supabaseAdmin.from("agg_daily_visitors" as never)
      .select("visitors, sessions, pageviews, day")
      .eq("site_id", siteId).gte("day", fromDay).lte("day", toDay),
    supabaseAdmin.from("analytics_sessions" as never)
      .select("session_id, duration_sec, pageviews, is_bounce, is_returning, started_at")
      .eq("site_id", siteId).gte("started_at", range.from).lte("started_at", range.to),
  ]);

  const days = (daily as Array<{ visitors: number; sessions: number; pageviews: number }> | null) ?? [];
  const sessions = (sessionsAgg as Array<{ duration_sec: number; is_bounce: boolean; is_returning: boolean }> | null) ?? [];

  const visitors  = days.reduce((s, d) => s + d.visitors, 0);
  const sessionsT = days.reduce((s, d) => s + d.sessions, 0);
  const pageviews = days.reduce((s, d) => s + d.pageviews, 0);
  const bounced   = sessions.filter((s) => s.is_bounce).length;
  const totalDuration = sessions.reduce((s, x) => s + (x.duration_sec ?? 0), 0);
  const returning = sessions.filter((s) => s.is_returning).length;

  return {
    visitors, sessions: sessionsT, pageviews,
    new_visitors: visitors - returning > 0 ? visitors - returning : 0,
    returning_visitors: returning,
    bounce_rate: bounceRate(sessions.length || sessionsT, bounced),
    avg_session_duration: sessions.length ? Math.round(totalDuration / sessions.length) : 0,
    pages_per_session: pagesPerSession(pageviews, sessionsT),
  };
}

/* ---------- Trends ---------- */

export async function getTrend(siteId: string, range: DayRange) {
  const { data } = await supabaseAdmin.from("agg_daily_visitors" as never)
    .select("day, visitors, sessions, pageviews")
    .eq("site_id", siteId).gte("day", range.fromDay).lte("day", range.toDay)
    .order("day", { ascending: true });
  return (data as Array<{ day: string; visitors: number; sessions: number; pageviews: number }> | null) ?? [];
}

export async function getHourly(siteId: string, range: DateRange) {
  const { data } = await supabaseAdmin.from("agg_hourly_traffic" as never)
    .select("hour_ts, visitors, sessions, pageviews, events_count")
    .eq("site_id", siteId).gte("hour_ts", range.from).lte("hour_ts", range.to)
    .order("hour_ts", { ascending: true });
  return (data as Array<{ hour_ts: string; visitors: number; sessions: number; pageviews: number; events_count: number }> | null) ?? [];
}

/* ---------- Dimensional reads ---------- */

async function topDimension(table: string, col: string, siteId: string, range: DayRange, limit = 25) {
  const { data } = await supabaseAdmin.from(table as never)
    .select(`${col}, visits, visitors`)
    .eq("site_id", siteId).gte("day", range.fromDay).lte("day", range.toDay);
  const map = new Map<string, { visits: number; visitors: number }>();
  for (const r of (data as Array<Record<string, unknown>> | null) ?? []) {
    const k = String(r[col]);
    const prev = map.get(k) ?? { visits: 0, visitors: 0 };
    map.set(k, { visits: prev.visits + (r.visits as number), visitors: prev.visitors + (r.visitors as number) });
  }
  return [...map.entries()]
    .map(([key, v]) => ({ key, ...v }))
    .sort((a, b) => b.visits - a.visits)
    .slice(0, limit);
}

export const getTopPages     = (siteId: string, r: DayRange, n?: number) => topDimension("agg_daily_pageviews",  "path",          siteId, r, n)
  .then((rows) => rows.map(({ key, visits, visitors }) => ({ path: key, views: visits, visitors })));
export const getTopReferrers = (siteId: string, r: DayRange, n?: number) => topDimension("agg_daily_referrers",  "referrer_host", siteId, r, n);
export const getTopDevices   = (siteId: string, r: DayRange, n?: number) => topDimension("agg_daily_devices",    "device",        siteId, r, n);
export const getTopBrowsers  = (siteId: string, r: DayRange, n?: number) => topDimension("agg_daily_browsers",   "browser",       siteId, r, n);
export const getTopCountries = (siteId: string, r: DayRange, n?: number) => topDimension("agg_daily_countries",  "country",       siteId, r, n);

export async function getTrafficSources(siteId: string, range: DayRange) {
  const { data } = await supabaseAdmin.from("agg_daily_referrers" as never)
    .select("source_type, visits, visitors")
    .eq("site_id", siteId).gte("day", range.fromDay).lte("day", range.toDay);
  const map = new Map<string, { visits: number; visitors: number }>();
  for (const r of (data as Array<{ source_type: string; visits: number; visitors: number }> | null) ?? []) {
    const prev = map.get(r.source_type) ?? { visits: 0, visitors: 0 };
    map.set(r.source_type, { visits: prev.visits + r.visits, visitors: prev.visitors + r.visitors });
  }
  return [...map.entries()].map(([source_type, v]) => ({ source_type, ...v }))
    .sort((a, b) => b.visits - a.visits);
}

/* ---------- Sessions / Visitors ---------- */

export interface RecentSessionRow {
  session_id: string; visitor_id: string;
  started_at: string; last_event_at: string;
  duration_sec: number; pageviews: number;
  entry_path: string | null; exit_path: string | null;
  country: string | null; device: string | null; browser: string | null;
  source_type: string | null; referrer_host: string | null;
  is_bounce: boolean; is_returning: boolean;
}

export async function getRecentSessions(siteId: string, limit = 50): Promise<RecentSessionRow[]> {
  const { data } = await supabaseAdmin.from("analytics_sessions" as never)
    .select("session_id, visitor_id, started_at, last_event_at, duration_sec, pageviews, entry_path, exit_path, country, device, browser, source_type, referrer_host, is_bounce, is_returning")
    .eq("site_id", siteId).order("last_event_at", { ascending: false }).limit(limit);
  return (data as RecentSessionRow[] | null) ?? [];
}

export async function getActiveSessions(siteId: string, withinMin = 5) {
  const cutoff = new Date(Date.now() - withinMin * 60_000).toISOString();
  const { count } = await supabaseAdmin.from("analytics_sessions" as never)
    .select("session_id", { count: "exact", head: true })
    .eq("site_id", siteId).gte("last_event_at", cutoff);
  return count ?? 0;
}
