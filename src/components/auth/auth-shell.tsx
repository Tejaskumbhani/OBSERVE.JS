import { Link } from "@tanstack/react-router";
import { useEffect, useState, type ReactNode } from "react";
import { Activity, ArrowUpRight, Shield, Sparkles, Users, Zap } from "lucide-react";

/**
 * Premium two-pane auth shell (Clerk / Vercel inspired).
 * Left: animated product brand panel. Right: the form (children).
 */
export function AuthShell({
  eyebrow,
  title,
  subtitle,
  children,
  footer,
}: {
  eyebrow?: string;
  title: string;
  subtitle: string;
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <div className="relative min-h-screen w-full bg-background text-foreground overflow-hidden">
      {/* Ambient backdrop */}
      <div aria-hidden className="pointer-events-none fixed inset-0 -z-10">
        <div className="absolute inset-0 grid-lines grid-fade opacity-60" />
        <div className="absolute top-[-20%] left-[20%] h-[60vh] w-[60vh] rounded-full bg-primary/[0.10] blur-[140px]" />
        <div className="absolute bottom-[-20%] right-[-10%] h-[55vh] w-[55vh] rounded-full bg-fuchsia-500/[0.06] blur-[140px]" />
      </div>

      <div className="grid lg:grid-cols-[1.05fr_1fr] min-h-screen">
        {/* LEFT — brand + animated product panel */}
        <aside className="relative hidden lg:flex flex-col justify-between p-10 xl:p-14 border-r border-white/5 overflow-hidden">
          <BrandHeader />
          <BrandShowcase />
          <BrandTestimonial />
        </aside>

        {/* RIGHT — form card */}
        <main className="relative flex flex-col">
          {/* Mobile top bar */}
          <div className="lg:hidden flex items-center justify-between px-6 h-16 border-b border-white/5">
            <Link to="/" className="flex items-center gap-2">
              <span className="size-6 rounded-md bg-primary shadow-[0_0_18px_rgba(99,102,241,0.55)]" />
              <span className="font-mono text-sm font-semibold tracking-tight">OBSERVE.JS</span>
            </Link>
            <Link to="/" className="text-xs text-muted hover:text-foreground transition-colors">
              ← Back
            </Link>
          </div>

          <div className="flex-1 flex items-center justify-center px-6 py-12 lg:py-16">
            <div className="w-full max-w-[400px]">
              <div className="mb-8">
                {eyebrow && (
                  <div className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-0.5 text-[10px] uppercase tracking-widest text-muted font-mono">
                    <span className="size-1 rounded-full bg-primary" /> {eyebrow}
                  </div>
                )}
                <h1 className="text-[28px] leading-[1.15] font-semibold tracking-tight text-foreground">
                  {title}
                </h1>
                <p className="mt-2 text-[14px] text-muted leading-relaxed">{subtitle}</p>
              </div>

              {children}

              {footer && <div className="mt-8">{footer}</div>}

              <p className="mt-10 text-center text-[11px] text-muted leading-relaxed">
                Protected by enterprise-grade security · SOC&nbsp;2 · GDPR · ISO&nbsp;27001
              </p>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

/* -------------------------------- Brand bits -------------------------------- */

function BrandHeader() {
  return (
    <div className="relative z-10 flex items-center justify-between">
      <Link to="/" className="flex items-center gap-2.5 group">
        <span className="relative size-7 rounded-lg bg-primary shadow-[0_0_22px_rgba(99,102,241,0.55)]">
          <span className="absolute inset-0 rounded-lg bg-gradient-to-br from-white/40 to-transparent opacity-50" />
        </span>
        <span className="font-mono text-[15px] font-semibold tracking-tight">
          OBSERVE<span className="text-muted">.JS</span>
        </span>
      </Link>
      <Link
        to="/"
        className="inline-flex items-center gap-1 text-[11px] uppercase tracking-widest text-muted hover:text-foreground transition-colors font-mono"
      >
        Back to site <ArrowUpRight className="size-3" />
      </Link>
    </div>
  );
}

function BrandShowcase() {
  // Live-feeling counters
  const [sessions, setSessions] = useState(128471);
  const [errors, setErrors] = useState(42);
  useEffect(() => {
    const id = setInterval(() => {
      setSessions((v) => v + Math.floor(Math.random() * 7) + 1);
      setErrors((v) => (Math.random() > 0.7 ? v + 1 : v));
    }, 1400);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="relative z-10 flex-1 flex items-center py-10">
      <div className="w-full">
        <div className="mb-7">
          <div className="text-[11px] uppercase tracking-[0.18em] text-primary font-mono mb-2">
            Live · production
          </div>
          <h2 className="text-[26px] xl:text-[30px] leading-[1.15] font-semibold tracking-tight">
            See every session.<br />
            <span className="text-muted">Catch every bug.</span>
          </h2>
        </div>

        {/* Mock product card */}
        <div className="relative rounded-2xl border border-white/10 bg-[#0A0A0A]/80 backdrop-blur-xl shadow-elevated overflow-hidden">
          <div className="flex items-center justify-between px-4 py-2.5 border-b border-white/5 bg-white/[0.02]">
            <div className="flex items-center gap-1.5">
              <span className="size-1.5 rounded-full bg-rose-500/60" />
              <span className="size-1.5 rounded-full bg-amber-500/60" />
              <span className="size-1.5 rounded-full bg-emerald-500/60" />
              <span className="ml-3 font-mono text-[10px] uppercase tracking-widest text-muted">
                observe / overview
              </span>
            </div>
            <div className="flex items-center gap-1.5 text-[10px] font-mono text-emerald-400">
              <span className="relative flex size-1.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400/60" />
                <span className="relative inline-flex size-1.5 rounded-full bg-emerald-400" />
              </span>
              live
            </div>
          </div>

          <div className="grid grid-cols-2 divide-x divide-white/5 border-b border-white/5">
            <Stat
              icon={<Users className="size-3.5" />}
              label="Sessions / 24h"
              value={sessions.toLocaleString()}
              delta="+12.4%"
            />
            <Stat
              icon={<Activity className="size-3.5" />}
              label="Errors caught"
              value={errors.toString()}
              delta="-8.1%"
              positive
            />
          </div>

          {/* Sparkline */}
          <div className="px-4 py-3 border-b border-white/5">
            <Sparkline />
          </div>

          {/* Live event ticker */}
          <EventTicker />
        </div>

        {/* Trust row */}
        <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-[11px] text-muted font-mono uppercase tracking-widest">
          <span className="flex items-center gap-1.5"><Shield className="size-3" /> SOC 2</span>
          <span className="flex items-center gap-1.5"><Zap className="size-3" /> 99.99% uptime</span>
          <span className="flex items-center gap-1.5"><Sparkles className="size-3" /> 3,400+ teams</span>
        </div>
      </div>
    </div>
  );
}

function Stat({
  icon,
  label,
  value,
  delta,
  positive,
}: {
  icon: ReactNode;
  label: string;
  value: string;
  delta: string;
  positive?: boolean;
}) {
  return (
    <div className="px-4 py-3.5">
      <div className="flex items-center gap-1.5 text-muted text-[10px] uppercase tracking-widest font-mono">
        {icon}
        {label}
      </div>
      <div className="mt-1.5 flex items-end justify-between">
        <span className="text-[22px] font-semibold tracking-tight tabular-nums text-foreground">
          {value}
        </span>
        <span
          className={`text-[10px] font-mono ${
            positive ? "text-emerald-400" : "text-emerald-400"
          }`}
        >
          {delta}
        </span>
      </div>
    </div>
  );
}

function Sparkline() {
  // Deterministic-looking bar field with a soft animation feel via varying heights
  const [tick, setTick] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setTick((t) => t + 1), 1600);
    return () => clearInterval(id);
  }, []);
  const bars = Array.from({ length: 48 }).map((_, i) => {
    const seed = Math.sin(i * 0.7 + tick * 0.4) * 0.5 + 0.5;
    return 12 + seed * 26;
  });
  return (
    <div className="flex items-end gap-[2px] h-10">
      {bars.map((h, i) => (
        <span
          key={i}
          className="flex-1 rounded-sm bg-gradient-to-t from-primary/30 to-primary/80 transition-all duration-700"
          style={{ height: `${h}px` }}
        />
      ))}
    </div>
  );
}

