import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState, useEffect, useRef, Suspense, forwardRef } from "react";
import { useSuspenseQuery, useQueryClient, queryOptions } from "@tanstack/react-query";
import { ArrowUpRight, Copy, Trash2 } from "lucide-react";
import {
  getUserTeams,
  getTeamSites,
  getSiteStats,
  getRecentEvents,
  getClickHeatmap,
  getErrorFeed,
  getNetworkLog,
  createSite,
  deleteSite,
} from "@/lib/dashboard.functions";
import { useServerFn } from "@tanstack/react-start";

import { OnboardingWizard } from "@/components/onboarding-wizard";
import {
  DashboardChrome,
  type Env,
  type Project,
  type Range,
} from "@/components/dashboard/shell";
import { SiteAnalytics } from "@/components/dashboard/analytics";

/* ============================== Queries ============================== */

const teamsQueryOptions = () =>
  queryOptions({ queryKey: ["teams"], queryFn: () => getUserTeams() });

const sitesQueryOptions = (teamId: string) =>
  queryOptions({
    queryKey: ["sites", teamId],
    queryFn: () => getTeamSites({ data: { teamId } }),
  });

const statsQueryOptions = (siteId: string, range: Range) =>
  queryOptions({
    queryKey: ["stats", siteId, range],
    queryFn: () => getSiteStats({ data: { siteId, range } }),
  });

const eventsQueryOptions = (siteId: string) =>
  queryOptions({
    queryKey: ["events", siteId],
    queryFn: () => getRecentEvents({ data: { siteId, limit: 50 } }),
  });

const heatmapQueryOptions = (siteId: string, range: Range) =>
  queryOptions({
    queryKey: ["heatmap", siteId, range],
    queryFn: () => getClickHeatmap({ data: { siteId, range } }),
  });

const errorsQueryOptions = (siteId: string, range: Range) =>
  queryOptions({
    queryKey: ["errors", siteId, range],
    queryFn: () => getErrorFeed({ data: { siteId, range } }),
  });

const networkQueryOptions = (siteId: string, range: Range) =>
  queryOptions({
    queryKey: ["network", siteId, range],
    queryFn: () => getNetworkLog({ data: { siteId, range } }),
  });

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({
    meta: [
      { title: "Dashboard — Observe.js" },
      {
        name: "description",
        content: "Engineering intelligence platform with live telemetry across your projects.",
      },
    ],
  }),
  loader: async ({ context }) => {
    await context.queryClient.ensureQueryData(teamsQueryOptions());
  },
  pendingComponent: ChromeSkeleton,
  component: DashboardPage,
  errorComponent: ({ error, reset }) => (
    <div className="p-10 text-center">
      <p className="text-destructive">{error.message}</p>
      <button onClick={reset} className="mt-4 text-primary underline">
        Retry
      </button>
    </div>
  ),
  notFoundComponent: () => <div className="p-10 text-center">Dashboard not found.</div>,
});

/* ============================== Page ============================== */

const WS_KEY = "observe.activeWorkspaceId";

function DashboardPage() {
  return (
    <Suspense fallback={<ChromeSkeleton />}>
      <DashboardShell />
    </Suspense>
  );
}

function DashboardShell() {
  const { data: teams } = useSuspenseQuery(teamsQueryOptions());
  const navigate = useNavigate();
  const [activeTeam, setActiveTeam] = useState(() => {
    if (typeof window !== "undefined") {
      const stored = window.localStorage.getItem(WS_KEY);
      if (stored && teams.find((t) => t.id === stored)) return stored;
    }
    return teams[0]?.id || "";
  });

  useEffect(() => {
    if (teams.length === 0) navigate({ to: "/onboarding" });
  }, [teams, navigate]);

  useEffect(() => {
    if (activeTeam && typeof window !== "undefined")
      window.localStorage.setItem(WS_KEY, activeTeam);
  }, [activeTeam]);

  const [range, setRange] = useState<Range>("24h");
  const [env, setEnv] = useState<Env>("production");
  const [activeSite, setActiveSite] = useState<string | null>(null);
  const createPanelRef = useRef<HTMLDivElement | null>(null);

  if (teams.length === 0) return <ChromeSkeleton />;

  const activeWorkspace = teams.find((t) => t.id === activeTeam) ?? teams[0];

  return (
    <Suspense fallback={<ChromeSkeleton workspace={activeWorkspace} />}>
      <ShellWithProjects
        workspaces={teams}
        activeWorkspace={activeWorkspace}
        setActiveTeam={(id) => {
          setActiveTeam(id);
          setActiveSite(null);
        }}
        range={range}
        setRange={setRange}
        env={env}
        setEnv={setEnv}
        activeSite={activeSite}
        setActiveSite={setActiveSite}
        focusCreate={() => {
          createPanelRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
        }}
        createPanelRef={createPanelRef}
      />
    </Suspense>
  );
}

