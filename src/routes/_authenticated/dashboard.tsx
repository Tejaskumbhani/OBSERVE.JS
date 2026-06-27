import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState, useEffect, Suspense } from "react";
import { useSuspenseQuery, useQueryClient, queryOptions } from "@tanstack/react-query";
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
import { CodeSnippet } from "@/components/code-snippet";
import { supabase } from "@/integrations/supabase/client";
import { OnboardingWizard } from "@/components/onboarding-wizard";

const teamsQueryOptions = () =>
  queryOptions({
    queryKey: ["teams"],
    queryFn: () => getUserTeams(),
  });

const sitesQueryOptions = (teamId: string) =>
  queryOptions({
    queryKey: ["sites", teamId],
    queryFn: () => getTeamSites({ data: { teamId } }),
  });

const statsQueryOptions = (siteId: string, range: "24h" | "7d" | "30d") =>
  queryOptions({
    queryKey: ["stats", siteId, range],
    queryFn: () => getSiteStats({ data: { siteId, range } }),
  });

const eventsQueryOptions = (siteId: string) =>
  queryOptions({
    queryKey: ["events", siteId],
    queryFn: () => getRecentEvents({ data: { siteId, limit: 50 } }),
  });

const heatmapQueryOptions = (siteId: string, range: "24h" | "7d" | "30d") =>
  queryOptions({
    queryKey: ["heatmap", siteId, range],
    queryFn: () => getClickHeatmap({ data: { siteId, range } }),
  });

const errorsQueryOptions = (siteId: string, range: "24h" | "7d" | "30d") =>
  queryOptions({
    queryKey: ["errors", siteId, range],
    queryFn: () => getErrorFeed({ data: { siteId, range } }),
  });

const networkQueryOptions = (siteId: string, range: "24h" | "7d" | "30d") =>
  queryOptions({
    queryKey: ["network", siteId, range],
    queryFn: () => getNetworkLog({ data: { siteId, range } }),
  });

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({
    meta: [
      { title: "Dashboard — Observe.js" },
      { name: "description", content: "View real-time user interaction data for your sites." },
    ],
  }),
  loader: async ({ context }) => {
    await context.queryClient.ensureQueryData(teamsQueryOptions());
  },
  pendingComponent: DashboardSkeleton,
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

function DashboardPage() {
  return (
    <div className="relative min-h-screen bg-background text-foreground overflow-x-hidden">
      <div className="pointer-events-none fixed inset-0 -z-10">
        <div className="absolute inset-0 grid-lines grid-fade opacity-60" />
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[900px] h-[420px] rounded-full bg-primary/[0.08] blur-[120px]" />
      </div>
      <DashboardNav />
      <main className="px-4 sm:px-6 py-6 sm:py-10">
        <div className="max-w-7xl mx-auto">
          <Suspense fallback={<DashboardSkeleton />}>
            <DashboardShell />
          </Suspense>
        </div>
      </main>
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="space-y-8 animate-pulse">
      <div className="h-8 w-48 bg-border rounded" />
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="h-24 bg-border rounded-xl" />
        ))}
      </div>
      <div className="h-96 bg-border rounded-xl" />
    </div>
  );
}

function DashboardShell() {
  const { data: teams } = useSuspenseQuery(teamsQueryOptions());
  const [activeTeam, setActiveTeam] = useState(teams[0]?.id || "");
  const [activeSite, setActiveSite] = useState<string | null>(null);
  const [activeTrackingKey, setActiveTrackingKey] = useState<string | null>(null);
  const [range, setRange] = useState<"24h" | "7d" | "30d">("24h");

  if (teams.length === 0) {
    return <EmptyState message="You are not a member of any team yet." />;
  }

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-[minmax(0,1fr)] gap-4 md:flex md:items-center md:justify-between">
        <div className="min-w-0">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted text-sm mt-1">Real-time telemetry across your sites.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          <select
            value={activeTeam}
            onChange={(e) => {
              setActiveTeam(e.target.value);
              setActiveSite(null);
              setActiveTrackingKey(null);
            }}
            className="rounded-lg border border-input bg-surface px-3 py-2 text-sm min-w-0 max-w-[50vw] truncate"
          >
            {teams.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>
          <RangePicker value={range} onChange={setRange} />
        </div>
      </div>

      <Suspense fallback={<DashboardSkeleton />}>
        <SiteManager
          teamId={activeTeam}
          activeSite={activeSite}
          setActiveSite={setActiveSite}
          setActiveTrackingKey={setActiveTrackingKey}
        />
      </Suspense>

      {activeSite ? (
        <Suspense fallback={<DashboardSkeleton />}>
          <SiteDashboard
            siteId={activeSite}
            trackingKey={activeTrackingKey}
            range={range}
          />
        </Suspense>
      ) : (
        <EmptyState message="Select or add a site to start tracking." />
      )}
    </div>
  );
}

