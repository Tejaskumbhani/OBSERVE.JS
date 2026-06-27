import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { useSuspenseQuery, useQueryClient } from "@tanstack/react-query";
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

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({
    meta: [
      { title: "Dashboard — Observe.js" },
      { name: "description", content: "View real-time user interaction data for your sites." },
    ],
  }),
  component: DashboardPage,
  errorComponent: ({ error, reset }) => (
    <div className="p-10 text-center">
      <p className="text-destructive">{error.message}</p>
      <button onClick={reset} className="mt-4 text-primary underline">Retry</button>
    </div>
  ),
});

function DashboardPage() {
  const fetchTeams = useServerFn(getUserTeams);
  const { data: teams } = useSuspenseQuery({
    queryKey: ["teams"],
    queryFn: () => fetchTeams(),
  });

  const [activeTeam, setActiveTeam] = useState(teams[0]?.id || "");
  const [activeSite, setActiveSite] = useState<string | null>(null);
  const [range, setRange] = useState<"24h" | "7d" | "30d">("24h");

  return (
    <div className="min-h-screen bg-background text-foreground">
      <DashboardNav />
      <main className="p-6">
        <div className="max-w-7xl mx-auto">
          {teams.length === 0 ? (
            <EmptyState message="You are not a member of any team yet." />
          ) : (
            <DashboardContent
              teams={teams}
              activeTeam={activeTeam}
              setActiveTeam={setActiveTeam}
              activeSite={activeSite}
              setActiveSite={setActiveSite}
              range={range}
              setRange={setRange}
            />
          )}
        </div>
      </main>
    </div>
  );
}

function DashboardNav() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  async function handleSignOut() {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    navigate({ to: "/auth", replace: true });
  }

  return (
    <nav className="border-b border-border bg-background/80 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        <Link to="/" className="font-mono font-bold tracking-tighter text-xl text-primary">
          OBSERVE.JS
        </Link>
        <div className="flex items-center gap-4">
          <Link to="/" className="text-sm text-muted hover:text-foreground">
            Marketing
          </Link>
          <Link to="/dashboard" className="text-sm font-medium text-foreground">
            Dashboard
          </Link>
          <button
            onClick={handleSignOut}
            className="text-sm font-medium text-muted hover:text-foreground"
          >
            Sign out
          </button>
        </div>
      </div>
    </nav>
  );
}

function DashboardContent({
  teams,
  activeTeam,
  setActiveTeam,
  activeSite,
  setActiveSite,
  range,
  setRange,
}: {
  teams: any[];
  activeTeam: string;
  setActiveTeam: (id: string) => void;
  activeSite: string | null;
  setActiveSite: (id: string | null) => void;
  range: "24h" | "7d" | "30d";
  setRange: (r: "24h" | "7d" | "30d") => void;
}) {
  const fetchSites = useServerFn(getTeamSites);
  const { data: sites } = useSuspenseQuery({
    queryKey: ["sites", activeTeam],
    queryFn: () => fetchSites({ data: { teamId: activeTeam } }),
  });

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted text-sm mt-1">Real-time telemetry across your sites.</p>
        </div>
        <div className="flex items-center gap-3">
          <select
            value={activeTeam}
            onChange={(e) => {
              setActiveTeam(e.target.value);
              setActiveSite(null);
            }}
            className="rounded-lg border border-input bg-background px-3 py-2 text-sm"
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

      <SiteList
        sites={sites || []}
        activeSite={activeSite}
        setActiveSite={setActiveSite}
        teamId={activeTeam}
        onCreate={(site) => setActiveSite(site.id)}
        onDelete={(id) => {
          if (activeSite === id) setActiveSite(null);
        }}
      />

      {activeSite ? (
        <SiteDashboard siteId={activeSite} range={range} />
      ) : (
        <EmptyState message="Select or add a site to start tracking." />
      )}
    </div>
  );
}

function RangePicker({ value, onChange }: { value: string; onChange: (v: "24h" | "7d" | "30d") => void }) {
  return (
    <div className="flex p-1 bg-[#0f0f12] border border-border rounded-lg">
      {(["24h", "7d", "30d"] as const).map((r) => (
        <button
          key={r}
          onClick={() => onChange(r)}
          className={`px-3 py-1.5 text-xs font-medium rounded-md ${value === r ? "bg-border text-foreground" : "text-muted"}`}
        >
          {r === "24h" ? "24 hours" : r === "7d" ? "7 days" : "30 days"}
        </button>
      ))}
    </div>
  );
}