function ShellWithProjects({
  workspaces,
  activeWorkspace,
  setActiveTeam,
  range,
  setRange,
  env,
  setEnv,
  activeSite,
  setActiveSite,
  focusCreate,
  createPanelRef,
}: {
  workspaces: Array<{ id: string; name: string; role: string; plan: string | null }>;
  activeWorkspace: { id: string; name: string; role: string; plan: string | null };
  setActiveTeam: (id: string) => void;
  range: Range;
  setRange: (r: Range) => void;
  env: Env;
  setEnv: (e: Env) => void;
  activeSite: string | null;
  setActiveSite: (id: string | null) => void;
  focusCreate: () => void;
  createPanelRef: React.RefObject<HTMLDivElement | null>;
}) {
  const { data: sites } = useSuspenseQuery(sitesQueryOptions(activeWorkspace.id));
  const projects: Project[] = (sites ?? []).map((s: any) => ({
    id: s.id,
    name: s.name,
    domain: s.domain,
    tracking_key: s.tracking_key,
  }));

  useEffect(() => {
    if (!activeSite && projects[0]) setActiveSite(projects[0].id);
    if (activeSite && !projects.find((p) => p.id === activeSite))
      setActiveSite(projects[0]?.id ?? null);
  }, [projects, activeSite, setActiveSite]);

  const activeProject = projects.find((p) => p.id === activeSite) ?? null;

  return (
    <DashboardChrome
      workspaces={workspaces}
      activeWorkspace={activeWorkspace}
      onSelectWorkspace={setActiveTeam}
      projects={projects}
      activeProject={activeProject}
      onSelectProject={(id) => setActiveSite(id)}
      onCreateProject={focusCreate}
      env={env}
      onEnvChange={setEnv}
      range={range}
      onRangeChange={setRange}
    >
      <PageBody
        teamId={activeWorkspace.id}
        projects={projects}
        activeProject={activeProject}
        setActiveSite={setActiveSite}
        range={range}
        env={env}
        createPanelRef={createPanelRef}
      />
    </DashboardChrome>
  );
}

/* ============================== Body ============================== */

function PageBody({
  teamId,
  projects,
  activeProject,
  setActiveSite,
  range,
  env,
  createPanelRef,
}: {
  teamId: string;
  projects: Project[];
  activeProject: Project | null;
  setActiveSite: (id: string | null) => void;
  range: Range;
  env: Env;
  createPanelRef: React.RefObject<HTMLDivElement | null>;
}) {
  const queryClient = useQueryClient();
  const create = useServerFn(createSite);
  const remove = useServerFn(deleteSite);

  if (projects.length === 0) {
    return (
      <OnboardingWizard
        teamId={teamId}
        onComplete={async (id) => {
          setActiveSite(id);
          await queryClient.invalidateQueries({ queryKey: ["sites", teamId] });
        }}
      />
    );
  }

  return (
    <div className="space-y-8">
      <PageHeader project={activeProject} env={env} range={range} />

      {activeProject ? (
        <Suspense fallback={<MetricsSkeleton />}>
          <SiteDashboard
            siteId={activeProject.id}
            trackingKey={activeProject.tracking_key ?? null}
            range={range}
          />
        </Suspense>
      ) : (
        <div className="rounded-xl border border-dashed border-white/10 p-12 text-center text-muted">
          Select a project from the topbar.
        </div>
      )}

      <ProjectsPanel
        ref={createPanelRef}
        projects={projects}
        teamId={teamId}
        onPick={(id) => setActiveSite(id)}
        onCreate={async (name, domain) => {
          const site = await create({ data: { teamId, name, domain } });
          await queryClient.invalidateQueries({ queryKey: ["sites", teamId] });
          setActiveSite(site.id);
        }}
        onRemove={async (id) => {
          await remove({ data: { siteId: id } });
          await queryClient.invalidateQueries({ queryKey: ["sites", teamId] });
        }}
        active={activeProject?.id ?? null}
      />
    </div>
  );
}

function PageHeader({
  project,
  env,
  range,
}: {
  project: Project | null;
  env: Env;
  range: Range;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        <div className="flex items-center gap-2 text-[11px] font-mono uppercase tracking-widest text-muted">
          <span className="size-1.5 rounded-full bg-emerald-400 animate-pulse" />
          Live · {env} · {range}
        </div>
        <h1 className="mt-2 text-[26px] sm:text-[30px] font-semibold tracking-tight leading-tight">
          {project ? project.name : "Overview"}
        </h1>
        {project && (
          <p className="mt-1 text-[13px] text-muted font-mono">{project.domain}</p>
        )}
      </div>
      {project?.tracking_key && (
        <button
          onClick={() => navigator.clipboard.writeText(project.tracking_key!)}
          className="inline-flex items-center gap-2 rounded-md border border-white/10 bg-white/[0.025] hover:bg-white/[0.05] px-3 py-1.5 text-[12px] font-mono text-foreground/85"
          title="Copy tracking key"
        >
          <Copy className="size-3.5 text-primary" />
          {project.tracking_key.slice(0, 12)}…
        </button>
      )}
    </div>
  );
}

/* ============================== Site dashboard ============================== */

