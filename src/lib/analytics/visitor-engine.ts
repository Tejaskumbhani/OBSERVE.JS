/**
 * Visitor Engine — maintains analytics_visitors lifetime rollups.
 */

import type { EnrichedEvent } from "../ingestion/enrich";
import { isPageview } from "@observejs/shared";
import { supabaseAdmin } from "@/integrations/supabase/client.server";

interface VisitorDelta {
  visitorId: string;
  firstTs: string;
  lastTs: string;
  sessionIds: Set<string>;
  pageviewsDelta: number;
  eventsDelta: number;
  country?: string;
  device?: string;
  browser?: string;
  os?: string;
}

export async function upsertVisitors(
  siteId: string,
  events: EnrichedEvent[],
  knownSessionIds?: Set<string>,
): Promise<void> {
  const deltas = new Map<string, VisitorDelta>();
  for (const e of events) {
    if (!e.visitorId) continue;
    let d = deltas.get(e.visitorId);
    if (!d) {
      d = {
        visitorId: e.visitorId,
        firstTs: e.timestamp,
        lastTs: e.timestamp,
        sessionIds: new Set(),
        pageviewsDelta: 0,
        eventsDelta: 0,
        country: e.country ?? undefined,
        device: e.device ?? undefined,
        browser: e.browser ?? undefined,
        os: e.os ?? undefined,
      };
      deltas.set(e.visitorId, d);
    }
    if (e.timestamp < d.firstTs) d.firstTs = e.timestamp;
    if (e.timestamp > d.lastTs)  d.lastTs  = e.timestamp;
    d.sessionIds.add(e.sessionId);
    d.eventsDelta += 1;
    if (isPageview(e.eventName)) d.pageviewsDelta += 1;
  }
  if (deltas.size === 0) return;

  const ids = [...deltas.keys()];
  const { data: existing } = await supabaseAdmin
    .from("analytics_visitors" as never)
    .select("*")
    .eq("site_id", siteId as never)
    .in("visitor_id", ids as never);
  const existingMap = new Map<string, Record<string, unknown>>();
  for (const row of (existing as Array<Record<string, unknown>> | null) ?? []) {
    existingMap.set(row.visitor_id as string, row);
  }

  // For accurate total_sessions we count how many of this batch's sessions
  // didn't already exist in analytics_sessions BEFORE the analytics worker
  // ran. The caller passes a pre-batch snapshot; without one we read from
  // the table (works if visitor-engine runs first, races otherwise).
  let known = knownSessionIds;
  if (!known) {
    const allSessionIds = [...new Set([...deltas.values()].flatMap((d) => [...d.sessionIds]))];
    const { data: knownSessions } = await supabaseAdmin
      .from("analytics_sessions" as never)
      .select("session_id")
      .eq("site_id", siteId as never)
      .in("session_id", allSessionIds as never);
    known = new Set(
      ((knownSessions as Array<{ session_id: string }> | null) ?? []).map((r) => r.session_id),
    );
  }
  const knownSessions = known;

  const rows = [...deltas.values()].map((d) => {
    const prev = existingMap.get(d.visitorId);
    const firstSeen = (prev?.first_seen as string | undefined) ?? d.firstTs;
    const lastSeen = prev && (prev.last_seen as string) > d.lastTs
      ? (prev.last_seen as string) : d.lastTs;
    const known = knownByVisitor.get(d.visitorId) ?? new Set();
    const newSessions = [...d.sessionIds].filter((s) => !known.has(s)).length;
    return {
      site_id: siteId,
      visitor_id: d.visitorId,
      first_seen: firstSeen,
      last_seen: lastSeen,
      total_sessions: ((prev?.total_sessions as number | undefined) ?? 0) + newSessions,
      total_pageviews: ((prev?.total_pageviews as number | undefined) ?? 0) + d.pageviewsDelta,
      total_events: ((prev?.total_events as number | undefined) ?? 0) + d.eventsDelta,
      country: d.country ?? (prev?.country as string | undefined) ?? null,
      device: d.device ?? (prev?.device as string | undefined) ?? null,
      browser: d.browser ?? (prev?.browser as string | undefined) ?? null,
      os: d.os ?? (prev?.os as string | undefined) ?? null,
    };
  });

  const { error } = await supabaseAdmin
    .from("analytics_visitors" as never)
    .upsert(rows as never, { onConflict: "site_id,visitor_id" });
  if (error) throw new Error(`analytics_visitors upsert failed: ${error.message}`);
}