function SiteList({
  sites,
  activeSite,
  setActiveSite,
  teamId,
  onCreate,
  onDelete,
}: {
  sites: any[];
  activeSite: string | null;
  setActiveSite: (id: string) => void;
  teamId: string;
  onCreate: (site: any) => void;
  onDelete: (id: string) => void;
}) {
  const [name, setName] = useState("");
  const [domain, setDomain] = useState("");
  const create = useServerFn(createSite);
  const remove = useServerFn(deleteSite);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!name || !domain) return;
    const site = await create({ data: { teamId, name, domain } });
    onCreate(site);
    setName("");
    setDomain("");
  }

  return (
    <div className="grid md:grid-cols-3 gap-4">
      {sites.map((site) => (
        <div
          key={site.id}
          onClick={() => setActiveSite(site.id)}
          className={`p-4 rounded-xl border cursor-pointer transition-colors ${
            activeSite === site.id ? "border-primary bg-primary/5" : "border-border bg-[#0f0f12]/40 hover:bg-accent"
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
                remove({ data: { siteId: site.id } }).then(() => onDelete(site.id));
              }}
              className="text-xs text-muted hover:text-destructive"
            >
              Delete
            </button>
          </div>
        </div>
      ))}
      <form onSubmit={handleCreate} className="p-4 rounded-xl border border-dashed border-border bg-[#0f0f12]/20 space-y-3">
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

function SiteDashboard({ siteId, range }: { siteId: string; range: "24h" | "7d" | "30d" }) {
  const fetchStats = useServerFn(getSiteStats);
  const fetchEvents = useServerFn(getRecentEvents);
  const fetchHeatmap = useServerFn(getClickHeatmap);
  const fetchErrors = useServerFn(getErrorFeed);
  const fetchNetwork = useServerFn(getNetworkLog);

  const { data: stats } = useSuspenseQuery({
    queryKey: ["stats", siteId, range],
    queryFn: () => fetchStats({ data: { siteId, range } }),
  });
  const { data: events } = useSuspenseQuery({
    queryKey: ["events", siteId],
    queryFn: () => fetchEvents({ data: { siteId, limit: 50 } }),
  });
  const { data: heatmap } = useSuspenseQuery({
    queryKey: ["heatmap", siteId, range],
    queryFn: () => fetchHeatmap({ data: { siteId, range } }),
  });
  const { data: errors } = useSuspenseQuery({
    queryKey: ["errors", siteId, range],
    queryFn: () => fetchErrors({ data: { siteId, range } }),
  });
  const { data: network } = useSuspenseQuery({
    queryKey: ["network", siteId, range],
    queryFn: () => fetchNetwork({ data: { siteId, range } }),
  });

  const activeSite = (stats as any)?.site || { tracking_key: "", domain: "" };

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard label="Pageviews" value={stats?.pageviews ?? 0} />
        <StatCard label="Sessions" value={stats?.sessions ?? 0} />
        <StatCard label="Errors" value={stats?.errors ?? 0} />
        <StatCard label="Avg duration" value={`${stats?.avgDuration ?? 0}s`} />
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="p-6 rounded-xl border border-border bg-[#0f0f12]/40">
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

        <div className="p-6 rounded-xl border border-border bg-[#0f0f12]/40">
          <h3 className="font-semibold mb-4">Install snippet</h3>
          <CodeSnippet filename="index.html">
            <span className="text-muted">{"<script>"}</span>
            {"\n  "}
            <span className="text-primary">window</span>
            {".__OBSERVE_ID = "}
            <span className="text-amber-400">{`'${activeSite.tracking_key || "..."}'`}</span>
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
        <div className="p-6 rounded-xl border border-border bg-[#0f0f12]/40">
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

        <div className="p-6 rounded-xl border border-border bg-[#0f0f12]/40">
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

      <div className="p-6 rounded-xl border border-border bg-[#0f0f12]/40">
        <h3 className="font-semibold mb-4">Network requests</h3>
        <div className="space-y-2 max-h-80 overflow-auto">
          {(network || []).length === 0 ? (
            <div className="text-sm text-muted">No network events captured yet.</div>
          ) : (
            (network || []).map((row: any, i: number) => (
              <div key={i} className="flex justify-between text-sm py-2 border-b border-border/50">
                <div className="flex items-center gap-3">
                  <span className={`text-xs font-mono ${row.failed ? "text-destructive" : "text-primary"}`}>
                    {row.method}
                  </span>
                  <span className="font-mono text-xs truncate max-w-[300px]">{row.url}</span>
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
    <div className="p-5 rounded-xl border border-border bg-[#0f0f12]/40">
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
