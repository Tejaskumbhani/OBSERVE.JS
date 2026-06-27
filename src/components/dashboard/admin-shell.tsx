import { Suspense, useEffect, useState, type ReactNode } from "react";
import { useNavigate } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { getUserTeams, getTeamSites } from "@/lib/dashboard.functions";
import {
  DashboardChrome,
  type Env,
  type Project,
  type Range,
} from "@/components/dashboard/shell";
import { NoProjectSelected } from "@/components/dashboard/empty-project";

const WS_KEY = "observe.activeWorkspaceId";

const teamsQ = () =>
  queryOptions({ queryKey: ["teams"], queryFn: () => getUserTeams() });
const sitesQ = (teamId: string) =>
  queryOptions({
    queryKey: ["sites", teamId],
    queryFn: () => getTeamSites({ data: { teamId } }),
  });

export function AdminShell({
  children,
  requireProject = true,
}: {
  children: ReactNode;
  requireProject?: boolean;
}) {
  return (
    <Suspense fallback={<ShellFallback />}>
      <Inner requireProject={requireProject}>{children}</Inner>
    </Suspense>
  );
}

function Inner({ children, requireProject }: { children: ReactNode; requireProject: boolean }) {
  const { data: teams } = useSuspenseQuery(teamsQ());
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

  if (teams.length === 0) return <ShellFallback />;
  const activeWorkspace = teams.find((t) => t.id === activeTeam) ?? teams[0];

  return (
    <Suspense fallback={<ShellFallback />}>
      <WithSites
        workspaces={teams}
        activeWorkspace={activeWorkspace}
        setActiveTeam={(id) => {
          setActiveTeam(id);
          setActiveSite(null);
        }}
        env={env}
        setEnv={setEnv}
        range={range}
        setRange={setRange}
        activeSite={activeSite}
        setActiveSite={setActiveSite}
        requireProject={requireProject}
      >
        {children}
      </WithSites>
    </Suspense>
  );
}

function WithSites({
  workspaces,
  activeWorkspace,
  setActiveTeam,
  env,
  setEnv,
  range,
  setRange,
  activeSite,
  setActiveSite,
  requireProject,
  children,
}: {
  workspaces: Array<{ id: string; name: string; role: string; plan: string | null }>;
  activeWorkspace: { id: string; name: string; role: string; plan: string | null };
  setActiveTeam: (id: string) => void;
  env: Env;
  setEnv: (e: Env) => void;
  range: Range;
  setRange: (r: Range) => void;
  activeSite: string | null;
  setActiveSite: (id: string | null) => void;
  requireProject: boolean;
  children: ReactNode;
}) {
  const navigate = useNavigate();
  const { data: sites } = useSuspenseQuery(sitesQ(activeWorkspace.id));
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
      onCreateProject={() => navigate({ to: "/workspace/projects" })}
      env={env}
      onEnvChange={setEnv}
      range={range}
      onRangeChange={setRange}
    >
      {requireProject && !activeProject ? <NoProjectSelected /> : children}
    </DashboardChrome>
  );
}

function ShellFallback() {
  return (
    <div className="min-h-screen grid place-items-center bg-background">
      <div className="text-[12px] font-mono text-muted">Loading workspace…</div>
    </div>
  );
}
