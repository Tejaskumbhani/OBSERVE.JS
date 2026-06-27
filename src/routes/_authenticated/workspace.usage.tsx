import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { getWorkspaceUsage } from "@/lib/workspace.functions";
import { useActiveWorkspaceId, PageHeader, Panel } from "@/components/workspace/shell";

export const Route = createFileRoute("/_authenticated/workspace/usage")({
  component: UsagePage,
});

const FREE_LIMIT = 10_000;

function UsagePage() {
  const [teamId] = useActiveWorkspaceId();
  const { data: usage } = useQuery({
    queryKey: ["workspace-usage", teamId],
    queryFn: () => getWorkspaceUsage({ data: { teamId: teamId! } }),
    enabled: !!teamId,
  });

  const used = usage?.monthEvents ?? 0;
  const pct = Math.min(100, Math.round((used / FREE_LIMIT) * 100));

  return (
    <div>
      <PageHeader
        title="Usage"
        description="Track how many events your workspace is ingesting this billing cycle."
      />

      <div className="grid lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 space-y-5">
          <Panel title="Events this month">
            <div className="flex items-end justify-between mb-3">
              <div>
                <div className="text-[36px] font-semibold tabular-nums tracking-tight">
                  {used.toLocaleString()}
                </div>
                <div className="text-[12px] text-muted">
                  of {FREE_LIMIT.toLocaleString()} included on Free plan
                </div>
              </div>
              <div className="text-right">
                <div className="text-[14px] font-medium">{pct}%</div>
                <div className="text-[11px] text-muted">used</div>
              </div>
            </div>
            <div className="h-2 rounded-full bg-white/8 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-primary to-fuchsia-500 transition-all"
                style={{ width: `${pct}%` }}
              />
            </div>
            <div className="mt-4 grid grid-cols-3 gap-3 text-center">
              <Mini label="Last 24h" value={(usage?.last24hEvents ?? 0).toLocaleString()} />
              <Mini label="Sessions · MTD" value={(usage?.monthSessions ?? 0).toLocaleString()} />
              <Mini label="Errors · MTD" value={(usage?.monthErrors ?? 0).toLocaleString()} />
            </div>
          </Panel>
        </div>

        <Panel title="Limits">
          <ul className="space-y-3 text-[13px]">
            <Row label="Plan" value="Free" />
            <Row label="Event limit" value={FREE_LIMIT.toLocaleString() + " / mo"} />
            <Row label="Retention" value="7 days" />
            <Row label="Projects" value={`${usage?.sites?.length ?? 0} active`} />
            <Row label="Members" value={`${usage?.members ?? 0} seats`} />
          </ul>
        </Panel>
      </div>
    </div>
  );
}

function Mini({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-white/8 bg-white/[0.02] py-3">
      <div className="text-[18px] font-semibold tabular-nums">{value}</div>
      <div className="text-[10px] uppercase tracking-widest text-muted font-mono">{label}</div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <li className="flex items-center justify-between border-b border-white/5 pb-2 last:border-0">
      <span className="text-muted">{label}</span>
      <span className="font-medium">{value}</span>
    </li>
  );
}