function EventTicker() {
  const seed = [
    { t: "POST /api/checkout", s: "200", c: "text-emerald-400" },
    { t: "GET /dashboard", s: "200", c: "text-emerald-400" },
    { t: "POST /api/payments", s: "504", c: "text-rose-400" },
    { t: "GET /pricing", s: "200", c: "text-emerald-400" },
    { t: "POST /api/auth/login", s: "200", c: "text-emerald-400" },
    { t: "GET /api/user/me", s: "401", c: "text-amber-400" },
  ];
  const [items, setItems] = useState(seed.slice(0, 4));
  useEffect(() => {
    const id = setInterval(() => {
      setItems((prev) => {
        const next = seed[Math.floor(Math.random() * seed.length)];
        return [next, ...prev].slice(0, 4);
      });
    }, 1800);
    return () => clearInterval(id);
  }, []);
  return (
    <ul className="px-4 py-3 space-y-1.5">
      {items.map((e, i) => (
        <li
          key={`${e.t}-${i}-${items.length}`}
          className="flex items-center justify-between text-[11px] font-mono animate-in fade-in slide-in-from-top-1 duration-500"
        >
          <span className="text-foreground/80 truncate">{e.t}</span>
          <span className={e.c}>{e.s}</span>
        </li>
      ))}
    </ul>
  );
}

function BrandTestimonial() {
  return (
    <figure className="relative z-10 rounded-xl border border-white/10 bg-white/[0.02] backdrop-blur-md p-5">
      <blockquote className="text-[14px] leading-relaxed text-foreground/90">
        "We replaced four observability vendors with Observe. The session replays alone
        paid for the entire contract in the first month."
      </blockquote>
      <figcaption className="mt-4 flex items-center gap-3">
        <span className="size-8 rounded-full bg-gradient-to-br from-primary via-fuchsia-500 to-amber-400" />
        <div className="leading-tight">
          <div className="text-[13px] font-medium text-foreground">Alex Morgan</div>
          <div className="text-[11px] text-muted">Staff Engineer · Northwind</div>
        </div>
      </figcaption>
    </figure>
  );
}
