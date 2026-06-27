import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Globe2, ShieldCheck } from "lucide-react";
import { getTeamSites } from "@/lib/dashboard.functions";
import {
  useActiveWorkspaceId,
  PageHeader,
  Panel,
  EmptyState,
} from "@/components/workspace/shell";

export const Route = createFileRoute("/_authenticated/workspace/domains")({
  component: DomainsPage,
});

function DomainsPage() {
  const [teamId] = useActiveWorkspaceId();
  const { data: sites } = useQuery({
    queryKey: ["sites", teamId],
    queryFn: () => getTeamSites({ data: { teamId: teamId! } }),
    enabled: !!teamId,
  });

  return (
    <div>
      <PageHeader
        title="Domains"
        description="Allowed origins per project. Events from other origins are rejected."
      />
      <Panel>
        {!sites || sites.length === 0 ? (
          <EmptyState
            icon={<Globe2 className="size-4" />}
            title="No domains registered"
            description="Add a project to register an allowed domain."
          />
        ) : (
          <ul className="divide-y divide-white/8">
            {sites.map((s) => (
              <li key={s.id} className="py-3 flex items-center gap-3">
                <span className="grid place-items-center size-8 rounded-md bg-primary/15 text-primary">
                  <Globe2 className="size-3.5" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="text-[13.5px] font-medium truncate">{s.domain}</div>
                  <div className="text-[11px] text-muted truncate">{s.name}</div>
                </div>
                <span className="inline-flex items-center gap-1 text-[11px] text-emerald-400 font-mono uppercase tracking-widest">
                  <ShieldCheck className="size-3.5" /> verified
                </span>
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </div>
  );
}
