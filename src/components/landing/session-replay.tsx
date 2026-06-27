import { useEffect, useState } from "react";
import { Play, Pause, MousePointer2, AlertTriangle, Eye, Lock, Search, Bell, ShoppingCart, CreditCard, ChevronRight, TrendingUp } from "lucide-react";

/**
 * Animated session-replay mockup.
 * A faux browser frame with a moving cursor, click pulses, a scrubbing
 * playhead, and an event ribbon. No external assets, no real video.
 */
export function SessionReplayDemo() {
  const [t, setT] = useState(0); // 0..100 playhead
  const [playing, setPlaying] = useState(true);

  useEffect(() => {
    if (!playing) return;
    const id = setInterval(() => {
      setT((v) => (v >= 100 ? 0 : v + 0.6));
    }, 80);
    return () => clearInterval(id);
  }, [playing]);

  // Scripted cursor path across the mockup (in % of canvas).
  const path: Array<{ at: number; x: number; y: number; click?: boolean; label?: string }> = [
    { at: 0, x: 8, y: 18 },
    { at: 12, x: 24, y: 32, click: true, label: "click · /home" },
    { at: 26, x: 44, y: 46 },
    { at: 38, x: 62, y: 54, click: true, label: "click · cta" },
    { at: 52, x: 70, y: 70 },
    { at: 66, x: 78, y: 64, click: true, label: "form · email" },
    { at: 82, x: 84, y: 78, click: true, label: "submit · checkout" },
    { at: 100, x: 84, y: 78 },
  ];

  // Interpolate cursor position based on t.
  const cur = (() => {
    for (let i = 0; i < path.length - 1; i++) {
      const a = path[i];
      const b = path[i + 1];
      if (t >= a.at && t <= b.at) {
        const k = (t - a.at) / (b.at - a.at || 1);
        return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k };
      }
    }
    return path[path.length - 1];
  })();

  // Click pulse if we're near a click waypoint.
  const nearClick = path.find((p) => p.click && Math.abs(p.at - t) < 1.5);

  // Event log entries surfaced over time.
  const events = path
    .filter((p) => p.label && p.at <= t)
    .slice(-4)
    .reverse();

  return (
    <div className="relative rounded-2xl border border-white/10 bg-[#0A0A0A] overflow-hidden shadow-elevated">
      {/* Window chrome */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-white/5 bg-white/[0.02]">
        <div className="flex items-center gap-2">
          <div className="size-2 rounded-full bg-rose-500/50" />
          <div className="size-2 rounded-full bg-amber-500/50" />
          <div className="size-2 rounded-full bg-emerald-500/50" />
          <span className="ml-4 font-mono text-[11px] text-muted uppercase tracking-widest">
            session_8472 · user_49213 · chrome · macOS
          </span>
        </div>
        <div className="flex items-center gap-2 text-[10px] font-mono text-muted">
          <Lock className="size-3" />
          <span>PII masked</span>
        </div>
      </div>

      <div className="grid lg:grid-cols-[1fr_280px]">
        {/* Replay canvas */}
        <div className="relative">
          <div className="relative aspect-[16/10] overflow-hidden">
            {/* Faux app being replayed */}
            <div className="absolute inset-0 flex bg-gradient-to-b from-[#0F0F12] to-[#070708]">
              {/* Sidebar */}
              <div className="hidden sm:flex w-[120px] shrink-0 flex-col gap-1 border-r border-white/5 bg-white/[0.015] p-3">
                <div className="flex items-center gap-1.5 mb-3">
                  <div className="size-4 rounded-md bg-primary/80" />
                  <div className="h-2 w-12 rounded bg-white/15" />
                </div>
                {["Overview","Orders","Customers","Products","Reports","Settings"].map((l,i)=>(
                  <div key={l} className={`flex items-center gap-1.5 rounded-md px-1.5 py-1 ${i===1?"bg-primary/15":""}`}>
                    <div className={`size-1.5 rounded-full ${i===1?"bg-primary":"bg-white/20"}`} />
                    <span className={`text-[8px] font-medium ${i===1?"text-foreground":"text-muted"}`}>{l}</span>
                  </div>
                ))}
              </div>
              {/* Main */}
              <div className="flex-1 min-w-0 p-4 space-y-3">
                {/* Topbar */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-[8px] font-mono text-muted">
                    <span>Dashboard</span><ChevronRight className="size-2" /><span className="text-foreground/80">Orders</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="flex items-center gap-1 rounded-md border border-white/10 bg-white/[0.03] px-1.5 py-0.5">
                      <Search className="size-2 text-muted" />
                      <div className="h-1.5 w-12 rounded bg-white/10" />
                    </div>
                    <Bell className="size-2.5 text-muted" />
                    <div className="size-3.5 rounded-full bg-gradient-to-br from-primary to-fuchsia-500" />
                  </div>
                </div>
                {/* Heading */}
                <div className="flex items-end justify-between">
                  <div>
                    <div className="text-[11px] font-semibold text-foreground">Recent orders</div>
                    <div className="text-[8px] text-muted">Last 24 hours · 1,284 events</div>
                  </div>
                  <div className="flex items-center gap-1 text-[8px] text-emerald-400"><TrendingUp className="size-2.5" />+12.4%</div>
                </div>
                {/* KPI cards */}
                <div className="grid grid-cols-3 gap-2">
                  {[
                    {l:"Revenue",v:"$48.2k",d:"+8.1%"},
                    {l:"Conv. rate",v:"3.42%",d:"+0.6%"},
                    {l:"Sessions",v:"12,841",d:"+212"},
                  ].map((k)=>(
                    <div key={k.l} className="rounded-md border border-white/5 bg-white/[0.025] p-2">
                      <div className="text-[7px] uppercase tracking-wider text-muted">{k.l}</div>
                      <div className="mt-0.5 text-[10px] font-semibold text-foreground">{k.v}</div>
                      <div className="mt-1 flex items-end gap-px h-3">
                        {[3,5,4,6,5,7,6,8,7,9,8,10].map((h,i)=>(
                          <span key={i} className="w-px sm:w-0.5 rounded-sm bg-primary/60" style={{height:`${h*9}%`}} />
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
                {/* Filter + CTA */}
                <div className="grid grid-cols-[1fr_auto] gap-2">
                  <div className="h-6 rounded-md border border-white/5 bg-white/[0.02] flex items-center px-2 gap-1.5">
                    <span className="text-[8px] font-mono text-muted">status:</span>
                    <span className="text-[8px] font-mono text-foreground/80">paid · pending · failed</span>
                  </div>
                  <button className="h-6 px-3 rounded-md bg-primary text-primary-foreground text-[8px] font-medium flex items-center gap-1 shadow-[0_0_24px_rgba(99,102,241,0.45)]">
                    <CreditCard className="size-2.5" /> Checkout (3)
                  </button>
                </div>
                {/* Table */}
                <div className="rounded-md border border-white/5 bg-white/[0.02] overflow-hidden">
                  <div className="grid grid-cols-[1fr_60px_50px_40px] gap-2 px-2 py-1 border-b border-white/5 text-[7px] uppercase tracking-wider text-muted">
                    <span>Customer</span><span>Amount</span><span>Status</span><span></span>
                  </div>
                  {[
                    {n:"a.morgan@acme.io",a:"$129.00",s:"paid",c:"text-emerald-400"},
                    {n:"l.chen@northwind.dev",a:"$84.50",s:"pending",c:"text-amber-400"},
                    {n:"j.singh@helio.co",a:"$2,410.00",s:"failed",c:"text-rose-400"},
                  ].map((r)=>(
                    <div key={r.n} className="grid grid-cols-[1fr_60px_50px_40px] gap-2 px-2 py-1 items-center border-b border-white/5 last:border-0">
                      <span className="text-[8px] font-mono text-foreground/85 truncate">{r.n}</span>
                      <span className="text-[8px] font-mono text-foreground/85">{r.a}</span>
                      <span className={`text-[7px] font-medium uppercase ${r.c}`}>{r.s}</span>
                      <ShoppingCart className="size-2.5 text-muted justify-self-end" />
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Click pulse */}
            {nearClick && (
              <span
                key={nearClick.at}
                className="absolute size-12 -translate-x-1/2 -translate-y-1/2 rounded-full border border-primary/60 animate-ping"
                style={{ left: `${cur.x}%`, top: `${cur.y}%` }}
              />
            )}

            {/* Cursor */}
            <div
              className="absolute -translate-x-1 -translate-y-1 transition-[left,top] duration-[80ms] ease-linear"
              style={{ left: `${cur.x}%`, top: `${cur.y}%` }}
            >
              <MousePointer2 className="size-4 text-white drop-shadow-[0_0_6px_rgba(99,102,241,0.8)]" fill="currentColor" />
            </div>

            {/* Error toast at the end */}
            {t > 88 && (
              <div className="absolute right-4 bottom-4 max-w-[260px] glass-strong rounded-lg px-3 py-2.5 flex gap-2 text-[12px]">
                <AlertTriangle className="size-4 text-destructive shrink-0 mt-px" />
                <div>
                  <div className="font-medium text-foreground">POST /api/payments — 504</div>
                  <div className="text-muted">upstream timeout · 2,841ms</div>
                </div>
              </div>
            )}
          </div>

          {/* Scrubber */}
          <div className="border-t border-white/5 px-4 py-3 flex items-center gap-3 bg-black/40">
            <button
              onClick={() => setPlaying((p) => !p)}
              className="grid place-items-center size-7 rounded-full bg-white text-black hover:bg-zinc-200 transition-colors"
              aria-label={playing ? "Pause" : "Play"}
            >
              {playing ? <Pause className="size-3" /> : <Play className="size-3 translate-x-px" />}
            </button>
            <div className="font-mono text-[10px] text-muted w-10">
              {Math.floor((t / 100) * 173)
                .toString()
                .padStart(2, "0")}
              :{Math.floor(((t * 1.73) % 60))
                .toString()
                .padStart(2, "0")}
            </div>
            <div className="relative flex-1 h-1 rounded-full bg-white/10 overflow-hidden">
              <div
                className="absolute inset-y-0 left-0 bg-primary"
                style={{ width: `${t}%` }}
              />
              {path
                .filter((p) => p.click)
                .map((p) => (
                  <span
                    key={p.at}
                    className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 size-1.5 rounded-full bg-white/50"
                    style={{ left: `${p.at}%` }}
                  />
                ))}
              <span
                className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 size-3 rounded-full bg-white border border-primary shadow-[0_0_10px_rgba(99,102,241,0.6)]"
                style={{ left: `${t}%` }}
              />
            </div>
            <div className="font-mono text-[10px] text-muted">02:53</div>
          </div>
        </div>

        {/* Event ribbon */}
        <aside className="border-t lg:border-t-0 lg:border-l border-white/5 bg-black/30 p-4 min-h-[140px]">
          <div className="flex items-center gap-2 mb-3">
            <Eye className="size-3.5 text-primary" />
            <span className="text-[10px] uppercase tracking-widest text-muted font-medium">
              Event timeline
            </span>
          </div>
          <ul className="space-y-2">
            {events.length === 0 ? (
              <li className="text-[11px] font-mono text-muted">// waiting for events…</li>
            ) : (
              events.map((e, i) => (
                <li
                  key={`${e.at}-${i}`}
                  className="flex items-start gap-2 text-[11px] font-mono"
                >
                  <span className="text-muted shrink-0">
                    {Math.floor((e.at / 100) * 173)
                      .toString()
                      .padStart(2, "0")}
                    s
                  </span>
                  <span
                    className={`size-1.5 rounded-full mt-1.5 shrink-0 ${
                      e.label?.startsWith("submit") && t > 88 ? "bg-destructive" : "bg-primary"
                    }`}
                  />
                  <span className="text-foreground/85">{e.label}</span>
                </li>
              ))
            )}
            {t > 88 && (
              <li className="flex items-start gap-2 text-[11px] font-mono">
                <span className="text-muted shrink-0">02:41</span>
                <span className="size-1.5 rounded-full mt-1.5 shrink-0 bg-destructive" />
                <span className="text-destructive">error · payment timeout</span>
              </li>
            )}
          </ul>
        </aside>
      </div>
    </div>
  );
}
