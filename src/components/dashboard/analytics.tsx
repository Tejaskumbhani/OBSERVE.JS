import { useMemo } from "react";
import { Link } from "@tanstack/react-router";
import {
  Activity,
  AlertTriangle,
  ArrowDownRight,
  ArrowUpRight,
  Compass,
  Eye,
  Flame,
  GitBranch,
  Gauge,
  Network,
  Rocket,
  Sparkles,
  Timer,
  TrendingUp,
  Users,
  Zap,
} from "lucide-react";
import type { Range } from "./shell";

/* ============================== Types ============================== */

type AnyEvent = {
  id: string;
  type: string;
  path: string | null;
  element: string | null;
  data: any;
  metadata: any;
  timestamp: string;
  external_session_id: string | null;
};

type NetworkRow = {
  url: string;
  method: string;
  status: number;
  duration: number;
  failed: boolean;
  error?: string;
  timestamp: string;
  path: string | null;
};

type ErrorRow = {
  message: string;
  count: number;
  lastSeen: string;
  paths: string[];
};

type HeatmapRow = { element: string; count: number };

type Stats = {
  pageviews: number;
  sessions: number;
  errors: number;
  avgDuration: number;
};

/* ============================== Root ============================== */

export function SiteAnalytics({
  stats,
  events,
  heatmap,
  errors,
  network,
  range,
}: {
  stats: Stats | null;
  events: AnyEvent[];
  heatmap: HeatmapRow[];
  errors: ErrorRow[];
  network: NetworkRow[];
  range: Range;
}) {
  return (
    <div className="space-y-6">
      <Overview stats={stats} events={events} errors={errors} network={network} />

      <div className="grid lg:grid-cols-3 gap-5">
        <Realtime events={events} className="lg:col-span-2" />
        <ActiveSessions events={events} />
      </div>

      <UserActivity events={events} range={range} />

      <div className="grid lg:grid-cols-2 gap-5">
        <Conversion events={events} />
        <FeatureAdoption heatmap={heatmap} />
      </div>

      <div className="grid lg:grid-cols-2 gap-5">
        <TopPages events={events} />
        <TopErrors errors={errors} />
      </div>

      <div className="grid lg:grid-cols-2 gap-5">
        <TopAPIs network={network} />
        <SlowestRequests network={network} />
      </div>

      <div className="grid lg:grid-cols-3 gap-5">
        <RecentDeployments className="lg:col-span-1" />
        <LiveStream events={events} className="lg:col-span-2" />
      </div>
    </div>
  );
}

/* ============================== Overview ============================== */

function Overview({
  stats,
  events,
  errors,
  network,
}: {
  stats: Stats | null;
  events: AnyEvent[];
  errors: ErrorRow[];
  network: NetworkRow[];
}) {
  const split = useMemo(() => splitWindow(events), [events]);
  const errorBudget = useMemo(() => {
    const total = errors.reduce((acc, e) => acc + e.count, 0);
    const pv = stats?.pageviews || 1;
    return (total / pv) * 100;
  }, [errors, stats]);
  const apdex = useMemo(() => {
    if (!network.length) return null;
    const ok = network.filter((n) => !n.failed && n.duration < 500).length;
    const tolerable = network.filter((n) => !n.failed && n.duration >= 500 && n.duration < 1500).length;
    return Math.round(((ok + tolerable / 2) / network.length) * 100);
  }, [network]);

  return (
    <section className="rounded-2xl border border-white/8 bg-white/[0.018] p-5 sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-[11px] font-mono uppercase tracking-widest text-muted">
          <Sparkles className="size-3.5 text-primary" />
          Overview · what changed
        </div>
        <span className="text-[10.5px] font-mono uppercase tracking-widest text-muted">
          vs previous window
        </span>
      </div>

      <div className="mt-5 grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <InsightCard
          icon={Users}
          label="Active users"
          value={split.uniqueNow.toLocaleString()}
          delta={pct(split.uniqueNow, split.uniquePrev)}
          tone="primary"
          subtitle={`${split.sessionsNow} sessions`}
        />
        <InsightCard
          icon={Eye}
          label="Pageviews"
          value={(stats?.pageviews ?? 0).toLocaleString()}
          delta={pct(split.pvNow, split.pvPrev)}
          tone="emerald"
          subtitle={`${split.pvNow} in current window`}
        />
        <InsightCard
          icon={AlertTriangle}
          label="Error budget"
          value={`${errorBudget.toFixed(2)}%`}
          delta={null}
          tone={errorBudget > 1 ? "rose" : "emerald"}
          subtitle={errorBudget > 1 ? "above 1% threshold" : "within target"}
        />
        <InsightCard
          icon={Gauge}
          label="Apdex"
          value={apdex == null ? "—" : `${apdex}`}
          delta={null}
          tone={apdex == null ? "muted" : apdex >= 85 ? "emerald" : apdex >= 60 ? "amber" : "rose"}
          subtitle="500ms / 1.5s targets"
        />
      </div>
    </section>
  );
}

