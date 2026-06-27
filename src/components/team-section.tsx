import { useEffect, useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import {
  getTeamMembers,
  getPendingInvites,
  createInvitation,
  revokeInvitation,
  removeTeamMember,
} from "@/lib/team.functions";
import { getUserTeams } from "@/lib/dashboard.functions";

function Notice({ kind, children }: { kind: "error" | "success"; children: React.ReactNode }) {
  const cls =
    kind === "error"
      ? "border-destructive/50 bg-destructive/10 text-destructive"
      : "border-primary/30 bg-primary/10 text-primary";
  return <div className={`rounded-md border px-4 py-3 text-sm mb-4 ${cls}`}>{children}</div>;
}

export function TeamSection() {
  const { data: teams, isLoading: teamsLoading } = useQuery({
    queryKey: ["teams"],
    queryFn: () => getUserTeams(),
  });

  const [activeTeam, setActiveTeam] = useState<string | null>(null);

  useEffect(() => {
    if (!activeTeam && teams && teams.length > 0) setActiveTeam(teams[0].id);
  }, [teams, activeTeam]);

  const activeTeamData = useMemo(
    () => teams?.find((t) => t.id === activeTeam) ?? null,
    [teams, activeTeam],
  );

  if (teamsLoading) {
    return (
      <div className="rounded-xl border border-border bg-[#0f0f12] p-6">
        <p className="text-sm text-muted">Loading…</p>
      </div>
    );
  }

  if (!teams || teams.length === 0) {
    return (
      <div className="rounded-xl border border-border bg-[#0f0f12] p-6">
        <p className="text-sm text-muted">You aren't a member of any team yet.</p>
      </div>
    );
  }

  const canManage =
    activeTeamData?.role === "owner" || activeTeamData?.role === "admin";

  return (
    <div className="space-y-6">
      {teams.length > 1 && (
        <div className="flex items-center gap-3">
          <label className="text-sm text-muted">Team</label>
          <select
            value={activeTeam ?? ""}
            onChange={(e) => setActiveTeam(e.target.value)}
            className="rounded-lg border border-input bg-background px-3 py-2 text-sm"
          >
            {teams.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>
        </div>
      )}

      {activeTeam && (
        <>
          {canManage && <InviteForm teamId={activeTeam} />}
          {canManage && <PendingInvites teamId={activeTeam} />}
          <MembersList teamId={activeTeam} canManage={canManage} />
        </>
      )}
    </div>
  );
}

function InviteForm({ teamId }: { teamId: string }) {
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<"admin" | "viewer">("viewer");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const create = useServerFn(createInvitation);
  const queryClient = useQueryClient();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    setSuccess(null);
    try {
      await create({ data: { teamId, email, role } });
      setSuccess(`Invite sent to ${email}.`);
      setEmail("");
      await queryClient.invalidateQueries({ queryKey: ["pending-invites", teamId] });
    } catch (err: any) {
      setError(err.message ?? "Could not send invite.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="rounded-xl border border-border bg-[#0f0f12] p-6">
      <h2 className="text-lg font-semibold">Invite a teammate</h2>
      <p className="mt-1 text-sm text-muted">They'll receive a link to join this team.</p>
      <form onSubmit={handleSubmit} className="mt-4 flex flex-col sm:flex-row gap-3">
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="teammate@company.com"
          className="flex-1 rounded-lg border border-input bg-background px-4 py-2.5 text-sm"
        />
        <select
          value={role}
          onChange={(e) => setRole(e.target.value as "admin" | "viewer")}
          className="rounded-lg border border-input bg-background px-3 py-2.5 text-sm"
        >
          <option value="viewer">Viewer</option>
          <option value="admin">Admin</option>
        </select>
        <button
          type="submit"
          disabled={submitting || !email}
          className="rounded-lg bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
        >
          {submitting ? "Sending…" : "Send invite"}
        </button>
      </form>
      {error && <div className="mt-4"><Notice kind="error">{error}</Notice></div>}
      {success && <div className="mt-4"><Notice kind="success">{success}</Notice></div>}
    </div>
  );
}

function PendingInvites({ teamId }: { teamId: string }) {
  const { data: invites } = useQuery({
    queryKey: ["pending-invites", teamId],
    queryFn: () => getPendingInvites({ data: { teamId } }),
  });
  const revoke = useServerFn(revokeInvitation);
  const queryClient = useQueryClient();
  const [copiedId, setCopiedId] = useState<string | null>(null);

  if (!invites || invites.length === 0) return null;

  async function handleRevoke(id: string) {
    await revoke({ data: { inviteId: id } });
    await queryClient.invalidateQueries({ queryKey: ["pending-invites", teamId] });
  }

  async function copyLink(token: string, id: string) {
    const url = `${window.location.origin}/invite/${token}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      // ignore
    }
  }

  return (
    <div className="rounded-xl border border-border bg-[#0f0f12] p-6">
      <h2 className="text-lg font-semibold">Pending invites</h2>
      <ul className="mt-4 divide-y divide-border">
        {invites.map((inv: any) => (
          <li key={inv.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="text-sm font-medium">{inv.email}</div>
              <div className="text-xs text-muted">
                {inv.role} · expires {new Date(inv.expires_at).toLocaleDateString()}
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => copyLink(inv.token, inv.id)}
                className="text-xs rounded-md border border-border px-3 py-1.5 hover:bg-accent"
              >
                {copiedId === inv.id ? "Copied!" : "Copy link"}
              </button>
              <button
                onClick={() => handleRevoke(inv.id)}
                className="text-xs rounded-md border border-border px-3 py-1.5 text-destructive hover:bg-destructive/10"
              >
                Revoke
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

function MembersList({ teamId, canManage }: { teamId: string; canManage: boolean }) {
  const { data: members } = useQuery({
    queryKey: ["team-members", teamId],
    queryFn: () => getTeamMembers({ data: { teamId } }),
  });
  const remove = useServerFn(removeTeamMember);
  const queryClient = useQueryClient();

  async function handleRemove(id: string) {
    if (!confirm("Remove this member from the team?")) return;
    await remove({ data: { memberId: id } });
    await queryClient.invalidateQueries({ queryKey: ["team-members", teamId] });
  }

  return (
    <div className="rounded-xl border border-border bg-[#0f0f12] p-6">
      <h2 className="text-lg font-semibold">Members</h2>
      <ul className="mt-4 divide-y divide-border">
        {(members ?? []).map((m) => (
          <li key={m.id} className="py-3 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              {m.avatarUrl ? (
                <img src={m.avatarUrl} alt="" className="h-9 w-9 rounded-full object-cover" />
              ) : (
                <div className="h-9 w-9 rounded-full bg-primary/20 text-primary flex items-center justify-center text-sm font-bold">
                  {(m.fullName ?? m.email ?? "?")[0]?.toUpperCase()}
                </div>
              )}
              <div className="min-w-0">
                <div className="text-sm font-medium truncate">
                  {m.fullName ?? m.email ?? "Member"}
                  {m.isSelf && <span className="ml-2 text-xs text-muted">(you)</span>}
                </div>
                <div className="text-xs text-muted">{m.role}</div>
              </div>
            </div>
            {canManage && !m.isSelf && m.role !== "owner" && (
              <button
                onClick={() => handleRemove(m.id)}
                className="text-xs rounded-md border border-border px-3 py-1.5 text-destructive hover:bg-destructive/10"
              >
                Remove
              </button>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