function SiteDashboard({
  siteId,
  trackingKey: _trackingKey,
  range,
}: {
  siteId: string;
  trackingKey: string | null;
  range: Range;
}) {
  const { data: stats } = useSuspenseQuery({
    ...statsQueryOptions(siteId, range),
    refetchInterval: 30_000,
  });
  const { data: events } = useSuspenseQuery({
    ...eventsQueryOptions(siteId),
    refetchInterval: 10_000,
  });
  const { data: heatmap } = useSuspenseQuery(heatmapQueryOptions(siteId, range));
  const { data: errors } = useSuspenseQuery(errorsQueryOptions(siteId, range));
  const { data: network } = useSuspenseQuery(networkQueryOptions(siteId, range));

  return (
    <SiteAnalytics
      stats={stats}
      events={(events as any) ?? []}
      heatmap={(heatmap as any) ?? []}
      errors={(errors as any) ?? []}
      network={(network as any) ?? []}
      range={range}
    />
  );
}



/* ============================== Projects panel ============================== */

const ProjectsPanel = forwardRef<
  HTMLDivElement,
  {
    projects: Project[];
    teamId: string;
    onPick: (id: string) => void;
    onCreate: (name: string, domain: string) => Promise<void>;
    onRemove: (id: string) => Promise<void>;
    active: string | null;
  }
>(function ProjectsPanel(
  { projects, onPick, onCreate, onRemove, active },
  ref
) {
  const [name, setName] = useState("");
  const [domain, setDomain] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!name || !domain) return;
    setBusy(true);
    try {
      await onCreate(name, domain);
      setName("");
      setDomain("");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section
      ref={ref}
      className="rounded-xl border border-white/8 bg-white/[0.018] backdrop-blur-sm overflow-hidden"
    >
      <header className="flex items-center justify-between px-5 py-3 border-b border-white/8">
        <h2 className="text-[13px] font-semibold tracking-tight">Projects</h2>
        <span className="text-[10.5px] font-mono uppercase tracking-widest text-muted">
          {projects.length} total
        </span>
      </header>
      <div className="p-5 grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {projects.map((p) => (
          <div
            key={p.id}
            role="button"
            tabIndex={0}
            onClick={() => onPick(p.id)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onPick(p.id);
              }
            }}
            className={
              "text-left rounded-lg border p-3.5 transition-colors group cursor-pointer " +
              (active === p.id
                ? "border-primary/50 bg-primary/[0.06]"
                : "border-white/8 bg-white/[0.02] hover:bg-white/[0.04]")
            }
          >
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <div className="text-[13.5px] font-semibold truncate">{p.name}</div>
                <div className="text-[11.5px] text-muted font-mono truncate">{p.domain}</div>
              </div>
              <ArrowUpRight className="size-3.5 text-muted group-hover:text-primary" />
            </div>
            <div className="mt-3 flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-widest text-muted">
                <span className="size-1.5 rounded-full bg-emerald-400" /> active
              </span>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onRemove(p.id);
                }}
                className="text-muted hover:text-rose-400"
                aria-label="Delete project"
              >
                <Trash2 className="size-3.5" />
              </button>
            </div>
          </div>
        ))}

        <form
          onSubmit={submit}
          className="rounded-lg border border-dashed border-white/12 bg-white/[0.012] p-3.5 space-y-2.5"
        >
          <div className="text-[11px] uppercase tracking-widest text-muted font-mono">
            New project
          </div>
          <input
            placeholder="Project name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full rounded-md border border-white/10 bg-black/30 px-2.5 py-1.5 text-[12.5px] outline-none focus:border-primary/50"
          />
          <input
            placeholder="example.com"
            value={domain}
            onChange={(e) => setDomain(e.target.value)}
            className="w-full rounded-md border border-white/10 bg-black/30 px-2.5 py-1.5 text-[12.5px] outline-none focus:border-primary/50"
          />
          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-md bg-primary text-primary-foreground px-2.5 py-1.5 text-[12.5px] font-medium disabled:opacity-60"
          >
            {busy ? "Creating…" : "Create"}
          </button>
        </form>
      </div>
    </section>
  );
});

/* ============================== Skeletons ============================== */

function ChromeSkeleton({
  workspace,
}: {
  workspace?: { id: string; name: string; role: string; plan: string | null };
} = {}) {
  void workspace;
  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="grid lg:grid-cols-[248px_minmax(0,1fr)] min-h-screen">
        <div className="hidden lg:block border-r border-white/8 bg-black/40" />
        <div>
          <div className="h-14 border-b border-white/8 bg-black/40" />
          <div className="p-8 max-w-[1400px] mx-auto">
            <MetricsSkeleton />
          </div>
        </div>
      </div>
    </div>
  );
}

function MetricsSkeleton() {
  return (
    <div className="space-y-8 animate-pulse">
      <div className="h-8 w-64 bg-white/5 rounded" />
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="h-24 bg-white/5 rounded-xl" />
        ))}
      </div>
      <div className="h-96 bg-white/5 rounded-xl" />
    </div>
  );
}
