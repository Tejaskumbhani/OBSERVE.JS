import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ScrollText, Filter } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useActiveWorkspaceId, PageHeader, Panel } from "@/components/workspace/shell";
import { getTeamMembers } from "@/lib/team.functions";
import { getTeamSites } from "@/lib/dashboard.functions";

export const Route = createFileRoute("/_authenticated/workspace/audit-logs")({
  component: AuditLogsPage,
});

type Entry = {
  ts: string;
  actor: string;
  action: string;
  target: string;
  kind: "create" | "update" | "auth" | "delete";
};

function AuditLogsPage() {
  const [teamId] = useActiveWorkspaceId();
  const [actorEmail, setActorEmail] = useState("");

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setActorEmail(data.user?.email ?? "you"));
  }, []);

  const { data: sites } = useQuery({
    queryKey: ["sites", teamId],
    queryFn: () => getTeamSites({ data: { teamId: teamId! } }),
    enabled: !!teamId,
  });

  const { data: members } = useQuery({
    queryKey: ["team-members", teamId],
    queryFn: () => getTeamMembers({ data: { teamId: teamId! } }),
    enabled: !!teamId,
  });

  const entries: Entry[] = [];
  for (const s of sites ?? []) {
    entries.push({
      ts: s.created_at,
      actor: actorEmail,
      action: "Project created",
      target: s.name,
      kind: "create",
    });
  }
  for (const m of members ?? []) {
    if (m.joinedAt) {
      entries.push({
        ts: m.joinedAt,
        actor: m.email ?? m.fullName ?? "Member",
        action: m.role === "owner" ? "Workspace created" : "Member joined",
        target: m.role,
        kind: m.role === "owner" ? "create" : "auth",
      });
    }
  }
  entries.sort((a, b) => (b.ts > a.ts ? 1 : -1));

  return (
    <div>
      <PageHeader
        title="Audit logs"
        description="Every meaningful change in your workspace, with who and when."
        actions={
          <button className="inline-flex items-center gap-1.5 rounded-md border border-white/10 bg-white/[0.025] px-2.5 py-1 text-[12px] text-foreground/85 hover:bg-white/[0.05]">
            <Filter className="size-3.5" /> Filter
          </button>
        }
      />
      <Panel>
        {entries.length === 0 ? (
          <div className="py-10 text-center text-[13px] text-muted">
            <ScrollText className="size-5 mx-auto mb-2 text-muted/70" />
            No activity yet. Audit events will appear here as your team operates.
          </div>
        ) : (
          <ul className="divide-y divide-white/8">
            {entries.map((e, i) => (
              <li key={i} className="py-3 grid grid-cols-[110px_1fr_auto] sm:grid-cols-[160px_1fr_auto] items-center gap-3 text-[13px]">
                <span className="font-mono text-[11.5px] text-muted truncate">
                  {new Date(e.ts).toLocaleString()}
                </span>
                <div className="min-w-0">
                  <span className="font-medium">{e.actor}</span>{" "}
                  <span className="text-muted">{e.action.toLowerCase()}</span>{" "}
                  <span className="font-mono text-[12px] text-foreground/85">
                    {e.target}
                  </span>
                </div>
                <span
                  className={
                    "text-[10px] uppercase tracking-widest font-mono px-2 py-0.5 rounded-full " +
                    (e.kind === "create"
                      ? "bg-emerald-500/10 text-emerald-400"
                      : e.kind === "auth"
                      ? "bg-primary/10 text-primary"
                      : e.kind === "delete"
                      ? "bg-rose-500/10 text-rose-400"
                      : "bg-white/[0.04] text-muted")
                  }
                >
                  {e.kind}
                </span>
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </div>
  );
}