function InsightCard({
  icon: Icon,
  label,
  value,
  delta,
  subtitle,
  tone,
}: {
  icon: typeof Activity;
  label: string;
  value: string;
  delta: number | null;
  subtitle: string;
  tone: "primary" | "emerald" | "rose" | "amber" | "muted";
}) {
  const tones = {
    primary: "text-primary bg-primary/10 border-primary/20",
    emerald: "text-emerald-300 bg-emerald-500/10 border-emerald-500/20",
    rose: "text-rose-300 bg-rose-500/10 border-rose-500/20",
    amber: "text-amber-300 bg-amber-500/10 border-amber-500/20",
    muted: "text-muted bg-white/[0.04] border-white/10",
  } as const;
  const positive = delta != null && delta >= 0;
  return (
    <div className="relative overflow-hidden rounded-xl border border-white/8 bg-black/30 p-4">
      <div className="flex items-start justify-between">
        <div className="text-[11px] font-mono uppercase tracking-widest text-muted">{label}</div>
        <div className={"grid place-items-center size-7 rounded-md border " + tones[tone]}>
          <Icon className="size-3.5" />
        </div>
      </div>
      <div className="mt-2 flex items-baseline gap-2">
        <div className="text-[26px] font-semibold tracking-tight tabular-nums">{value}</div>
        {delta != null && (
          <span
            className={
              "inline-flex items-center gap-0.5 text-[11px] font-mono " +
              (positive ? "text-emerald-300" : "text-rose-300")
            }
          >
            {positive ? (
              <ArrowUpRight className="size-3" />
            ) : (
              <ArrowDownRight className="size-3" />
            )}
            {Math.abs(delta).toFixed(0)}%
          </span>
        )}
      </div>
      <div className="mt-1 text-[11.5px] text-muted">{subtitle}</div>
    </div>
  );
}

/* ============================== Realtime visitors ============================== */

function Realtime({ events, className = "" }: { events: AnyEvent[]; className?: string }) {
  const buckets = useMemo(() => bucketByMinute(events, 60), [events]);
  const totalNow = buckets.at(-1) ?? 0;
  const peak = Math.max(...buckets, 1);
  const uniqueLast5 = useMemo(() => {
    const since = Date.now() - 5 * 60 * 1000;
    const ids = new Set<string>();
    for (const e of events) {
      if (new Date(e.timestamp).getTime() >= since && e.external_session_id)
        ids.add(e.external_session_id);
    }
    return ids.size;
  }, [events]);

  return (
    <Card
      icon={Activity}
      title="Realtime visitors"
      subtitle="Are people on the site right now?"
      className={className}
      right={
        <span className="inline-flex items-center gap-1.5 text-[10.5px] font-mono uppercase tracking-widest text-muted">
          <span className="size-1.5 rounded-full bg-emerald-400 animate-pulse" /> last 60 min
        </span>
      }
    >
      <div className="grid grid-cols-[auto_1fr] gap-6 items-end">
        <div>
          <div className="text-[44px] font-semibold tracking-tight tabular-nums leading-none">
            {uniqueLast5}
          </div>
          <div className="mt-1 text-[11px] font-mono uppercase tracking-widest text-muted">
            live in last 5 min
          </div>
          <div className="mt-4 text-[12px] text-muted">
            Peak <span className="text-foreground font-mono">{peak}</span> events/min ·{" "}
            <span className="text-foreground font-mono">{totalNow}</span> last minute
          </div>
        </div>
        <Areaspark values={buckets} height={88} />
      </div>
    </Card>
  );
}

