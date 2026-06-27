import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import {
  Activity,
  ArrowUpRight,
  CheckCircle2,
  Code2,
  FolderKanban,
  Plus,
  Users,
  Zap,
} from "lucide-react";
import { getUserTeams } from "@/lib/dashboard.functions";
import { getWorkspaceUsage } from "@/lib/workspace.functions";
import { useActiveWorkspaceId, PageHeader, Panel, EmptyState } from "@/components/workspace/shell";

export const Route = createFileRoute("/_authenticated/workspace/")({
  component: OverviewPage,
});

function OverviewPage() {
  const { data: teams } = useQuery({ queryKey: ["teams"], queryFn: () => getUserTeams() });
  const [activeId] = useActiveWorkspaceId();
  const teamId = activeId ?? teams?.[0]?.id ?? null;

  const { data: usage } = useQuery({
    queryKey: ["workspace-usage", teamId],
    queryFn: () => getWorkspaceUsage({ data: { teamId: teamId! } }),
    enabled: !!teamId,
  });

  const sites = usage?.sites ?? [];

  return (
    <div>
      <PageHeader
        title="Overview"
        description="A glance at projects, traffic, and your team in this workspace."
        actions={
          <Link
            to="/workspace/projects"
            className="inline-flex items-center gap-1.5 rounded-md bg-primary text-primary-foreground px-3 py-1.5 text-[13px] font-medium shadow-[0_0_22px_-6px_rgba(99,102,241,0.7)] hover:brightness-110"
          >
            <Plus className="size-3.5" /> New project
          </Link>
        }
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
        <Kpi icon={<FolderKanban className="size-3.5" />} label="Projects" value={sites.length} hint="active" />
        <Kpi icon={<Activity className="size-3.5" />} label="Events · 24h" value={(usage?.last24hEvents ?? 0).toLocaleString()} hint="across all projects" />
        <Kpi icon={<Zap className="size-3.5" />} label="Sessions · MTD" value={(usage?.monthSessions ?? 0).toLocaleString()} hint="this month" />
        <Kpi icon={<Users className="size-3.5" />} label="Members" value={usage?.members ?? 1} hint="seats in use" />
      </div>

      <div className="grid lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 space-y-5">
          <Panel
            title="Projects"
            description="Sites currently sending events to this workspace."
            actions={
              <Link
                to="/workspace/projects"
                className="text-[12px] text-muted hover:text-foreground inline-flex items-center gap-1"
              >
                Manage <ArrowUpRight className="size-3" />
              </Link>
            }
          >
            {sites.length === 0 ? (
              <EmptyState
                icon={<FolderKanban className="size-4" />}
                title="No projects yet"
                description="Create your first project and install the SDK to start receiving events."
                action={
                  <Link
                    to="/onboarding"
                    className="inline-flex items-center gap-1.5 rounded-md bg-primary text-primary-foreground px-3 py-1.5 text-[13px] font-medium"
                  >
                    Start onboarding →
                  </Link>
                }
              />
            ) : (
              <ul className="divide-y divide-white/8">
                {sites.map((s) => (
                  <li key={s.id} className="py-2.5 flex items-center gap-3">
                    <span className="grid place-items-center size-8 rounded-md bg-white/[0.04] border border-white/8">
                      <span className="size-1.5 rounded-full bg-emerald-400" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="text-[13.5px] font-medium truncate">{s.name}</div>
                      <div className="text-[11px] text-muted font-mono truncate">{s.domain}</div>
                    </div>
                    <Link
                      to="/dashboard"
                      className="text-[12px] text-muted hover:text-foreground"
                    >
                      Open →
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        </div>

        <div className="space-y-5">
          <Panel title="Setup checklist" description="Get to your first live event.">
            <ul className="space-y-2.5">
              <ChecklistItem done label="Create workspace" />
              <ChecklistItem done={sites.length > 0} label="Create a project" to="/workspace/projects" />
              <ChecklistItem done={sites.length > 0} label="Install the SDK" to="/workspace/sdk" />
              <ChecklistItem done={(usage?.last24hEvents ?? 0) > 0} label="Receive first event" to="/dashboard" />
              <ChecklistItem done={(usage?.members ?? 0) > 1} label="Invite a teammate" to="/workspace/members" />
            </ul>
          </Panel>

          <Panel title="Quick install">
            <p className="text-[12.5px] text-muted mb-3">
              Paste the snippet above <code className="font-mono text-foreground">&lt;/head&gt;</code> in any project.
            </p>
            <Link
              to="/workspace/sdk"
              className="inline-flex items-center gap-1.5 rounded-md border border-white/10 bg-white/[0.025] hover:bg-white/[0.05] px-3 py-1.5 text-[12.5px]"
            >
              <Code2 className="size-3.5 text-primary" /> View install instructions
            </Link>
          </Panel>
        </div>
      </div>
    </div>
  );
}

function Kpi({
  icon,
  label,
  value,
  hint,
}: {
  icon: React.ReactNode;
  label: string;
  value: number | string;
  hint?: string;
}) {
  return (
    <div className="rounded-xl border border-white/8 bg-white/[0.018] px-4 py-3.5">
      <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-widest text-muted font-mono">
        {icon}
        {label}
      </div>
      <div className="mt-1 text-[24px] font-semibold tabular-nums tracking-tight">{value}</div>
      {hint && <div className="text-[11px] text-muted">{hint}</div>}
    </div>
  );
}

function ChecklistItem({
  done,
  label,
  to,
}: {
  done?: boolean;
  label: string;
  to?: string;
}) {
  const content = (
    <span className="flex items-center gap-2.5 text-[13px]">
      <span
        className={
          "grid place-items-center size-4 rounded-full border " +
          (done
            ? "border-emerald-500/60 bg-emerald-500/15 text-emerald-400"
            : "border-white/15 bg-white/[0.03]")
        }
      >
        {done && <CheckCircle2 className="size-3" />}
      </span>
      <span className={done ? "text-muted line-through" : "text-foreground"}>{label}</span>
      {!done && to && <span className="ml-auto text-[11px] text-muted">→</span>}
    </span>
  );
  if (to && !done) return <li><Link to={to} className="block hover:bg-white/[0.03] rounded-md px-1 py-0.5 -mx-1">{content}</Link></li>;
  return <li className="px-1 py-0.5 -mx-1">{content}</li>;
}
