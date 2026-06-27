import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

const teamIdSchema = z.object({ teamId: z.string().uuid() });

export const getTeamMembers = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => teamIdSchema.parse(input))
  .handler(async ({ context, data }) => {
    const { data: members, error } = await context.supabase
      .from("team_members")
      .select("id, user_id, role, joined_at, invited_email")
      .eq("team_id", data.teamId)
      .order("joined_at", { ascending: true });
    if (error) throw error;
    const ids = (members ?? []).map((m) => m.user_id);
    let profiles: Record<string, { full_name: string | null; avatar_url: string | null }> = {};
    if (ids.length > 0) {
      const { data: profs } = await context.supabase
        .from("profiles")
        .select("id, full_name, avatar_url")
        .in("id", ids);
      profiles = Object.fromEntries(
        (profs ?? []).map((p) => [p.id, { full_name: p.full_name, avatar_url: p.avatar_url }]),
      );
    }
    return (members ?? []).map((m) => ({
      id: m.id,
      userId: m.user_id,
      role: m.role,
      joinedAt: m.joined_at,
      email: m.invited_email,
      fullName: profiles[m.user_id]?.full_name ?? null,
      avatarUrl: profiles[m.user_id]?.avatar_url ?? null,
      isSelf: m.user_id === context.userId,
    }));
  });

export const getPendingInvites = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => teamIdSchema.parse(input))
  .handler(async ({ context, data }) => {
    const { data: invites, error } = await (context.supabase as any)
      .from("invitations")
      .select("id, email, role, token, expires_at, accepted_at, created_at")
      .eq("team_id", data.teamId)
      .is("accepted_at", null)
      .order("created_at", { ascending: false });
    if (error) throw error;
    return invites ?? [];
  });

export const createInvitation = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) =>
    z
      .object({
        teamId: z.string().uuid(),
        email: z.string().email().max(255),
        role: z.enum(["admin", "viewer"]),
      })
      .parse(input),
  )
  .handler(async ({ context, data }) => {
    const { data: invite, error } = await (context.supabase as any)
      .from("invitations")
      .insert({
        team_id: data.teamId,
        email: data.email.trim().toLowerCase(),
        role: data.role,
        invited_by: context.userId,
      })
      .select("id, email, role, token, expires_at")
      .single();
    if (error) throw error;
    return invite;
  });

export const revokeInvitation = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) =>
    z.object({ inviteId: z.string().uuid() }).parse(input),
  )
  .handler(async ({ context, data }) => {
    const { error } = await (context.supabase as any)
      .from("invitations")
      .delete()
      .eq("id", data.inviteId);
    if (error) throw error;
    return { ok: true };
  });

export const removeTeamMember = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) =>
    z.object({ memberId: z.string().uuid() }).parse(input),
  )
  .handler(async ({ context, data }) => {
    const { error } = await context.supabase
      .from("team_members")
      .delete()
      .eq("id", data.memberId);
    if (error) throw error;
    return { ok: true };
  });

export const getInvitationByToken = createServerFn({ method: "GET" })
  .inputValidator((input) =>
    z.object({ token: z.string().uuid() }).parse(input),
  )
  .handler(async ({ data }) => {
    const { createClient } = await import("@supabase/supabase-js");
    const supa = createClient(
      process.env.SUPABASE_URL!,
      process.env.SUPABASE_PUBLISHABLE_KEY!,
      { auth: { persistSession: false, autoRefreshToken: false } },
    );
    const { data: invite, error } = await supa
      .from("invitations")
      .select("id, email, role, expires_at, accepted_at, team_id")
      .eq("token", data.token)
      .maybeSingle();
    if (error) throw error;
    if (!invite) return null;
    const { data: team } = await supa
      .from("teams")
      .select("name")
      .eq("id", invite.team_id)
      .maybeSingle();
    return {
      id: invite.id,
      email: invite.email,
      role: invite.role,
      expiresAt: invite.expires_at,
      acceptedAt: invite.accepted_at,
      teamName: team?.name ?? null,
    };
  });

export const acceptInvitation = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) =>
    z.object({ token: z.string().uuid() }).parse(input),
  )
  .handler(async ({ context, data }) => {
    const { data: teamId, error } = await (context.supabase as any).rpc(
      "accept_invitation",
      { _token: data.token },
    );
    if (error) throw error;
    return { teamId };
  });
