import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Copy, Check, KeyRound } from "lucide-react";
import { getTeamSites } from "@/lib/dashboard.functions";
import {
  useActiveWorkspaceId,
  PageHeader,
  Panel,
  EmptyState,
} from "@/components/workspace/shell";

export const Route = createFileRoute("/_authenticated/workspace/tracking-keys")({
  component: TrackingKeysPage,
});

function TrackingKeysPage() {
  const [teamId] = useActiveWorkspaceId();
  const { data: sites } = useQuery({
    queryKey: ["sites", teamId],
    queryFn: () => getTeamSites({ data: { teamId: teamId! } }),
    enabled: !!teamId,
  });
  const [copied, setCopied] = useState<string | null>(null);

  async function copy(key: string) {
    try {
      await navigator.clipboard.writeText(key);
      setCopied(key);
      setTimeout(() => setCopied(null), 1500);
    } catch {}
  }

  return (
    <div>
      <PageHeader
        title="Tracking keys"
        description="Each project gets a unique tracking key. Use it in the SDK init call to attribute events."
      />
      <Panel>
        {!sites || sites.length === 0 ? (
          <EmptyState
            icon={<KeyRound className="size-4" />}
            title="No tracking keys yet"
            description="Tracking keys are created automatically when you add a project."
          />
        ) : (
          <ul className="divide-y divide-white/8">
            {sites.map((s) => (
              <li key={s.id} className="py-3 flex items-center gap-3">
                <span className="grid place-items-center size-8 rounded-md bg-primary/15 text-primary">
                  <KeyRound className="size-3.5" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="text-[13.5px] font-medium truncate">{s.name}</div>
                  <div className="text-[11px] text-muted font-mono">{s.domain}</div>
                </div>
                <code className="hidden sm:block text-[12px] font-mono text-foreground/85 px-2.5 py-1 rounded-md border border-white/10 bg-white/[0.025] truncate max-w-[240px]">
                  {s.tracking_key}
                </code>
                <button
                  onClick={() => copy(s.tracking_key)}
                  className="inline-flex items-center gap-1.5 rounded-md border border-white/10 bg-white/[0.025] hover:bg-white/[0.05] px-2.5 py-1 text-[12px]"
                >
                  {copied === s.tracking_key ? (
                    <>
                      <Check className="size-3.5 text-emerald-400" /> Copied
                    </>
                  ) : (
                    <>
                      <Copy className="size-3.5" /> Copy
                    </>
                  )}
                </button>
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </div>
  );
}
