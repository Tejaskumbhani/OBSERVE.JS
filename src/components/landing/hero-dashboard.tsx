import { useEffect, useState } from "react";
import { Activity, AlertTriangle, ArrowUpRight, Eye, MousePointer2, Users, Zap } from "lucide-react";
import { LiveCounter, Sparkline } from "./primitives";

const latencyData = [42, 38, 51, 47, 60, 55, 49, 58, 71, 64, 58, 62, 55, 60, 68];
const visitorsData = [1200, 1280, 1350, 1310, 1450, 1500, 1580, 1610, 1700, 1820, 1900, 1950, 2010, 2080, 2150];

export function HeroDashboard() {
  const [visitors, setVisitors] = useState(2148);
  const [events, setEvents] = useState(184293);
  const [feedTick, setFeedTick] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setVisitors((v) => v + Math.floor(Math.random() * 5));
      setEvents((e) => e + Math.floor(Math.random() * 80) + 20);
      setFeedTick((t) => t + 1);
    }, 1600);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="relative">
      {/* Glow */}
      <div className="absolute -inset-x-12 -top-20 -bottom-20 -z-10 opacity-50 radial-fade">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(0,217,255,0.18),transparent_60%)]" />
      </div>

      <div className="rounded-2xl border border-border bg-card overflow-hidden shadow-[0_30px_80px_-20px_rgba(0,0,0,0.6)]">
        {/* Window chrome */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-border bg-[#0a1020]">
          <div className="flex items-center gap-1.5">
            <span className="size-2.5 rounded-full bg-white/10" />
            <span className="size-2.5 rounded-full bg-white/10" />
            <span className="size-2.5 rounded-full bg-white/10" />
          </div>
          <div className="text-[11px] font-mono text-muted">app.observe.js / dashboard</div>
          <div className="flex items-center gap-1.5 text-[11px] font-mono text-muted">
            <span className="size-1.5 rounded-full bg-success animate-pulse-dot" />
            live
          </div>
        </div>

        <div className="grid grid-cols-12 gap-px bg-border">
          {/* Sidebar */}
          <aside className="col-span-2 bg-card p-4 hidden md:block">
            <div className="text-[10px] font-mono text-muted uppercase tracking-widest mb-3">Workspaces</div>
            <div className="space-y-1 text-[12px]">
              {["Overview", "Sessions", "Funnels", "Errors", "Network", "Heatmaps", "Releases"].map((s, i) => (
                <div
                  key={s}
                  className={`px-2 py-1.5 rounded-md flex items-center justify-between ${
                    i === 0 ? "bg-white/5 text-foreground" : "text-muted"
                  }`}
                >
                  <span>{s}</span>
                  {i === 3 && (
                    <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-destructive/15 text-destructive">12</span>
                  )}
                </div>
              ))}
            </div>
          </aside>

          {/* Main */}
          <section className="col-span-12 md:col-span-10 bg-background p-5 space-y-4">
            {/* KPI row */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <Kpi icon={<Users className="size-3.5" />} label="Live visitors" value={<LiveCounter value={visitors} />} trend="+12.4%" tone="primary" />
              <Kpi icon={<Eye className="size-3.5" />} label="Active sessions" value="1,284" trend="+8.1%" />
              <Kpi icon={<Activity className="size-3.5" />} label="Conversion" value="4.82%" trend="+0.6pt" tone="success" />
              <Kpi icon={<Zap className="size-3.5" />} label="API p95" value="148ms" trend="−12ms" tone="success" />
            </div>

            {/* Charts row */}
            <div className="grid grid-cols-12 gap-3">
              <Panel className="col-span-12 md:col-span-7" title="Events processed" right={<span className="font-mono text-[11px] text-muted"><LiveCounter value={events} /> today</span>}>
                <AreaChart data={visitorsData} />
              </Panel>
              <Panel className="col-span-12 md:col-span-5" title="API latency (p95)" right={<span className="font-mono text-[11px] text-success">healthy</span>}>
                <div className="flex items-end gap-2 h-[120px]">
                  {latencyData.map((v, i) => (
                    <div
                      key={i}
                      className="flex-1 rounded-sm bg-gradient-to-t from-primary/20 to-primary"
                      style={{ height: `${(v / 80) * 100}%` }}
                    />
                  ))}
                </div>
              </Panel>
            </div>

            {/* Bottom row */}
            <div className="grid grid-cols-12 gap-3">
              <Panel className="col-span-12 md:col-span-5" title="JavaScript errors" right={<span className="font-mono text-[11px] text-destructive">12 new</span>}>
                <ul className="text-[12px] space-y-2">
                  {[
                    ["TypeError", "checkout.tsx:42", "x18"],
                    ["NetworkError", "/api/payments", "x7"],
                    ["RangeError", "cart.ts:108", "x3"],
                  ].map(([t, src, c]) => (
                    <li key={src} className="flex items-center justify-between border border-border/60 rounded-md px-2.5 py-1.5">
                      <div className="flex items-center gap-2 min-w-0">
                        <AlertTriangle className="size-3.5 text-destructive shrink-0" />
                        <span className="truncate"><span className="text-destructive font-mono">{t}</span> <span className="text-muted">·</span> <span className="font-mono text-muted">{src}</span></span>
                      </div>
                      <span className="font-mono text-[10px] text-muted shrink-0">{c}</span>
                    </li>
                  ))}
                </ul>
              </Panel>

              <Panel className="col-span-12 md:col-span-4" title="Realtime stream" right={<span className="size-1.5 rounded-full bg-success animate-pulse-dot inline-block" />}>
                <ul className="font-mono text-[11px] leading-relaxed text-muted space-y-1">
                  {feedItems(feedTick).slice(0, 6).map((f, i) => (
                    <li key={`${feedTick}-${i}`} className="flex gap-2 animate-fade-in">
                      <span className="text-primary shrink-0">{f.t}</span>
                      <span className="truncate"><span className="text-foreground">{f.type}</span> {f.body}</span>
                    </li>
                  ))}
                </ul>
              </Panel>

              <Panel className="col-span-12 md:col-span-3" title="Heatmap">
                <div className="grid grid-cols-8 gap-0.5">
                  {Array.from({ length: 64 }).map((_, i) => {
                    const heat = Math.sin(i * 1.3) * 0.5 + Math.random() * 0.5;
                    const a = Math.max(0.05, heat);
                    return <div key={i} className="aspect-square rounded-[2px]" style={{ background: `rgba(0,217,255,${a.toFixed(2)})` }} />;
                  })}
                </div>
                <div className="mt-2 flex items-center gap-2 text-[10px] text-muted">
                  <MousePointer2 className="size-3" /> 4,812 clicks tracked
                </div>
              </Panel>
            </div>
          </section>
        </div>
      </div>

      {/* Floating cards */}
      <div className="hidden lg:block absolute -left-6 top-1/3 glass rounded-xl p-3.5 w-64 shadow-2xl animate-float">
        <div className="flex items-center gap-2 mb-1.5">
          <span className="size-2 rounded-full bg-destructive" />
          <span className="text-[10px] font-mono uppercase tracking-widest font-semibold">Anomaly detected</span>
        </div>
        <p className="text-[12px] text-muted leading-snug">Checkout API p95 spiked to 2.8s — affecting 4.1% of sessions.</p>
        <div className="mt-2 text-[11px] text-primary font-medium inline-flex items-center gap-1">Investigate <ArrowUpRight className="size-3" /></div>
      </div>
      <div className="hidden lg:block absolute -right-4 bottom-10 glass rounded-xl p-3.5 w-60 shadow-2xl animate-float" style={{ animationDelay: "1.2s" }}>
        <div className="flex items-center gap-2 mb-1.5">
          <span className="size-2 rounded-full bg-success" />
          <span className="text-[10px] font-mono uppercase tracking-widest font-semibold">Funnel insight</span>
        </div>
        <p className="text-[12px] text-muted leading-snug">Cart → Checkout improved 18% after retry middleware deploy.</p>
      </div>
    </div>
  );
}

function Kpi({ icon, label, value, trend, tone = "default" }: {
  icon: React.ReactNode; label: string; value: React.ReactNode; trend: string; tone?: "default" | "primary" | "success";
}) {
  const trendColor = tone === "success" ? "text-success" : tone === "primary" ? "text-primary" : "text-muted";
  return (
    <div className="rounded-lg border border-border bg-card/60 p-3">
      <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-widest text-muted">
        {icon} {label}
      </div>
      <div className="mt-1.5 text-lg font-semibold tracking-tight">{value}</div>
      <div className={`text-[11px] font-mono ${trendColor}`}>{trend}</div>
    </div>
  );
}

function Panel({ title, right, children, className = "" }: {
  title: string; right?: React.ReactNode; children: React.ReactNode; className?: string;
}) {
  return (
    <div className={`rounded-lg border border-border bg-card/60 p-3 ${className}`}>
      <div className="flex items-center justify-between mb-2.5">
        <div className="text-[11px] uppercase tracking-widest text-muted font-medium">{title}</div>
        {right}
      </div>
      {children}
    </div>
  );
}

function AreaChart({ data }: { data: number[] }) {
  const w = 600, h = 120;
  const max = Math.max(...data), min = Math.min(...data), range = max - min || 1;
  const step = w / (data.length - 1);
  const pts = data.map((d, i) => `${i * step},${h - ((d - min) / range) * (h - 10) - 5}`);
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-[120px]">
      <defs>
        <linearGradient id="area" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="#00D9FF" stopOpacity="0.4" />
          <stop offset="100%" stopColor="#00D9FF" stopOpacity="0" />
        </linearGradient>
      </defs>
      {[0.25, 0.5, 0.75].map((p) => (
        <line key={p} x1="0" x2={w} y1={h * p} y2={h * p} stroke="rgba(255,255,255,0.05)" />
      ))}
      <polygon points={`0,${h} ${pts.join(" ")} ${w},${h}`} fill="url(#area)" />
      <polyline points={pts.join(" ")} fill="none" stroke="#00D9FF" strokeWidth="1.5" />
      <circle cx={(data.length - 1) * step} cy={h - ((data[data.length - 1] - min) / range) * (h - 10) - 5} r="3" fill="#00D9FF" />
    </svg>
  );
}

function feedItems(tick: number) {
  const base = [
    { type: "click", body: "/checkout · cta button" },
    { type: "pageview", body: "/products/42" },
    { type: "error", body: "TypeError in cart.ts" },
    { type: "fetch", body: "POST /api/orders → 200" },
    { type: "fetch", body: "GET /api/user → 304" },
    { type: "identify", body: "user_8421 · pro plan" },
    { type: "click", body: "/pricing · plan toggle" },
    { type: "pageview", body: "/dashboard" },
  ];
  const out: { t: string; type: string; body: string }[] = [];
  for (let i = 0; i < 6; i++) {
    const item = base[(tick + i) % base.length];
    const sec = (Date.now() / 1000 - i) % 60;
    out.push({ t: `${String(Math.floor(sec)).padStart(2, "0")}s`, ...item });
  }
  return out;
}
