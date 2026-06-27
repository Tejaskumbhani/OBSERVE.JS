import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

/* ----------------------------- Workspace CRUD ----------------------------- */

export const createWorkspace = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) =>
    z.object({ name: z.string().min(1).max(100) }).parse(input),
  )
  .handler(async ({ context, data }) => {
    const slug =
      "team-" +
      Math.random().toString(36).slice(2, 10) +
      Date.now().toString(36).slice(-4);

    const { data: team, error } = await (context.supabase as any)
      .from("teams")
      .insert({
        name: data.name.trim(),
        slug,
        owner_user_id: context.userId,
      })
      .select("id, name, slug, plan")
      .single();
    if (error) throw error;

    const { error: memErr } = await (context.supabase as any)
      .from("team_members")
      .insert({ team_id: team.id, user_id: context.userId, role: "owner" });
    if (memErr) throw memErr;

    return team;
  });

export const updateWorkspace = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) =>
    z
      .object({
        teamId: z.string().uuid(),
        name: z.string().min(1).max(100).optional(),
      })
      .parse(input),
  )
  .handler(async ({ context, data }) => {
    const payload: Record<string, unknown> = {};
    if (data.name) payload.name = data.name.trim();
    if (Object.keys(payload).length === 0) return { ok: true };
    const { error } = await (context.supabase as any)
      .from("teams")
      .update(payload)
      .eq("id", data.teamId);
    if (error) throw error;
    return { ok: true };
  });

/* ----------------------------- Workspace usage ---------------------------- */

export const getWorkspaceUsage = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) =>
    z.object({ teamId: z.string().uuid() }).parse(input),
  )
  .handler(async ({ context, data }) => {
    const sinceMonth = new Date();
    sinceMonth.setDate(1);
    sinceMonth.setHours(0, 0, 0, 0);

    const since24h = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();

    const { data: sites } = await context.supabase
      .from("sites")
      .select("id, name, domain, tracking_key, created_at")
      .eq("team_id", data.teamId);

    const siteIds = (sites ?? []).map((s) => s.id);

    let monthEvents = 0;
    let last24hEvents = 0;
    let monthSessions = 0;
    let monthErrors = 0;

    if (siteIds.length > 0) {
      const { count: evCount } = await context.supabase
        .from("events")
        .select("*", { count: "exact", head: true })
        .in("site_id", siteIds)
        .gte("timestamp", sinceMonth.toISOString());
      monthEvents = evCount ?? 0;

      const { count: ev24Count } = await context.supabase
        .from("events")
        .select("*", { count: "exact", head: true })
        .in("site_id", siteIds)
        .gte("timestamp", since24h);
      last24hEvents = ev24Count ?? 0;

      const { count: sCount } = await context.supabase
        .from("sessions")
        .select("*", { count: "exact", head: true })
        .in("site_id", siteIds)
        .gte("started_at", sinceMonth.toISOString());
      monthSessions = sCount ?? 0;

      const { count: errCount } = await context.supabase
        .from("events")
        .select("*", { count: "exact", head: true })
        .in("site_id", siteIds)
        .eq("type", "error")
        .gte("timestamp", sinceMonth.toISOString());
      monthErrors = errCount ?? 0;
    }

    const { count: membersCount } = await context.supabase
      .from("team_members")
      .select("*", { count: "exact", head: true })
      .eq("team_id", data.teamId);

    return {
      sites: sites ?? [],
      monthEvents,
      last24hEvents,
      monthSessions,
      monthErrors,
      members: membersCount ?? 0,
    };
  });
