/**
 * Analytics server functions — the Dashboard API.
 *
 * Every helper authorises the caller via `requireSupabaseAuth`, then
 * verifies the requested site belongs to a team the user is on. Reads
 * go through the analytics aggregate tables only — the dashboard
 * never scans raw_events.
 */

import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

const rangeSchema = z.object({
  siteId: z.string().uuid(),
  from: z.string().datetime().optional(),
  to: z.string().datetime().optional(),
});

function defaultRange(from?: string, to?: string) {
  const toDate = to ? new Date(to) : new Date();
  const fromDate = from ? new Date(from) : new Date(toDate.getTime() - 30 * 86_400_000);
  return { from: fromDate.toISOString(), to: toDate.toISOString() };
}

async function assertSiteAccess(siteId: string, supabase: { from: (t: string) => { select: (c: string) => { eq: (col: string, val: string) => { maybeSingle: () => Promise<{ data: unknown; error: unknown }> } } } }) {
  const { data, error } = await supabase
    .from("sites").select("id").eq("id", siteId).maybeSingle();
  if (error || !data) throw new Error("Forbidden: site not accessible");
}

/* ---------- Server functions ---------- */

export const getAnalyticsSummary = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => rangeSchema.parse(d))
  .handler(async ({ data, context }) => {
    await assertSiteAccess(data.siteId, context.supabase);
    const { reads } = await import("./analytics");
    const range = defaultRange(data.from, data.to);
    return reads.getSummary(data.siteId, range);
  });

export const getAnalyticsTrend = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => rangeSchema.parse(d))
  .handler(async ({ data, context }) => {
    await assertSiteAccess(data.siteId, context.supabase);
    const { reads } = await import("./analytics");
    const range = defaultRange(data.from, data.to);
    return reads.getTrend(data.siteId, reads.toDayRange(range));
  });

export const getAnalyticsHourly = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => rangeSchema.parse(d))
  .handler(async ({ data, context }) => {
    await assertSiteAccess(data.siteId, context.supabase);
    const { reads } = await import("./analytics");
    return reads.getHourly(data.siteId, defaultRange(data.from, data.to));
  });

const topInput = rangeSchema.extend({ limit: z.number().int().positive().max(100).optional() });

export const getTopPages = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => topInput.parse(d))
  .handler(async ({ data, context }) => {
    await assertSiteAccess(data.siteId, context.supabase);
    const { reads } = await import("./analytics");
    return reads.getTopPages(data.siteId, reads.toDayRange(defaultRange(data.from, data.to)), data.limit);
  });

export const getTopReferrers = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => topInput.parse(d))
  .handler(async ({ data, context }) => {
    await assertSiteAccess(data.siteId, context.supabase);
    const { reads } = await import("./analytics");
    return reads.getTopReferrers(data.siteId, reads.toDayRange(defaultRange(data.from, data.to)), data.limit);
  });

export const getTopDevices = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => topInput.parse(d))
  .handler(async ({ data, context }) => {
    await assertSiteAccess(data.siteId, context.supabase);
    const { reads } = await import("./analytics");
    return reads.getTopDevices(data.siteId, reads.toDayRange(defaultRange(data.from, data.to)), data.limit);
  });

export const getTopBrowsers = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => topInput.parse(d))
  .handler(async ({ data, context }) => {
    await assertSiteAccess(data.siteId, context.supabase);
    const { reads } = await import("./analytics");
    return reads.getTopBrowsers(data.siteId, reads.toDayRange(defaultRange(data.from, data.to)), data.limit);
  });

export const getTopCountries = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => topInput.parse(d))
  .handler(async ({ data, context }) => {
    await assertSiteAccess(data.siteId, context.supabase);
    const { reads } = await import("./analytics");
    return reads.getTopCountries(data.siteId, reads.toDayRange(defaultRange(data.from, data.to)), data.limit);
  });

export const getTrafficSources = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => rangeSchema.parse(d))
  .handler(async ({ data, context }) => {
    await assertSiteAccess(data.siteId, context.supabase);
    const { reads } = await import("./analytics");
    return reads.getTrafficSources(data.siteId, reads.toDayRange(defaultRange(data.from, data.to)));
  });

export const getRecentSessions = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) =>
    z.object({ siteId: z.string().uuid(), limit: z.number().int().positive().max(200).optional() }).parse(d))
  .handler(async ({ data, context }) => {
    await assertSiteAccess(data.siteId, context.supabase);
    const { reads } = await import("./analytics");
    return reads.getRecentSessions(data.siteId, data.limit);
  });

export const getActiveSessions = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) =>
    z.object({ siteId: z.string().uuid(), withinMin: z.number().int().positive().max(120).optional() }).parse(d))
  .handler(async ({ data, context }) => {
    await assertSiteAccess(data.siteId, context.supabase);
    const { reads } = await import("./analytics");
    return reads.getActiveSessions(data.siteId, data.withinMin);
  });

export const getDashboardOverview = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => rangeSchema.parse(d))
  .handler(async ({ data, context }) => {
    await assertSiteAccess(data.siteId, context.supabase);
    const { reads } = await import("./analytics");
    const range = defaultRange(data.from, data.to);
    const dayR = reads.toDayRange(range);
    const [summary, trend, hourly, pages, referrers, devices, browsers, countries, sources, active] = await Promise.all([
      reads.getSummary(data.siteId, range),
      reads.getTrend(data.siteId, dayR),
      reads.getHourly(data.siteId, range),
      reads.getTopPages(data.siteId, dayR, 10),
      reads.getTopReferrers(data.siteId, dayR, 10),
      reads.getTopDevices(data.siteId, dayR, 10),
      reads.getTopBrowsers(data.siteId, dayR, 10),
      reads.getTopCountries(data.siteId, dayR, 10),
      reads.getTrafficSources(data.siteId, dayR),
      reads.getActiveSessions(data.siteId, 5),
    ]);
    return { summary, trend, hourly, pages, referrers, devices, browsers, countries, sources, active };
  });