/* ============================== Active sessions ============================== */

function ActiveSessions({ events }: { events: AnyEvent[] }) {
  const sessions = useMemo(() => {
    const map = new Map<
      string,
      { id: string; count: number; lastSeen: number; path: string | null }
    >();
    for (const e of events) {
      if (!e.external_session_id) continue;
      const t = new Date(e.timestamp).getTime();
      const ex = map.get(e.external_session_id);
      if (ex) {
        ex.count += 1;
        if (t > ex.lastSeen) {
          ex.lastSeen = t;
          ex.path = e.path;
        }
      } else {
        map.set(e.external_session_id, {
          id: e.external_session_id,
          count: 1,
          lastSeen: t,
          path: e.path,
        });
      }
    }
    return Array.from(map.values())
      .sort((a, b) => b.lastSeen - a.lastSeen)
      .slice(0, 8);
  }, [events]);

  return (
    <Card icon={Compass} title="Active sessions" subtitle="Who's on the site now">
      {sessions.length === 0 ? (
        <Empty text="No live sessions detected." />
      ) : (
        <ul className="-mx-2">
          {sessions.map((s) => (
            <li
              key={s.id}
              className="flex items-center gap-2.5 rounded-md px-2 py-1.5 hover:bg-white/[0.03]"
            >
              <span className="grid place-items-center size-7 rounded-full bg-gradient-to-br from-primary via-fuchsia-500 to-amber-400 text-[10px] font-mono text-white shrink-0">
                {s.id.slice(0, 2).toUpperCase()}
              </span>
              <div className="min-w-0 flex-1">
                <div className="text-[12.5px] font-mono truncate">{s.path || "/"}</div>
                <div className="text-[10.5px] text-muted">
                  {s.count} events · {ago(s.lastSeen)}
                </div>
              </div>
              <span className="size-1.5 rounded-full bg-emerald-400" />
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

/* ============================== User activity ============================== */

function UserActivity({ events, range }: { events: AnyEvent[]; range: Range }) {
  const buckets = useMemo(() => {
    const bins = range === "24h" ? 24 : range === "7d" ? 7 : 30;
    const span = range === "24h" ? 60 * 60 * 1000 : 24 * 60 * 60 * 1000;
    const now = Date.now();
    const arr = Array.from({ length: bins }, () => ({
      pageview: 0,
      click: 0,
      error: 0,
      network: 0,
      other: 0,
    }));
    for (const e of events) {
      const t = new Date(e.timestamp).getTime();
      const idx = bins - 1 - Math.floor((now - t) / span);
      if (idx < 0 || idx >= bins) continue;
      const key = (["pageview", "click", "error", "network"] as const).includes(
        e.type as any
      )
        ? (e.type as "pageview" | "click" | "error" | "network")
        : "other";
      arr[idx][key] += 1;
    }
    return arr;
  }, [events, range]);

  const max = Math.max(
    1,
    ...buckets.map((b) => b.pageview + b.click + b.error + b.network + b.other)
  );

  const totals = buckets.reduce(
    (acc, b) => ({
      pageview: acc.pageview + b.pageview,
      click: acc.click + b.click,
      error: acc.error + b.error,
      network: acc.network + b.network,
      other: acc.other + b.other,
    }),
    { pageview: 0, click: 0, error: 0, network: 0, other: 0 }
  );

  const legend: Array<[string, string, number]> = [
    ["Pageviews", "bg-primary", totals.pageview],
    ["Clicks", "bg-fuchsia-500", totals.click],
    ["Network", "bg-sky-400", totals.network],
    ["Errors", "bg-rose-400", totals.error],
    ["Other", "bg-white/30", totals.other],
  ];

  return (
    <Card
      icon={TrendingUp}
      title="User activity"
      subtitle="When does engagement happen? Plan releases around real traffic."
      right={
        <div className="hidden sm:flex items-center gap-3 text-[11px]">
          {legend.map(([label, color]) => (
            <span key={label} className="inline-flex items-center gap-1.5 text-muted">
              <span className={"size-2 rounded-sm " + color} /> {label}
            </span>
          ))}
        </div>
      }
    >
      <div className="flex items-end gap-[3px] h-44">
        {buckets.map((b, i) => {
          const total = b.pageview + b.click + b.error + b.network + b.other;
          const h = (total / max) * 100;
          return (
            <div
              key={i}
              className="group flex-1 flex flex-col-reverse rounded-sm overflow-hidden bg-white/[0.02] hover:bg-white/[0.04] transition-colors"
              style={{ height: "100%" }}
              title={`bucket ${i + 1}: ${total} events`}
            >
              <div className="w-full flex flex-col-reverse" style={{ height: `${h}%` }}>
                {b.pageview > 0 && (
                  <div className="bg-primary" style={{ height: `${(b.pageview / total) * 100}%` }} />
                )}
                {b.click > 0 && (
                  <div
                    className="bg-fuchsia-500"
                    style={{ height: `${(b.click / total) * 100}%` }}
                  />
                )}
                {b.network > 0 && (
                  <div className="bg-sky-400" style={{ height: `${(b.network / total) * 100}%` }} />
                )}
                {b.error > 0 && (
                  <div className="bg-rose-400" style={{ height: `${(b.error / total) * 100}%` }} />
                )}
                {b.other > 0 && (
                  <div className="bg-white/30" style={{ height: `${(b.other / total) * 100}%` }} />
                )}
              </div>
            </div>
          );
        })}
      </div>
      <div className="mt-3 flex items-center justify-between text-[10.5px] font-mono uppercase tracking-widest text-muted">
        <span>{range === "24h" ? "24h ago" : range === "7d" ? "7d ago" : "30d ago"}</span>
        <span>now</span>
      </div>
    </Card>
  );
}

/* ============================== Conversion funnel ============================== */

function Conversion({ events }: { events: AnyEvent[] }) {
  const data = useMemo(() => {
    const sessions = new Set<string>();
    const viewed = new Set<string>();
    const clicked = new Set<string>();
    const converted = new Set<string>();
    for (const e of events) {
      const sid = e.external_session_id;
      if (!sid) continue;
      sessions.add(sid);
      if (e.type === "pageview") viewed.add(sid);
      if (e.type === "click") clicked.add(sid);
      if (
        e.type === "conversion" ||
        /\/(checkout|signup|success|order|thank)/i.test(e.path ?? "")
      )
        converted.add(sid);
    }
    return [
      { label: "Visited", value: sessions.size },
      { label: "Viewed page", value: viewed.size },
      { label: "Engaged (click)", value: clicked.size },
      { label: "Converted", value: converted.size },
    ];
  }, [events]);
  const top = data[0].value || 1;

  return (
    <Card
      icon={Rocket}
      title="Conversion funnel"
      subtitle="Where do users drop off before converting?"
    >
      <ul className="space-y-2">
        {data.map((d, i) => {
          const pct = (d.value / top) * 100;
          const drop =
            i === 0 || data[i - 1].value === 0
              ? 0
              : 100 - (d.value / data[i - 1].value) * 100;
          return (
            <li key={d.label}>
              <div className="flex items-center justify-between text-[12.5px]">
                <span className="text-foreground/85">{d.label}</span>
                <span className="font-mono text-muted">
                  {d.value.toLocaleString()}{" "}
                  {i > 0 && (
                    <span
                      className={
                        drop > 30 ? "text-rose-300" : drop > 10 ? "text-amber-300" : "text-emerald-300"
                      }
                    >
                      · −{drop.toFixed(0)}%
                    </span>
                  )}
                </span>
              </div>
              <div className="mt-1 h-2 rounded bg-white/[0.04] overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-primary via-fuchsia-500 to-emerald-400"
                  style={{ width: `${pct}%` }}
                />
              </div>
            </li>
          );
        })}
      </ul>
      <p className="mt-4 text-[11.5px] text-muted">
        Biggest drop:{" "}
        <span className="text-foreground/85 font-medium">
          {biggestDrop(data)}
        </span>{" "}
        — focus shipping effort here next.
      </p>
    </Card>
  );
}

function biggestDrop(data: Array<{ label: string; value: number }>): string {
  let max = 0;
  let label = "—";
  for (let i = 1; i < data.length; i++) {
    if (data[i - 1].value === 0) continue;
    const drop = 1 - data[i].value / data[i - 1].value;
    if (drop > max) {
      max = drop;
      label = `${data[i - 1].label} → ${data[i].label}`;
    }
  }
  return label;
}

/* ============================== Feature adoption ============================== */

function FeatureAdoption({ heatmap }: { heatmap: HeatmapRow[] }) {
  const top = heatmap.slice(0, 8);
  const total = top.reduce((acc, r) => acc + r.count, 0) || 1;
  return (
    <Card
      icon={Flame}
      title="Feature adoption"
      subtitle="Which UI elements are actually used?"
    >
      {top.length === 0 ? (
        <Empty text="No click data yet." />
      ) : (
        <div className="grid grid-cols-3 sm:grid-cols-4 gap-1.5">
          {top.map((r, i) => {
            const share = (r.count / total) * 100;
            const intensity = Math.min(1, share / 35);
            return (
              <div
                key={r.element + i}
                className="rounded-md border border-white/8 p-2.5 min-h-[70px] flex flex-col justify-between"
                style={{
                  background: `color-mix(in oklab, var(--primary) ${Math.round(
                    intensity * 35
                  )}%, transparent)`,
                }}
                title={r.element}
              >
                <div className="text-[10px] font-mono text-foreground/80 truncate">
                  {r.element}
                </div>
                <div className="text-[13px] font-semibold tabular-nums">
                  {share.toFixed(0)}%
                </div>
              </div>
            );
          })}
        </div>
      )}
    </Card>
  );
}

/* ============================== Top pages ============================== */

function TopPages({ events }: { events: AnyEvent[] }) {
  const rows = useMemo(() => {
    const m = new Map<string, { views: number; errors: number; sessions: Set<string> }>();
    for (const e of events) {
      const p = e.path || "/";
      const row = m.get(p) ?? { views: 0, errors: 0, sessions: new Set<string>() };
      if (e.type === "pageview") row.views += 1;
      if (e.type === "error") row.errors += 1;
      if (e.external_session_id) row.sessions.add(e.external_session_id);
      m.set(p, row);
    }
    return Array.from(m.entries())
      .map(([path, r]) => ({
        path,
        views: r.views,
        errors: r.errors,
        sessions: r.sessions.size,
        errorRate: r.views ? (r.errors / r.views) * 100 : 0,
      }))
      .sort((a, b) => b.views - a.views || b.sessions - a.sessions)
      .slice(0, 8);
  }, [events]);

  const max = Math.max(1, ...rows.map((r) => r.views));

  return (
    <Card
      icon={Eye}
      title="Top pages"
      subtitle="Which pages drive the most traffic — and where it breaks."
    >
      {rows.length === 0 ? (
        <Empty text="No page data yet." />
      ) : (
        <ul className="space-y-2">
          {rows.map((r) => (
            <li key={r.path}>
              <div className="flex items-center justify-between text-[12.5px]">
                <span className="font-mono truncate max-w-[60%]">{r.path}</span>
                <span className="font-mono text-muted">
                  {r.views} views ·{" "}
                  <span
                    className={
                      r.errorRate > 5
                        ? "text-rose-300"
                        : r.errorRate > 1
                        ? "text-amber-300"
                        : "text-emerald-300"
                    }
                  >
                    {r.errorRate.toFixed(1)}%
                  </span>
                </span>
              </div>
              <div className="mt-1 h-1.5 rounded bg-white/[0.04] overflow-hidden">
                <div
                  className="h-full bg-primary/80"
                  style={{ width: `${(r.views / max) * 100}%` }}
                />
              </div>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

/* ============================== Top APIs ============================== */

function TopAPIs({ network }: { network: NetworkRow[] }) {
  const rows = useMemo(() => {
    const m = new Map<string, { calls: number; fail: number; durations: number[] }>();
    for (const n of network) {
      const key = `${n.method} ${shortUrl(n.url)}`;
      const r = m.get(key) ?? { calls: 0, fail: 0, durations: [] };
      r.calls += 1;
      if (n.failed) r.fail += 1;
      r.durations.push(n.duration);
      m.set(key, r);
    }
    return Array.from(m.entries())
      .map(([k, r]) => ({
        key: k,
        calls: r.calls,
        fail: r.fail,
        p50: percentile(r.durations, 50),
        p95: percentile(r.durations, 95),
      }))
      .sort((a, b) => b.calls - a.calls)
      .slice(0, 8);
  }, [network]);

  return (
    <Card icon={Network} title="Top APIs" subtitle="Hot endpoints, their latency, and failure rate.">
      {rows.length === 0 ? (
        <Empty text="No network data yet." />
      ) : (
        <div className="overflow-x-auto -mx-5 px-5">
          <table className="w-full text-[12px]">
            <thead>
              <tr className="text-[10px] font-mono uppercase tracking-widest text-muted text-left">
                <th className="py-1.5 font-medium">Endpoint</th>
                <th className="py-1.5 font-medium text-right">Calls</th>
                <th className="py-1.5 font-medium text-right">p50</th>
                <th className="py-1.5 font-medium text-right">p95</th>
                <th className="py-1.5 font-medium text-right">Fail</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.key} className="border-t border-white/5">
                  <td className="py-1.5 font-mono truncate max-w-[260px]">{r.key}</td>
                  <td className="py-1.5 text-right tabular-nums">{r.calls}</td>
                  <td className="py-1.5 text-right tabular-nums text-muted">{r.p50}ms</td>
                  <td
                    className={
                      "py-1.5 text-right tabular-nums " +
                      (r.p95 > 1000 ? "text-rose-300" : r.p95 > 500 ? "text-amber-300" : "text-emerald-300")
                    }
                  >
                    {r.p95}ms
                  </td>
                  <td
                    className={
                      "py-1.5 text-right tabular-nums " +
                      (r.fail > 0 ? "text-rose-300" : "text-muted")
                    }
                  >
                    {r.fail}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
}

/* ============================== Slowest requests ============================== */

function SlowestRequests({ network }: { network: NetworkRow[] }) {
  const rows = useMemo(
    () => [...network].sort((a, b) => b.duration - a.duration).slice(0, 8),
    [network]
  );
  const max = Math.max(1, ...rows.map((r) => r.duration));
  return (
    <Card icon={Timer} title="Slowest requests" subtitle="Top latency offenders worth caching.">
      {rows.length === 0 ? (
        <Empty text="No slow requests captured yet." />
      ) : (
        <ul className="space-y-2">
          {rows.map((r, i) => (
            <li key={i}>
              <div className="flex items-center justify-between text-[12px]">
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className={
                      "shrink-0 inline-flex justify-center text-[10px] font-mono font-semibold rounded border px-1 py-0.5 " +
                      (r.failed
                        ? "border-rose-500/30 bg-rose-500/10 text-rose-300"
                        : "border-emerald-500/30 bg-emerald-500/10 text-emerald-300")
                    }
                  >
                    {r.method}
                  </span>
                  <span className="font-mono truncate">{shortUrl(r.url)}</span>
                </div>
                <span className="font-mono tabular-nums text-amber-300 shrink-0">
                  {r.duration}ms
                </span>
              </div>
              <div className="mt-1 h-1 rounded bg-white/[0.04] overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-amber-400 to-rose-400"
                  style={{ width: `${(r.duration / max) * 100}%` }}
                />
              </div>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

/* ============================== Top errors ============================== */

function TopErrors({ errors }: { errors: ErrorRow[] }) {
  return (
    <Card
      icon={AlertTriangle}
      title="Top errors"
      subtitle="What's breaking for real users, ranked by impact."
    >
      {errors.length === 0 ? (
        <Empty text="No errors recorded. Good job." />
      ) : (
        <ul className="space-y-2">
          {errors.slice(0, 6).map((e) => (
            <li
              key={e.message}
              className="rounded-md border border-rose-500/15 bg-rose-500/[0.03] p-3"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="text-[13px] font-medium text-rose-200 truncate">{e.message}</div>
                  <div className="mt-1 text-[10.5px] text-muted font-mono">
                    last {ago(new Date(e.lastSeen).getTime())} ·{" "}
                    {e.paths.slice(0, 2).join(", ") || "no path"}
                    {e.paths.length > 2 ? ` +${e.paths.length - 2}` : ""}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-[18px] font-semibold tabular-nums text-rose-300">
                    {e.count}
                  </div>
                  <div className="text-[10px] font-mono uppercase tracking-widest text-muted">
                    occurrences
                  </div>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

/* ============================== Recent deployments ============================== */

function RecentDeployments({ className = "" }: { className?: string }) {
  // No deployment data source yet — informative empty/soon state.
  return (
    <Card
      icon={GitBranch}
      title="Recent deployments"
      subtitle="Correlate spikes with releases."
      className={className}
    >
      <ul className="space-y-3">
        {[
          { sha: "—", branch: "main", env: "production", status: "no source" },
        ].map((d, i) => (
          <li key={i} className="flex items-start gap-3">
            <span className="mt-1 grid place-items-center size-6 rounded-md bg-white/[0.04] border border-white/10">
              <GitBranch className="size-3 text-muted" />
            </span>
            <div className="min-w-0 flex-1">
              <div className="text-[12.5px] font-mono text-foreground/85">
                {d.branch} <span className="text-muted">@ {d.sha}</span>
              </div>
              <div className="text-[10.5px] text-muted">
                {d.env} · {d.status}
              </div>
            </div>
          </li>
        ))}
      </ul>
      <div className="mt-4 rounded-md border border-dashed border-white/10 p-3 text-[11.5px] text-muted">
        Connect GitHub or Vercel to pin deploy markers on every chart and detect regressions
        within minutes.
        <Link
          to="/workspace/api-keys"
          className="block mt-2 text-primary hover:underline text-[12px]"
        >
          Connect a source →
        </Link>
      </div>
    </Card>
  );
}

/* ============================== Live stream ============================== */

function LiveStream({ events, className = "" }: { events: AnyEvent[]; className?: string }) {
  return (
    <Card
      icon={Zap}
      title="Live event stream"
      subtitle="Raw telemetry as it arrives."
      className={className}
      right={
        <span className="inline-flex items-center gap-1.5 text-[10.5px] font-mono uppercase tracking-widest text-muted">
          <span className="size-1.5 rounded-full bg-emerald-400 animate-pulse" /> streaming
        </span>
      }
    >
      <div className="max-h-[360px] overflow-auto -mx-5 px-5">
        {events.length === 0 ? (
          <Empty text="No events yet. Install the snippet to start tracking." />
        ) : (
          <ul className="space-y-px">
            {events.slice(0, 30).map((e) => (
              <li
                key={e.id}
                className="grid grid-cols-[auto_1fr_auto] items-center gap-3 py-1.5 border-b border-white/5 text-[12px]"
              >
                <span className={"inline-flex items-center rounded border px-1.5 py-0.5 text-[10px] font-mono uppercase tracking-wider " + typeBadge(e.type)}>
                  {e.type}
                </span>
                <span className="font-mono text-muted truncate">{e.path || "/"}</span>
                <span className="text-[10.5px] text-muted font-mono">
                  {new Date(e.timestamp).toLocaleTimeString()}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </Card>
  );
}

/* ============================== Primitives ============================== */

function Card({
  title,
  subtitle,
  icon: Icon,
  right,
  children,
  className = "",
}: {
  title: string;
  subtitle?: string;
  icon?: typeof Activity;
  right?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section
      className={
        "rounded-xl border border-white/8 bg-white/[0.018] backdrop-blur-sm overflow-hidden " +
        className
      }
    >
      <header className="flex items-start justify-between gap-3 px-5 pt-4 pb-3 border-b border-white/8">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            {Icon && <Icon className="size-3.5 text-primary" />}
            <h3 className="text-[13.5px] font-semibold tracking-tight">{title}</h3>
          </div>
          {subtitle && <p className="mt-0.5 text-[11.5px] text-muted">{subtitle}</p>}
        </div>
        {right}
      </header>
      <div className="p-5">{children}</div>
    </section>
  );
}

function Empty({ text }: { text: string }) {
  return <div className="text-[12.5px] text-muted py-8 text-center">{text}</div>;
}

function Areaspark({ values, height = 64 }: { values: number[]; height?: number }) {
  const w = 360;
  const h = height;
  const max = Math.max(1, ...values);
  const step = w / Math.max(1, values.length - 1);
  const pts = values.map((v, i) => [i * step, h - (v / max) * (h - 6) - 3] as const);
  const path = pts.map((p, i) => `${i === 0 ? "M" : "L"}${p[0]},${p[1]}`).join(" ");
  const area = `${path} L${w},${h} L0,${h} Z`;
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full" preserveAspectRatio="none">
      <defs>
        <linearGradient id="spark" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="var(--primary)" stopOpacity="0.45" />
          <stop offset="100%" stopColor="var(--primary)" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={area} fill="url(#spark)" />
      <path d={path} fill="none" stroke="var(--primary)" strokeWidth="1.5" />
    </svg>
  );
}

/* ============================== Helpers ============================== */

function typeBadge(t: string) {
  switch (t) {
    case "pageview":
      return "border-primary/30 bg-primary/10 text-primary";
    case "click":
      return "border-fuchsia-500/30 bg-fuchsia-500/10 text-fuchsia-300";
    case "network":
      return "border-sky-400/30 bg-sky-400/10 text-sky-300";
    case "error":
      return "border-rose-500/30 bg-rose-500/10 text-rose-300";
    default:
      return "border-white/15 bg-white/[0.04] text-muted";
  }
}

function pct(now: number, prev: number): number | null {
  if (!prev && !now) return null;
  if (!prev) return 100;
  return ((now - prev) / prev) * 100;
}

function splitWindow(events: AnyEvent[]) {
  if (events.length === 0) {
    return { pvNow: 0, pvPrev: 0, uniqueNow: 0, uniquePrev: 0, sessionsNow: 0 };
  }
  const times = events.map((e) => new Date(e.timestamp).getTime()).sort((a, b) => a - b);
  const min = times[0];
  const max = times[times.length - 1];
  const mid = min + (max - min) / 2;
  let pvNow = 0,
    pvPrev = 0;
  const sNow = new Set<string>();
  const sPrev = new Set<string>();
  for (const e of events) {
    const t = new Date(e.timestamp).getTime();
    const recent = t >= mid;
    if (e.type === "pageview") recent ? pvNow++ : pvPrev++;
    if (e.external_session_id) (recent ? sNow : sPrev).add(e.external_session_id);
  }
  return {
    pvNow,
    pvPrev,
    uniqueNow: sNow.size,
    uniquePrev: sPrev.size,
    sessionsNow: sNow.size,
  };
}

function bucketByMinute(events: AnyEvent[], minutes: number): number[] {
  const now = Date.now();
  const arr = Array(minutes).fill(0);
  for (const e of events) {
    const t = new Date(e.timestamp).getTime();
    const diff = Math.floor((now - t) / 60000);
    if (diff >= 0 && diff < minutes) arr[minutes - 1 - diff]++;
  }
  return arr;
}

function percentile(arr: number[], p: number): number {
  if (!arr.length) return 0;
  const sorted = [...arr].sort((a, b) => a - b);
  const idx = Math.min(sorted.length - 1, Math.floor((p / 100) * sorted.length));
  return Math.round(sorted[idx]);
}

function shortUrl(url: string) {
  try {
    const u = new URL(url);
    return u.pathname + (u.search ? "?" : "");
  } catch {
    return url;
  }
}

function ago(t: number) {
  const s = Math.max(1, Math.round((Date.now() - t) / 1000));
  if (s < 60) return `${s}s ago`;
  if (s < 3600) return `${Math.round(s / 60)}m ago`;
  if (s < 86400) return `${Math.round(s / 3600)}h ago`;
  return `${Math.round(s / 86400)}d ago`;
}
