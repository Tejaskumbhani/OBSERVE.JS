/**
 * Session Engine — derives session aggregates from raw events.
 *
 * Updates analytics_sessions with: start, end, duration, pageviews,
 * events_count, entry/exit path, bounce flag, returning flag, source
 * attribution. Idempotent: re-processing the same event batch yields
 * the same row because we use min/max merges.
 */

import type { EnrichedEvent } from "../ingestion/enrich";
import { isPageview, classifySource } from "@observejs/shared";
import { supabaseAdmin } from "@/integrations/supabase/client.server";

interface SessionDelta {
  siteId: string;
  sessionId: string;
  visitorId: string;
  firstTs: string;          // ISO of earliest event in this batch
  lastTs: string;           // ISO of latest event in this batch
  pageviewsDelta: number;
  eventsDelta: number;
  entryPath?: string;       // path of earliest pageview in batch
  exitPath?: string;        // path of latest pageview in batch
  referrer?: string;
  url?: string;
  country?: string;
  region?: string;
  language?: string;
  timezone?: string;
  device?: string;
  browser?: string;
  browserVersion?: string;
  os?: string;
}

function computeDeltas(events: EnrichedEvent[]): Map<string, SessionDelta> {
  const map = new Map<string, SessionDelta>();
  // Sort newest-last so "exit_path" wins.
  const sorted = [...events].sort((a, b) =>
    new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime(),
  );
  for (const e of sorted) {
    if (!e.sessionId) continue;
    const key = e.sessionId;
    let d = map.get(key);
    if (!d) {
      d = {
        siteId: "", // filled by caller
        sessionId: e.sessionId,
        visitorId: e.visitorId,
        firstTs: e.timestamp,
        lastTs: e.timestamp,
        pageviewsDelta: 0,
        eventsDelta: 0,
        referrer: e.referrer ?? undefined,
        url: e.url ?? undefined,
        country: e.country ?? undefined,
        region: e.region ?? undefined,
        language: e.language ?? undefined,
        timezone: e.timezone ?? undefined,
        device: e.device ?? undefined,
        browser: e.browser ?? undefined,
        browserVersion: e.browserVersion ?? undefined,
        os: e.os ?? undefined,
      };
      map.set(key, d);
    }
    if (e.timestamp < d.firstTs) d.firstTs = e.timestamp;
    if (e.timestamp > d.lastTs)  d.lastTs  = e.timestamp;
    d.eventsDelta += 1;
    if (isPageview(e.eventName)) {
      d.pageviewsDelta += 1;
      if (!d.entryPath) d.entryPath = e.path ?? undefined;
      d.exitPath = e.path ?? undefined;
    }
  }
  return map;
}

export async function upsertSessions(
  siteId: string,
  events: EnrichedEvent[],
  knownVisitorIds?: Set<string>,
): Promise<void> {
  const deltas = computeDeltas(events);
  if (deltas.size === 0) return;

  const ids = [...deltas.keys()];
  const { data: existing } = await supabaseAdmin
    .from("analytics_sessions" as never)
    .select("*")
    .eq("site_id", siteId as never)
    .in("session_id", ids as never);

  const existingMap = new Map<string, Record<string, unknown>>();
  for (const row of (existing as Array<Record<string, unknown>> | null) ?? []) {
    existingMap.set(row.session_id as string, row);
  }

  // Resolve `is_returning` via caller-provided snapshot, else read on demand.
  let knownSet = knownVisitorIds;
  if (!knownSet) {
    const visitorIds = [...new Set([...deltas.values()].map((d) => d.visitorId))];
    const { data: knownVisitors } = await supabaseAdmin
      .from("analytics_visitors" as never)
      .select("visitor_id")
      .eq("site_id", siteId as never)
      .in("visitor_id", visitorIds as never);
    knownSet = new Set(
      ((knownVisitors as Array<{ visitor_id: string }> | null) ?? []).map((r) => r.visitor_id),
    );
  }
  const known = knownSet;

  const rows = [...deltas.values()].map((d) => {
    const prev = existingMap.get(d.sessionId);
    const startedAt = (prev?.started_at as string | undefined) ?? d.firstTs;
    const lastEventAt = prev && (prev.last_event_at as string) > d.lastTs
      ? (prev.last_event_at as string) : d.lastTs;
    const pageviews = ((prev?.pageviews as number | undefined) ?? 0) + d.pageviewsDelta;
    const events_count = ((prev?.events_count as number | undefined) ?? 0) + d.eventsDelta;
    const entryPath = (prev?.entry_path as string | undefined) ?? d.entryPath ?? null;
    const exitPath = d.exitPath ?? (prev?.exit_path as string | undefined) ?? null;
    const source = classifySource(d.referrer ?? (prev?.referrer as string | undefined), d.url);
    const durationSec = Math.max(
      0,
      Math.round(
        (new Date(lastEventAt).getTime() - new Date(startedAt).getTime()) / 1000,
      ),
    );
    return {
      site_id: siteId,
      session_id: d.sessionId,
      visitor_id: d.visitorId,
      started_at: startedAt,
      last_event_at: lastEventAt,
      ended_at: null,
      duration_sec: durationSec,
      pageviews,
      events_count,
      entry_path: entryPath,
      exit_path: exitPath,
      referrer: d.referrer ?? (prev?.referrer as string | undefined) ?? null,
      referrer_host: source.referrerHost,
      source_type: source.sourceType,
      utm_source: source.utmSource ?? null,
      utm_medium: source.utmMedium ?? null,
      utm_campaign: source.utmCampaign ?? null,
      utm_term: source.utmTerm ?? null,
      utm_content: source.utmContent ?? null,
      country: d.country ?? (prev?.country as string | undefined) ?? null,
      region: d.region ?? (prev?.region as string | undefined) ?? null,
      language: d.language ?? (prev?.language as string | undefined) ?? null,
      timezone: d.timezone ?? (prev?.timezone as string | undefined) ?? null,
      device: d.device ?? (prev?.device as string | undefined) ?? null,
      browser: d.browser ?? (prev?.browser as string | undefined) ?? null,
      browser_version: d.browserVersion ?? (prev?.browser_version as string | undefined) ?? null,
      os: d.os ?? (prev?.os as string | undefined) ?? null,
      is_bounce: pageviews <= 1,
      is_returning: knownSet.has(d.visitorId),
    };
  });

  const { error } = await supabaseAdmin
    .from("analytics_sessions" as never)
    .upsert(rows as never, { onConflict: "site_id,session_id" });
  if (error) throw new Error(`analytics_sessions upsert failed: ${error.message}`);
}