function DashboardNav() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState<string>("");
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      const { data } = await supabase.auth.getUser();
      const user = data.user;
      if (!user) return;
      setEmail(user.email ?? "");
      const { data: profile } = await supabase
        .from("profiles")
        .select("avatar_url")
        .eq("id", user.id)
        .maybeSingle();
      if (profile?.avatar_url) setAvatarUrl(profile.avatar_url);
    })();
  }, []);

  useEffect(() => {
    function onClick(e: MouseEvent) {
      const target = e.target as HTMLElement;
      if (!target.closest("[data-user-menu]")) setOpen(false);
    }
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  async function handleSignOut() {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    navigate({ to: "/auth", replace: true });
  }

  const initial = (email[0] ?? "?").toUpperCase();

  return (
    <nav className="border-b border-white/10 bg-black/60 backdrop-blur-xl sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-3">
        <Link to="/" className="flex items-center gap-2 font-semibold tracking-tight shrink-0 min-w-0">
          <span className="grid place-items-center size-5 rounded-[5px] bg-primary shadow-[0_0_15px_rgba(99,102,241,0.55)] shrink-0">
            <svg viewBox="0 0 24 24" className="size-3 text-white" fill="none" stroke="currentColor" strokeWidth="3">
              <circle cx="12" cy="12" r="3" />
            </svg>
          </span>
          <span className="text-[14px] truncate">Observe<span className="text-muted">.js</span></span>
        </Link>
        <div className="flex items-center gap-2 sm:gap-4 shrink-0">
          <Link to="/" className="hidden sm:inline text-sm text-muted hover:text-foreground">
            Marketing
          </Link>
          <Link
            to="/workspace"
            className="text-sm font-medium text-muted hover:text-foreground"
          >
            Workspace
          </Link>
          <Link
            to="/dashboard"
            className="text-sm font-medium text-foreground"
            activeProps={{ className: "text-foreground" }}
          >
            Analytics
          </Link>
          <div className="relative" data-user-menu>
            <button
              onClick={() => setOpen((v) => !v)}
              className="flex items-center gap-2 rounded-full border border-border hover:border-primary/50 transition-colors p-0.5 pr-2 sm:pr-3"
              aria-label="Account menu"
            >
              {avatarUrl ? (
                <img src={avatarUrl} alt="" className="h-8 w-8 rounded-full object-cover" />
              ) : (
                <span className="h-8 w-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-bold">
                  {initial}
                </span>
              )}
              <svg className="h-3 w-3 text-muted" viewBox="0 0 12 12" fill="currentColor">
                <path d="M3 4.5L6 7.5L9 4.5H3Z" />
              </svg>
            </button>
            {open && (
              <div className="absolute right-0 mt-2 w-60 rounded-lg border border-border bg-card shadow-lg overflow-hidden z-50">
                <div className="px-4 py-3 border-b border-border">
                  <p className="text-xs text-muted">Signed in as</p>
                  <p className="text-sm font-medium text-foreground truncate">{email}</p>
                </div>
                <Link
                  to="/settings"
                  onClick={() => setOpen(false)}
                  className="block px-4 py-2.5 text-sm text-foreground hover:bg-accent"
                >
                  Account settings
                </Link>
                <Link
                  to="/"
                  onClick={() => setOpen(false)}
                  className="block sm:hidden px-4 py-2.5 text-sm text-foreground hover:bg-accent"
                >
                  Marketing site
                </Link>
                <button
                  onClick={handleSignOut}
                  className="block w-full text-left px-4 py-2.5 text-sm text-foreground hover:bg-accent border-t border-border"
                >
                  Sign out
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}

function RangePicker({ value, onChange }: { value: string; onChange: (v: "24h" | "7d" | "30d") => void }) {
  return (
    <div className="flex p-1 bg-card border border-border rounded-lg">
      {(["24h", "7d", "30d"] as const).map((r) => (
        <button
          key={r}
          onClick={() => onChange(r)}
          className={`px-3 py-1.5 text-xs font-medium rounded-md ${
            value === r ? "bg-border text-foreground" : "text-muted"
          }`}
        >
          {r === "24h" ? "24 hours" : r === "7d" ? "7 days" : "30 days"}
        </button>
      ))}
    </div>
  );
}

function SiteManager({
  teamId,
  activeSite,
  setActiveSite,
  setActiveTrackingKey,
}: {
  teamId: string;
  activeSite: string | null;
  setActiveSite: (id: string | null) => void;
  setActiveTrackingKey: (key: string | null) => void;
}) {
  const { data: sites } = useSuspenseQuery(sitesQueryOptions(teamId));
  const [name, setName] = useState("");
  const [domain, setDomain] = useState("");
  const create = useServerFn(createSite);
  const remove = useServerFn(deleteSite);
  const queryClient = useQueryClient();

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!name || !domain) return;
    const site = await create({ data: { teamId, name, domain } });
    await queryClient.invalidateQueries({ queryKey: ["sites", teamId] });
    setActiveSite(site.id);
    setActiveTrackingKey(site.tracking_key);
    setName("");
    setDomain("");
  }

  async function handleDelete(id: string) {
    await remove({ data: { siteId: id } });
    await queryClient.invalidateQueries({ queryKey: ["sites", teamId] });
    if (activeSite === id) {
      setActiveSite(null);
      setActiveTrackingKey(null);
    }
  }

  if ((sites || []).length === 0) {
    return (
      <OnboardingWizard
        teamId={teamId}
        onComplete={async (id, key) => {
          setActiveSite(id);
          setActiveTrackingKey(key);
          await queryClient.invalidateQueries({ queryKey: ["sites", teamId] });
        }}
      />
    );
  }

  return (
    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {(sites || []).map((site) => (
        <div
          key={site.id}
          onClick={() => {
            setActiveSite(site.id);
            setActiveTrackingKey(site.tracking_key);
          }}
          className={`p-4 rounded-xl border cursor-pointer transition-colors ${
            activeSite === site.id
              ? "border-primary bg-primary/5"
              : "border-border bg-card/40 hover:bg-accent"
          }`}
        >
          <div className="flex items-start justify-between">
            <div>
              <div className="font-semibold">{site.name}</div>
              <div className="text-sm text-muted">{site.domain}</div>
            </div>
            <button
              onClick={(e) => {
                e.stopPropagation();
                handleDelete(site.id);
              }}
              className="text-xs text-muted hover:text-destructive"
            >
              Delete
            </button>
          </div>
        </div>
      ))}
      <form
        onSubmit={handleCreate}
        className="p-4 rounded-xl border border-dashed border-border bg-card/20 space-y-3"
      >
        <div className="text-sm font-medium text-muted">Add site</div>
        <input
          placeholder="Site name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
        />
        <input
          placeholder="example.com"
          value={domain}
          onChange={(e) => setDomain(e.target.value)}
          className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
        />
        <button
          type="submit"
          className="w-full rounded-md bg-primary px-3 py-2 text-sm font-bold text-primary-foreground hover:bg-primary/90"
        >
          Create
        </button>
      </form>
    </div>
  );
}

function SiteDashboard({
  siteId,
  trackingKey,
  range,
}: {
  siteId: string;
  trackingKey: string | null;
  range: "24h" | "7d" | "30d";
}) {
  const { data: stats } = useSuspenseQuery(statsQueryOptions(siteId, range));
  const { data: events } = useSuspenseQuery(eventsQueryOptions(siteId));
  const { data: heatmap } = useSuspenseQuery(heatmapQueryOptions(siteId, range));
  const { data: errors } = useSuspenseQuery(errorsQueryOptions(siteId, range));
  const { data: network } = useSuspenseQuery(networkQueryOptions(siteId, range));

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard label="Pageviews" value={stats?.pageviews ?? 0} />
        <StatCard label="Sessions" value={stats?.sessions ?? 0} />
        <StatCard label="Errors" value={stats?.errors ?? 0} />
        <StatCard label="Avg duration" value={`${stats?.avgDuration ?? 0}s`} />
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="p-6 rounded-xl border border-border bg-card/40">
          <h3 className="font-semibold mb-4">Live event stream</h3>
          <div className="space-y-2 max-h-96 overflow-auto">
            {(events || []).length === 0 ? (
              <div className="text-sm text-muted">No events yet. Install the snippet to start tracking.</div>
            ) : (
              (events || []).map((event: any) => (
                <div key={event.id} className="flex items-center justify-between py-2 border-b border-border/50 text-sm">
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-mono uppercase text-primary">{event.type}</span>
                    <span className="text-muted">{event.path || "/"}</span>
                  </div>
                  <span className="text-xs text-muted">{new Date(event.timestamp).toLocaleTimeString()}</span>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="p-6 rounded-xl border border-border bg-card/40">
          <h3 className="font-semibold mb-4">Install snippet</h3>
          <CodeSnippet filename="index.html">
            <span className="text-muted">{"<script>"}</span>
            {"\n  "}
            <span className="text-primary">window</span>
            {".__OBSERVE_ID = "}
            <span className="text-amber-400">{`'${trackingKey || siteId}'`}</span>
            {";\n  "}
            <span className="text-primary">import</span>
            {"("}
            <span className="text-amber-400">{`"/observe.js"`}</span>
            {")\n"}
            <span className="text-muted">{"</script>"}</span>
          </CodeSnippet>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="p-6 rounded-xl border border-border bg-card/40">
          <h3 className="font-semibold mb-4">Click heatmap</h3>
          <div className="space-y-2 max-h-80 overflow-auto">
            {(heatmap || []).length === 0 ? (
              <div className="text-sm text-muted">No clicks recorded yet.</div>
            ) : (
              (heatmap || []).map((row: any) => (
                <div key={row.element} className="flex justify-between text-sm py-1">
                  <span className="font-mono text-xs truncate max-w-[70%]">{row.element}</span>
                  <span className="text-primary font-semibold">{row.count}</span>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="p-6 rounded-xl border border-border bg-card/40">
          <h3 className="font-semibold mb-4">JS errors</h3>
          <div className="space-y-3 max-h-80 overflow-auto">
            {(errors || []).length === 0 ? (
              <div className="text-sm text-muted">No errors recorded. Good job.</div>
            ) : (
              (errors || []).map((row: any) => (
                <div key={row.message} className="border-l-2 border-destructive pl-3 text-sm">
                  <div className="font-medium text-destructive">{row.message}</div>
                  <div className="text-xs text-muted mt-1">
                    {row.count}× · {new Date(row.lastSeen).toLocaleDateString()}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      <div className="p-6 rounded-xl border border-border bg-card/40">
        <h3 className="font-semibold mb-4">Network requests</h3>
        <div className="space-y-2 max-h-80 overflow-auto">
          {(network || []).length === 0 ? (
            <div className="text-sm text-muted">No network events captured yet.</div>
          ) : (
            (network || []).map((row: any, i: number) => (
              <div key={i} className="grid grid-cols-[minmax(0,1fr)_auto] gap-2 items-center text-sm py-2 border-b border-border/50">
                <div className="flex items-center gap-3 min-w-0">
                  <span className={`text-xs font-mono shrink-0 ${row.failed ? "text-destructive" : "text-primary"}`}>
                    {row.method}
                  </span>
                  <span className="font-mono text-xs truncate">{row.url}</span>
                </div>
                <div className="text-xs text-muted">
                  {row.status || "—"} · {row.duration}ms
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: number | string }) {
  return (
    <div className="p-5 rounded-xl border border-border bg-card/40">
      <div className="text-sm text-muted">{label}</div>
      <div className="text-3xl font-bold mt-2">{value}</div>
    </div>
  );
}

function EmptyState({ message }: { message: string }) {
  return (
    <div className="p-12 rounded-xl border border-dashed border-border text-center">
      <div className="text-4xl mb-4">📊</div>
      <p className="text-muted">{message}</p>
    </div>
  );
}
