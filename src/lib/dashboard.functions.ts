import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

const teamSchema = z.object({ teamId: z.string().uuid() });
const siteSchema = z.object({ siteId: z.string().uuid() });
const rangeSchema = z.object({
  siteId: z.string().uuid(),
  range: z.enum(["24h", "7d", "30d"]),
});

export const getUserTeams = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase
      .from("team_members")
      .select("role, teams:team_id(id, name, slug, owner_user_id, plan)")
      .eq("user_id", context.userId);
    if (error) throw error;
    return (
      data?.map((row) => ({
        id: (row.teams as any).id,
        name: (row.teams as any).name,
        slug: (row.teams as any).slug,
        owner_user_id: (row.teams as any).owner_user_id,
        plan: (row.teams as any).plan,
        role: row.role,
      })) || []
    );
  });

export const getTeamSites = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => teamSchema.parse(input))
  .handler(async ({ context, data }) => {
    const { data: sites, error } = await context.supabase
      .from("sites")
      .select("id, team_id, name, domain, tracking_key, created_at")
      .eq("team_id", data.teamId)
      .order("created_at", { ascending: false });
    if (error) throw error;
    return sites || [];
  });

export const createSite = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) =>
    z
      .object({
        teamId: z.string().uuid(),
        name: z.string().min(1).max(100),
        domain: z.string().min(1).max(255),
      })
      .parse(input)
  )
  .handler(async ({ context, data }) => {
    const { data: site, error } = await context.supabase
      .from("sites")
      .insert({ team_id: data.teamId, name: data.name, domain: data.domain })
      .select()
      .single();
    if (error) throw error;
    return site;
  });

export const deleteSite = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => siteSchema.parse(input))
  .handler(async ({ context, data }) => {
    const { error } = await context.supabase.from("sites").delete().eq("id", data.siteId);
    if (error) throw error;
    return { ok: true };
  });

export const getSiteStats = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => rangeSchema.parse(input))
  .handler(async ({ context, data }) => {
    const hours = data.range === "24h" ? 24 : data.range === "7d" ? 24 * 7 : 24 * 30;
    const since = new Date(Date.now() - hours * 60 * 60 * 1000).toISOString();

    const { data: rows, error } = await context.supabase.rpc("get_site_stats", {
      _site_id: data.siteId,
      _since: since,
    });

    if (error) {
      // Fallback if RPC not yet defined
      const { count: pageviews } = await context.supabase
        .from("events")
        .select("*", { count: "exact", head: true })
        .eq("site_id", data.siteId)
        .gte("timestamp", since)
        .eq("type", "pageview");
      const { count: sessions } = await context.supabase
        .from("sessions")
        .select("*", { count: "exact", head: true })
        .eq("site_id", data.siteId)
        .gte("started_at", since);
      const { count: errors } = await context.supabase
        .from("events")
        .select("*", { count: "exact", head: true })
        .eq("site_id", data.siteId)
        .gte("timestamp", since)
        .eq("type", "error");
      return {
        pageviews: pageviews || 0,
        sessions: sessions || 0,
        errors: errors || 0,
        avgDuration: 0,
      };
    }
    return rows;
  });

export const getRecentEvents = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) =>
    z.object({ siteId: z.string().uuid(), limit: z.number().min(1).max(200).default(50) }).parse(input)
  )
  .handler(async ({ context, data }) => {
    const { data: events, error } = await context.supabase
      .from("events")
      .select("id, type, path, element, data, metadata, timestamp, external_session_id")
      .eq("site_id", data.siteId)
      .order("timestamp", { ascending: false })
      .limit(data.limit);
    if (error) throw error;
    return events || [];
  });

export const getClickHeatmap = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => rangeSchema.parse(input))
  .handler(async ({ context, data }) => {
    const hours = data.range === "24h" ? 24 : data.range === "7d" ? 24 * 7 : 24 * 30;
    const since = new Date(Date.now() - hours * 60 * 60 * 1000).toISOString();
    const { data: rows, error } = await context.supabase
      .from("events")
      .select("element, data")
      .eq("site_id", data.siteId)
      .eq("type", "click")
      .gte("timestamp", since);
    if (error) throw error;
    const counts = new Map<string, number>();
    for (const row of rows || []) {
      const key = row.element || "(unknown)";
      counts.set(key, (counts.get(key) || 0) + 1);
    }
    return Array.from(counts.entries())
      .map(([element, count]) => ({ element, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 30);
  });

export const getErrorFeed = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => rangeSchema.parse(input))
  .handler(async ({ context, data }) => {
    const hours = data.range === "24h" ? 24 : data.range === "7d" ? 24 * 7 : 24 * 30;
    const since = new Date(Date.now() - hours * 60 * 60 * 1000).toISOString();
    const { data: rows, error } = await context.supabase
      .from("events")
      .select("data, path, timestamp, external_session_id")
      .eq("site_id", data.siteId)
      .eq("type", "error")
      .gte("timestamp", since);
    if (error) throw error;
    const groups = new Map<string, { message: string; count: number; lastSeen: string; paths: Set<string> }>();
    for (const row of rows || []) {
      const message = (row.data as any)?.message || "Unknown error";
      const existing = groups.get(message);
      if (existing) {
        existing.count += 1;
        if (row.timestamp > existing.lastSeen) existing.lastSeen = row.timestamp;
        if (row.path) existing.paths.add(row.path);
      } else {
        groups.set(message, {
          message,
          count: 1,
          lastSeen: row.timestamp,
          paths: new Set(row.path ? [row.path] : []),
        });
      }
    }
    return Array.from(groups.values())
      .map((g) => ({ ...g, paths: Array.from(g.paths) }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 20);
  });

export const getNetworkLog = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => rangeSchema.parse(input))
  .handler(async ({ context, data }) => {
    const hours = data.range === "24h" ? 24 : data.range === "7d" ? 24 * 7 : 24 * 30;
    const since = new Date(Date.now() - hours * 60 * 60 * 1000).toISOString();
    const { data: rows, error } = await context.supabase
      .from("events")
      .select("data, timestamp, path, external_session_id")
      .eq("site_id", data.siteId)
      .eq("type", "network")
      .gte("timestamp", since)
      .order("timestamp", { ascending: false })
      .limit(100);
    if (error) throw error;
    return (
      rows?.map((row) => ({
        url: (row.data as any)?.url || "",
        method: (row.data as any)?.method || "",
        status: (row.data as any)?.status || 0,
        duration: (row.data as any)?.duration || 0,
        failed: !!(row.data as any)?.failed,
        error: (row.data as any)?.error,
        timestamp: row.timestamp,
        path: row.path,
      })) || []
    );
  });
