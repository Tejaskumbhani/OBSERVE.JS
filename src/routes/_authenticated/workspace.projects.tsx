import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { FolderKanban, Plus, Trash2 } from "lucide-react";
import { createSite, deleteSite, getTeamSites } from "@/lib/dashboard.functions";
import {
  useActiveWorkspaceId,
  PageHeader,
  Panel,
  EmptyState,
} from "@/components/workspace/shell";

export const Route = createFileRoute("/_authenticated/workspace/projects")({
  component: ProjectsPage,
});

function ProjectsPage() {
  const [teamId] = useActiveWorkspaceId();
  const { data: sites, refetch } = useQuery({
    queryKey: ["sites", teamId],
    queryFn: () => getTeamSites({ data: { teamId: teamId! } }),
    enabled: !!teamId,
  });
  const remove = useServerFn(deleteSite);
  const create = useServerFn(createSite);
  const queryClient = useQueryClient();

  const [name, setName] = useState("");
  const [domain, setDomain] = useState("");
  const [creating, setCreating] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!teamId) return;
    setCreating(true);
    setErr(null);
    try {
      await create({ data: { teamId, name, domain } });
      setName("");
      setDomain("");
      await queryClient.invalidateQueries({ queryKey: ["sites", teamId] });
      refetch();
    } catch (e: any) {
      setErr(e.message ?? "Could not create project.");
    } finally {
      setCreating(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this project and all of its data?")) return;
    await remove({ data: { siteId: id } });
    await queryClient.invalidateQueries({ queryKey: ["sites", teamId] });
    refetch();
  }

  return (
    <div>
      <PageHeader
        title="Projects"
        description="A project is a single site or app sending events to Observe."
      />

      <div className="grid lg:grid-cols-[1fr_360px] gap-5">
        <Panel title="All projects">
          {!sites || sites.length === 0 ? (
            <EmptyState
              icon={<FolderKanban className="size-4" />}
              title="No projects yet"
              description="Add your first project to get a tracking key and install snippet."
              action={
                <Link
                  to="/onboarding"
                  className="inline-flex items-center gap-1.5 rounded-md bg-primary text-primary-foreground px-3 py-1.5 text-[13px] font-medium"
                >
                  Open onboarding →
                </Link>
              }
            />
          ) : (
            <ul className="divide-y divide-white/8">
              {sites.map((s) => (
                <li
                  key={s.id}
                  className="py-3 flex items-center gap-3 hover:bg-white/[0.02] -mx-5 px-5"
                >
                  <span className="grid place-items-center size-9 rounded-md bg-gradient-to-br from-primary/30 to-fuchsia-500/20 border border-white/8 text-[12px] font-semibold">
                    {s.name[0]?.toUpperCase()}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="text-[13.5px] font-medium truncate">{s.name}</div>
                    <div className="text-[11px] text-muted font-mono truncate">
                      {s.domain} · created {new Date(s.created_at).toLocaleDateString()}
                    </div>
                  </div>
                  <div className="hidden sm:block text-[10px] font-mono text-muted truncate max-w-[160px]">
                    {s.tracking_key}
                  </div>
                  <Link
                    to="/dashboard"
                    className="text-[12px] rounded-md border border-white/10 bg-white/[0.025] hover:bg-white/[0.05] px-2.5 py-1"
                  >
                    Analytics
                  </Link>
                  <button
                    onClick={() => handleDelete(s.id)}
                    className="grid place-items-center size-7 rounded-md text-muted hover:text-destructive hover:bg-destructive/10"
                    aria-label="Delete"
                  >
                    <Trash2 className="size-3.5" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel title="New project" description="Spin up a tracking key in seconds.">
          <form onSubmit={handleCreate} className="space-y-3">
            <div>
              <label className="block text-[12px] font-medium mb-1.5">Project name</label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Acme web"
                className="w-full h-10 rounded-md border border-white/10 bg-white/[0.025] px-3 text-[13.5px] focus:outline-none focus:ring-3 focus:ring-primary/30 focus:border-primary/50"
              />
            </div>
            <div>
              <label className="block text-[12px] font-medium mb-1.5">Domain</label>
              <input
                value={domain}
                onChange={(e) => setDomain(e.target.value)}
                placeholder="acme.com"
                className="w-full h-10 rounded-md border border-white/10 bg-white/[0.025] px-3 text-[13.5px] font-mono focus:outline-none focus:ring-3 focus:ring-primary/30 focus:border-primary/50"
              />
            </div>
            {err && (
              <p className="text-[12px] text-destructive">{err}</p>
            )}
            <button
              type="submit"
              disabled={creating || !name || !domain}
              className="w-full inline-flex items-center justify-center gap-1.5 h-10 rounded-md bg-primary text-primary-foreground text-[13px] font-medium hover:brightness-110 disabled:opacity-60"
            >
              <Plus className="size-3.5" /> {creating ? "Creating…" : "Create project"}
            </button>
          </form>
        </Panel>
      </div>
    </div>
  );
}
