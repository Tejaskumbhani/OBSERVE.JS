import { Link } from "@tanstack/react-router";
import {
  Activity, AlertTriangle, ArrowRight, BarChart3, Brain, Check, ChevronDown,
  Code2, Eye, Filter, Gauge, GitBranch, Globe, Layers, Lock, MousePointer2,
  Network, Rocket, Server, Shield, Sparkles, Timer, TrendingDown, TrendingUp,
  Users, X, Zap
} from "lucide-react";
import { useState } from "react";
import { LiveCounter, Sparkline } from "./primitives";

/* ------------------------- Social proof / logos ------------------------ */
const LOGOS = ["Vercel", "Linear", "Stripe", "Supabase", "Raycast", "Clerk", "Loom", "Notion", "Framer", "Cal.com", "Resend", "PostHog"];

export function SocialProof() {
  return (
    <section className="relative border-y border-border bg-surface">
      <div className="max-w-7xl mx-auto px-6 py-20">
        <p className="text-center text-[11px] uppercase tracking-[0.22em] text-muted font-medium">
          Trusted by growing engineering teams
        </p>
        <div className="mt-10 relative overflow-hidden [mask-image:linear-gradient(90deg,transparent,black_15%,black_85%,transparent)]">
          <div className="flex gap-16 w-max animate-marquee">
            {[...LOGOS, ...LOGOS].map((l, i) => (
              <span key={i} className="text-2xl font-semibold tracking-tight text-foreground/40 hover:text-foreground/80 transition-colors">
                {l}
              </span>
            ))}
          </div>
        </div>

        <div className="mt-20 grid grid-cols-2 md:grid-cols-4 gap-px bg-border border border-border rounded-2xl overflow-hidden">
          {[
            { n: 10, suffix: "M+", label: "Events daily" },
            { n: 150, suffix: "K+", label: "Sessions tracked" },
            { n: 99.99, suffix: "%", label: "Platform uptime", decimals: 2 },
            { n: 100, suffix: "+", label: "Countries" },
          ].map((m) => (
            <div key={m.label} className="bg-background p-8 text-center">
              <div className="text-4xl font-bold tracking-tight">
                <LiveCounter value={m.n} suffix={m.suffix} decimals={m.decimals ?? 0} />
              </div>
              <div className="mt-2 text-xs uppercase tracking-widest text-muted">{m.label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ------------------------- Problem vs solution ------------------------- */
export function ProblemSolution() {
  return (
    <section className="py-32 px-6 border-b border-border">
      <div className="max-w-7xl mx-auto">
        <SectionHeader
          eyebrow="Problems we solve"
          title={<>Your dashboard says conversion dropped.<br /><span className="text-muted">Nothing tells you why.</span></>}
        />
        <div className="mt-16 grid lg:grid-cols-2 gap-6">
          <Column tone="bad" title="Without Observe.js" items={[
            "Can't find where users actually drop off",
            "Checkout failures discovered by support tickets",
            "Slow APIs hidden behind aggregate p50 metrics",
            "JavaScript errors invisible until users complain",
            "Feature adoption guessed from release notes",
            "Conversion debugging takes days, not minutes",
          ]} />
          <Column tone="good" title="With Observe.js" items={[
            "Visual user journeys with friction scoring",
            "Real-time monitoring with anomaly detection",
            "AI root cause analysis on every regression",
            "Pixel-perfect session replay, privacy-first",
            "Full network tracing with request payloads",
            "Feature analytics tied to revenue impact",
            "Performance budgets enforced on every release",
          ]} />
        </div>
      </div>
    </section>
  );
}

function Column({ tone, title, items }: { tone: "good" | "bad"; title: string; items: string[] }) {
  const Icon = tone === "good" ? Check : X;
  const color = tone === "good" ? "text-success" : "text-destructive";
  const bg = tone === "good" ? "bg-success/10" : "bg-destructive/10";
  return (
    <div className="rounded-2xl border border-border bg-card/40 p-8">
      <div className="flex items-center gap-3 mb-6">
        <span className={`grid place-items-center size-8 rounded-lg ${bg} ${color}`}>
          <Icon className="size-4" />
        </span>
        <h3 className="text-lg font-semibold">{title}</h3>
      </div>
      <ul className="space-y-3">
        {items.map((t) => (
          <li key={t} className="flex gap-3 text-sm text-muted leading-relaxed">
            <Icon className={`size-4 mt-0.5 shrink-0 ${color}`} />
            <span className={tone === "good" ? "text-foreground/90" : ""}>{t}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ------------------------- Bento features ------------------------------ */
export function FeatureBento() {
  return (
    <section className="py-32 px-6 border-b border-border">
      <div className="max-w-7xl mx-auto">
        <SectionHeader
          eyebrow="Platform"
          title={<>One snippet. Every signal that matters.</>}
          subtitle="Built as a single platform so product, engineering, and SRE finally see the same truth."
        />
        <div className="mt-16 grid grid-cols-12 auto-rows-[180px] gap-3">
          <BentoCard className="col-span-12 md:col-span-7 row-span-2" icon={<BarChart3 />} title="Realtime analytics" desc="Sub-second event ingestion. Cohort everything by user, release, geo, or device.">
            <div className="mt-5 relative flex items-end gap-1.5 h-32">
              {[40, 55, 48, 62, 58, 72, 68, 78, 82, 76, 88, 84, 92, 98, 94].map((h, i) => (
                <div key={i} className="flex-1 rounded-sm bg-gradient-to-t from-primary/15 to-primary/80" style={{ height: `${h}%` }} />
              ))}
            </div>
          </BentoCard>

          <BentoCard className="col-span-12 md:col-span-5 row-span-2" icon={<Brain />} title="AI insights" desc="Observe AI flags anomalies, infers root causes, and proposes fixes in plain English." accent>
            <div className="mt-5 space-y-2 text-[12px]">
              {[
                ["Checkout drop −23%", "payment API timeout"],
                ["Mobile latency +180ms", "image lazy-load missing"],
                ["JS errors +14%", "stale build cached at CDN"],
              ].map(([h, b]) => (
                <div key={h} className="rounded-md border border-border bg-background/60 p-2.5">
                  <div className="font-medium">{h}</div>
                  <div className="text-muted">{b}</div>
                </div>
              ))}
            </div>
          </BentoCard>

          <BentoCard className="col-span-6 md:col-span-4" icon={<Eye />} title="Session replay" desc="Pixel-perfect, privacy-masked replays under 30 KB per session." />
          <BentoCard className="col-span-6 md:col-span-4" icon={<MousePointer2 />} title="Heatmaps" desc="Click, scroll, and rage-tap heatmaps on every route.">
            <div className="mt-3 grid grid-cols-12 gap-0.5">
              {Array.from({ length: 36 }).map((_, i) => (
                <div key={i} className="aspect-square rounded-[2px]" style={{ background: `rgba(99,102,241,${(Math.sin(i) * 0.5 + 0.5).toFixed(2)})` }} />
              ))}
            </div>
          </BentoCard>
          <BentoCard className="col-span-12 md:col-span-4" icon={<Filter />} title="Funnels" desc="Multi-step funnels with drop-off attribution by cohort and release.">
            <div className="mt-3 space-y-1">
              {[100, 78, 54, 31].map((w, i) => (
                <div key={i} className="flex items-center gap-2">
                  <div className="flex-1 h-4 rounded bg-card overflow-hidden">
                    <div className="h-full rounded bg-gradient-to-r from-primary to-secondary" style={{ width: `${w}%` }} />
                  </div>
                  <span className="font-mono text-[10px] text-muted w-9 text-right">{w}%</span>
                </div>
              ))}
            </div>
          </BentoCard>

          <BentoCard className="col-span-6 md:col-span-3" icon={<Network />} title="Network monitoring" desc="Every fetch, GraphQL op, and websocket frame." />
          <BentoCard className="col-span-6 md:col-span-3" icon={<Gauge />} title="API performance" desc="p50/p95/p99 by endpoint and release." />
          <BentoCard className="col-span-6 md:col-span-3" icon={<AlertTriangle />} title="JS errors" desc="Sourcemap-resolved stack traces with breadcrumbs." />
          <BentoCard className="col-span-6 md:col-span-3" icon={<Timer />} title="Performance" desc="LCP, INP, CLS — per route, per device." />

          <BentoCard className="col-span-6 md:col-span-4" icon={<Layers />} title="Feature adoption" desc="Tie feature flags to retention and revenue." />
          <BentoCard className="col-span-6 md:col-span-4" icon={<Users />} title="User timeline" desc="Every action a user took, on one ribbon." />
          <BentoCard className="col-span-12 md:col-span-4" icon={<GitBranch />} title="Release monitoring" desc="Detect regressions before they reach 1% of users." />
        </div>
      </div>
    </section>
  );
}

function BentoCard({ icon, title, desc, children, className = "", accent }: {
  icon: React.ReactNode; title: string; desc: string; children?: React.ReactNode; className?: string; accent?: boolean;
}) {
  return (
    <div className={`group relative overflow-hidden rounded-2xl border border-border bg-card p-6 transition-colors hover:border-white/15 ${className} ${accent ? "bg-[linear-gradient(135deg,rgba(99,102,241,0.10),rgba(139,92,246,0.06))]" : ""}`}>
      {accent && (
        <div className="pointer-events-none absolute inset-0 opacity-50 [background:radial-gradient(circle_at_top_right,rgba(99,102,241,0.2),transparent_60%)]" />
      )}
      <div className="relative">
        <span className="inline-grid place-items-center size-9 rounded-lg bg-white/5 text-primary mb-4 [&>svg]:size-4">
          {icon}
        </span>
        <h3 className="text-[15px] font-semibold tracking-tight">{title}</h3>
        <p className="mt-1 text-[13px] text-muted leading-relaxed max-w-xs">{desc}</p>
        {children}
      </div>
    </div>
  );
}

/* ------------------------- Dashboard showcase tabs --------------------- */
const TABS = ["Analytics", "Funnels", "Sessions", "Heatmaps", "Performance", "Errors", "Network"] as const;
type Tab = typeof TABS[number];

export function DashboardShowcase() {
  const [tab, setTab] = useState<Tab>("Analytics");
  return (
    <section className="py-32 px-6 border-b border-border">
      <div className="max-w-7xl mx-auto">
        <SectionHeader eyebrow="Dashboards" title={<>Every surface, instrumented.</>} subtitle="One workspace for product, engineering, and SRE — no more cross-tool detective work." />
        <div className="mt-12 sticky top-16 z-10 -mx-2 px-2 py-3 backdrop-blur-md bg-background/70 border-y border-border">
          <div className="flex gap-1 overflow-x-auto">
            {TABS.map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`px-3.5 py-1.5 text-[13px] rounded-md whitespace-nowrap font-medium transition-colors ${
                  tab === t ? "bg-white/10 text-foreground" : "text-muted hover:text-foreground"
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>
        <div className="mt-8 rounded-2xl border border-border bg-card overflow-hidden">
          <ShowcaseFrame tab={tab} />
        </div>
      </div>
    </section>
  );
}

function ShowcaseFrame({ tab }: { tab: Tab }) {
  return (
    <div className="p-6 md:p-10 min-h-[460px] grid-lines">
      <div className="text-[11px] uppercase tracking-widest text-muted">{tab}</div>
      <h3 className="mt-1 text-2xl font-semibold tracking-tight">
        {{
          Analytics: "Realtime traffic and revenue",
          Funnels: "Conversion by step and cohort",
          Sessions: "Replay any user, any moment",
          Heatmaps: "Where attention actually goes",
          Performance: "Core Web Vitals per route",
          Errors: "Stack traces with full context",
          Network: "Every request, every payload",
        }[tab]}
      </h3>
      <div className="mt-6 grid md:grid-cols-3 gap-4">
        {[1, 2, 3].map((i) => (
          <div key={i} className="rounded-xl border border-border bg-background/60 p-4">
            <div className="text-[10px] uppercase tracking-widest text-muted">Metric {i}</div>
            <div className="mt-2 text-2xl font-semibold">{i === 1 ? "42.1K" : i === 2 ? "+18%" : "148ms"}</div>
            <div className="mt-3">
              <Sparkline data={[8, 12, 10, 14, 18, 16, 22, 20, 26, 24, 30, 28, 34, 32, 38 + i]} width={200} height={48} />
            </div>
          </div>
        ))}
      </div>
      <div className="mt-6 rounded-xl border border-border bg-background/60 p-4">
        <div className="text-[11px] font-mono text-muted">$ observe events --tail --tab={tab.toLowerCase()}</div>
        <pre className="mt-3 font-mono text-[12px] leading-relaxed text-muted whitespace-pre-wrap">
{`✓ stream connected · 12 producers · partition 4
[12:04:18] ${tab.toLowerCase()}.update  release=v4.2.1  delta=+12.4%
[12:04:19] ${tab.toLowerCase()}.update  release=v4.2.1  delta=+9.1%
[12:04:21] ${tab.toLowerCase()}.alert   threshold=p95>200ms  fired=false`}
        </pre>
      </div>
    </div>
  );
}

/* ------------------------- User journey + AI panel --------------------- */
const JOURNEY = [
  { label: "Landing", ok: true, time: "0s" },
  { label: "Register", ok: true, time: "12s" },
  { label: "Search", ok: true, time: "41s" },
  { label: "Product", ok: true, time: "1m 06s" },
  { label: "Add to cart", ok: true, time: "1m 58s" },
  { label: "Checkout", ok: true, time: "2m 24s" },
  { label: "Payment failed", ok: false, time: "2m 41s" },
  { label: "User leaves", ok: false, time: "2m 53s" },
];

export function JourneySection() {
  return (
    <section className="py-32 px-6 border-b border-border">
      <div className="max-w-7xl mx-auto">
        <SectionHeader eyebrow="User journeys" title={<>Stitch every interaction into one timeline.</>} subtitle="Click any step to replay the session and see exactly where it broke." />
        <div className="mt-14 grid lg:grid-cols-5 gap-8 items-start">
          <div className="lg:col-span-3 rounded-2xl border border-border bg-card p-6 md:p-8">
            <div className="text-[11px] font-mono text-muted">session_8472 · user_id 49213 · chrome · macOS</div>
            <ol className="mt-6 relative border-l border-border ml-2 space-y-4">
              {JOURNEY.map((s, i) => (
                <li key={i} className="pl-6 relative">
                  <span className={`absolute -left-[7px] top-1.5 size-3.5 rounded-full border-2 border-background ${s.ok ? "bg-success" : "bg-destructive"}`} />
                  <div className="flex items-center justify-between">
                    <span className={`text-[14px] font-medium ${s.ok ? "" : "text-destructive"}`}>{s.label}</span>
                    <span className="text-[11px] font-mono text-muted">{s.time}</span>
                  </div>
                  {!s.ok && i === 6 && (
                    <div className="mt-2 rounded-md border border-destructive/30 bg-destructive/5 p-3 text-[12px]">
                      <span className="font-mono text-destructive">POST /api/payments → 504</span>
                      <span className="text-muted"> · upstream timeout after 2,841ms</span>
                    </div>
                  )}
                </li>
              ))}
            </ol>
          </div>

          <aside className="lg:col-span-2 rounded-2xl border border-border bg-[linear-gradient(135deg,rgba(99,102,241,0.06),rgba(139,92,246,0.04))] p-6 md:p-8 relative overflow-hidden">
            <div className="absolute inset-0 pointer-events-none [background:radial-gradient(circle_at_top_right,rgba(99,102,241,0.18),transparent_60%)]" />
            <div className="relative">
              <div className="flex items-center gap-2 text-[11px] uppercase tracking-widest text-primary font-medium">
                <Sparkles className="size-3.5" /> Observe AI · root cause
              </div>
              <h3 className="mt-3 text-xl font-semibold tracking-tight">Checkout conversion dropped 23%</h3>
              <dl className="mt-5 space-y-3 text-[13px]">
                <Row k="Primary cause" v="Payment API gateway timeout" />
                <Row k="Average latency" v="2,841 ms" mono />
                <Row k="Affected sessions" v="4.1% (last 1h)" mono />
                <Row k="First seen" v="v4.2.1 · 14 min ago" mono />
              </dl>
              <div className="mt-6 rounded-md border border-primary/30 bg-primary/5 p-3 text-[12.5px]">
                <div className="font-medium mb-1">Recommended fix</div>
                <p className="text-muted leading-relaxed">Add idempotent retry on 5xx for /api/payments and raise the gateway timeout to 5s. Roll back v4.2.1 if regression persists.</p>
              </div>
              <button className="mt-5 inline-flex items-center gap-1.5 text-[13px] font-medium text-primary">
                Open in workspace <ArrowRight className="size-3.5" />
              </button>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}

function Row({ k, v, mono }: { k: string; v: string; mono?: boolean }) {
  return (
    <div className="flex justify-between gap-4 border-b border-border pb-2">
      <dt className="text-muted">{k}</dt>
      <dd className={`text-right ${mono ? "font-mono" : ""}`}>{v}</dd>
    </div>
  );
}

/* ------------------------- Integrations grid --------------------------- */
const INTEGRATIONS = [
  "React", "Next.js", "Vue", "Angular", "Laravel", "Node.js",
  "Express", "Fastify", "Nuxt", "Remix", "Astro", "Svelte",
  "React Native", "Electron", "Shopify", "WordPress", "Webflow", "Vanilla JS",
];

export function Integrations() {
  return (
    <section className="py-32 px-6 border-b border-border">
      <div className="max-w-7xl mx-auto grid lg:grid-cols-5 gap-12 items-center">
        <div className="lg:col-span-2">
          <SectionHeader
            eyebrow="Integrations"
            title={<>One SDK.<br />Works everywhere.</>}
            subtitle="A 2 KB snippet that drops into any modern stack with no build step. Source maps, framework adapters, and CSP-friendly install paths included."
            align="left"
          />
          <div className="mt-8 flex flex-wrap gap-3 text-[13px]">
            <Link to="/docs" className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md border border-border hover:bg-card transition-colors">
              <Code2 className="size-3.5" /> View install docs
            </Link>
            <Link to="/integrations" className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md border border-border hover:bg-card transition-colors">
              <Globe className="size-3.5" /> All frameworks
            </Link>
          </div>
        </div>
        <div className="lg:col-span-3 grid grid-cols-3 sm:grid-cols-6 gap-px bg-border border border-border rounded-2xl overflow-hidden">
          {INTEGRATIONS.map((n) => (
            <div key={n} className="aspect-square bg-card hover:bg-accent transition-colors grid place-items-center">
              <span className="text-[11px] font-mono text-muted text-center px-1">{n}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ------------------------- AI Section ----------------------------------- */
export function AiSection() {
  return (
    <section className="py-32 px-6 border-b border-border relative overflow-hidden">
      <div className="absolute inset-0 -z-10 opacity-60 radial-fade">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,rgba(139,92,246,0.18),transparent_60%)]" />
      </div>
      <div className="max-w-5xl mx-auto text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-primary/30 bg-primary/5 text-primary text-[11px] font-mono mb-6">
          <Sparkles className="size-3" /> NEW · OBSERVE AI
        </div>
        <h2 className="text-5xl md:text-6xl font-bold tracking-tight text-balance">
          Meet Observe AI.
        </h2>
        <p className="mt-5 text-lg text-muted max-w-2xl mx-auto">
          An autonomous SRE inside your dashboard — watching every release, every cohort, every endpoint.
        </p>
      </div>

      <div className="mt-14 max-w-5xl mx-auto rounded-2xl border border-border bg-card overflow-hidden shadow-[0_30px_80px_-30px_rgba(99,102,241,0.30)]">
        <div className="border-b border-border px-5 py-3 flex items-center gap-2">
          <span className="grid place-items-center size-6 rounded-md bg-gradient-to-br from-primary to-secondary">
            <Sparkles className="size-3.5 text-primary-foreground" />
          </span>
          <span className="text-[13px] font-medium">Observe AI</span>
          <span className="ml-auto text-[11px] font-mono text-muted">scanning · 12,481 sessions</span>
        </div>
        <div className="p-6 md:p-8 space-y-4">
          {[
            { icon: <TrendingDown className="text-destructive" />, h: "Users abandon checkout after the shipping selection step", b: "Drop-off of 31% in the last 24h — concentrated in iOS Safari, US-East." },
            { icon: <Activity className="text-warning" />, h: "Mobile users experience 180ms slower API responses", b: "P95 latency regression isolated to /api/feed on mobile after v4.2.1." },
            { icon: <TrendingDown className="text-warning" />, h: "Feature \"Export PDF\" usage dropped 37%", b: "Button moved below the fold on the new dashboard layout." },
            { icon: <AlertTriangle className="text-destructive" />, h: "JavaScript errors increased after deployment", b: "TypeError in cart.ts:42 affecting 1.2% of authenticated sessions." },
          ].map((it) => (
            <div key={it.h} className="rounded-xl border border-border bg-background/60 p-4 flex gap-4">
              <span className="grid place-items-center size-9 rounded-lg bg-white/5 shrink-0 [&>svg]:size-4">{it.icon}</span>
              <div>
                <div className="font-medium text-[14px]">{it.h}</div>
                <div className="mt-1 text-[13px] text-muted leading-relaxed">{it.b}</div>
                <button className="mt-2 text-[12px] text-primary font-medium inline-flex items-center gap-1">View recommendation <ArrowRight className="size-3" /></button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ------------------------- Enterprise ----------------------------------- */
const ENTERPRISE = [
  { i: <Shield />, t: "SOC 2 Type II", d: "Audited annually" },
  { i: <Lock />, t: "GDPR & HIPAA", d: "DPA on request" },
  { i: <Users />, t: "SSO & SAML", d: "Okta, Azure AD, Google" },
  { i: <Layers />, t: "RBAC", d: "Granular per-workspace" },
  { i: <Server />, t: "Audit logs", d: "Immutable, exportable" },
  { i: <Code2 />, t: "Full API access", d: "REST + GraphQL" },
  { i: <Rocket />, t: "Unlimited projects", d: "No per-seat tax" },
  { i: <Network />, t: "Webhooks", d: "Real-time event push" },
  { i: <Users />, t: "Multi-team workspaces", d: "Isolated billing" },
  { i: <Globe />, t: "Custom domains", d: "White-label tracker" },
];
export function Enterprise() {
  return (
    <section className="py-32 px-6 border-b border-border">
      <div className="max-w-7xl mx-auto">
        <SectionHeader eyebrow="Enterprise" title={<>Built for the security team you haven't met yet.</>} subtitle="Everything regulated industries require — without the procurement marathon." />
        <div className="mt-14 grid grid-cols-2 md:grid-cols-5 gap-px bg-border border border-border rounded-2xl overflow-hidden">
          {ENTERPRISE.map((e) => (
            <div key={e.t} className="bg-card p-5 hover:bg-accent transition-colors">
              <span className="inline-grid place-items-center size-9 rounded-lg bg-white/5 text-primary mb-3 [&>svg]:size-4">{e.i}</span>
              <div className="text-[13px] font-semibold">{e.t}</div>
              <div className="text-[12px] text-muted mt-0.5">{e.d}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ------------------------- Pricing -------------------------------------- */
export function Pricing() {
  const tiers = [
    {
      name: "Free", price: "$0", desc: "For hobby projects and prototypes.",
      features: [
        "10,000 events / month",
        "1 project",
        "Analytics + Sessions",
        "Auto-tracking SDK",
        "Community support",
      ],
      cta: "Start free",
    },
    {
      name: "Pro", price: "$19", suffix: "/mo", desc: "For teams shipping to real users.",
      features: [
        "100K events / month",
        "$5 per additional 100K",
        "Unlimited projects and teammates",
        "Custom events, identify, groups",
        "API access",
        "Priority email support",
      ],
      cta: "Start free", featured: true,
    },
  ];
  return (
    <section className="py-32 px-6 border-b border-border">
      <div className="max-w-7xl mx-auto">
        <SectionHeader
          eyebrow="Pricing"
          title={<>Two plans. No per-seat tax.</>}
          subtitle="Start free. Upgrade when you outgrow it. All future premium features (Replay, Errors, Performance, AI Insights) will be included in Pro when they ship."
        />
        <div className="mt-14 grid md:grid-cols-2 gap-5 items-stretch max-w-3xl mx-auto">
          {tiers.map((t) => (
            <div
              key={t.name}
              className={`relative rounded-2xl border bg-card p-8 flex flex-col ${
                t.featured
                  ? "border-primary/40 shadow-glow bg-[linear-gradient(180deg,rgba(139,92,246,0.06),transparent)]"
                  : "border-border"
              }`}
            >
              {t.featured && (
                <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 px-2.5 py-0.5 text-[10px] font-mono uppercase tracking-widest rounded-full bg-primary text-primary-foreground">
                  Recommended
                </span>
              )}
              <div className="text-[12px] uppercase tracking-widest text-muted">{t.name}</div>
              <div className="mt-4 flex items-baseline gap-1">
                <span className="text-4xl font-bold tracking-tight">{t.price}</span>
                {t.suffix && <span className="text-muted text-sm">{t.suffix}</span>}
              </div>
              <p className="mt-2 text-sm text-muted">{t.desc}</p>
              <ul className="mt-6 space-y-2.5 text-[13px] flex-1">
                {t.features.map((f) => (
                  <li key={f} className="flex items-start gap-2.5">
                    <Check className="size-4 text-primary shrink-0 mt-0.5" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
              <Link
                to="/auth"
                search={{ mode: "signup" } as never}
                className={`mt-8 inline-flex justify-center items-center gap-1.5 px-4 py-2.5 rounded-md text-[13px] font-semibold transition-colors ${
                  t.featured
                    ? "bg-primary text-primary-foreground hover:opacity-90"
                    : "border border-border hover:bg-accent"
                }`}
              >
                {t.cta} <ArrowRight className="size-3.5" />
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ------------------------- Testimonials --------------------------------- */
const QUOTES = [
  {
    q: "Reduced debugging time by 70%. The AI root-cause panel is the only dashboard our on-call team actually trusts.",
    n: "Priya Ramanathan", r: "Staff Engineer", c: "Linear",
  },
  {
    q: "We replaced three tools with Observe.js — product analytics, replay, and error tracking. Bill went down, signal went up.",
    n: "Marcus Lehrer", r: "VP Engineering", c: "Tempo",
  },
  {
    q: "Caught a payment regression 9 minutes after deploy. Would've cost us a six-figure day.",
    n: "Sasha Okonkwo", r: "SRE Lead", c: "Northwind",
  },
];

export function Testimonials() {
  return (
    <section className="py-32 px-6 border-b border-border">
      <div className="max-w-7xl mx-auto">
        <SectionHeader eyebrow="Customers" title={<>Engineering teams ship faster with Observe.js.</>} />
        <div className="mt-14 grid md:grid-cols-3 gap-5">
          {QUOTES.map((t) => (
            <figure key={t.n} className="rounded-2xl border border-border bg-card p-7 flex flex-col">
              <blockquote className="text-[15px] leading-relaxed text-foreground/90 flex-1">"{t.q}"</blockquote>
              <figcaption className="mt-6 flex items-center gap-3">
                <div className="size-9 rounded-full bg-gradient-to-br from-primary/50 to-secondary/50 grid place-items-center text-[12px] font-semibold">
                  {t.n.split(" ").map((s) => s[0]).join("")}
                </div>
                <div className="text-[12px]">
                  <div className="font-medium">{t.n}</div>
                  <div className="text-muted">{t.r} · {t.c}</div>
                </div>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ------------------------- FAQ ------------------------------------------ */
const FAQ = [
  ["Is Observe.js privacy-friendly by default?", "Yes — input fields, images, and any node marked with data-observe-mask are redacted before leaving the browser. GDPR and CCPA-safe DPAs are signed in 24 hours."],
  ["How big is the SDK?", "2.3 KB gzipped. Loaded asynchronously after the document is interactive, so it never blocks paint or input."],
  ["Will it slow down my site?", "No measurable impact on LCP or INP in our published Real User Monitoring tests across the top 10K sites."],
  ["Which frameworks do you support?", "React, Next.js, Remix, Vue, Nuxt, Svelte, Angular, Astro, React Native, Electron, plus a vanilla JS install path that works anywhere."],
  ["How does pricing work?", "Event-based. You only pay for the events you ingest. We alert you at 75% of plan before any overage."],
  ["Do you offer self-hosting?", "Yes — Enterprise plans include a Kubernetes Helm chart with full air-gapped support."],
] as const;

export function Faq() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section className="py-32 px-6 border-b border-border">
      <div className="max-w-3xl mx-auto">
        <SectionHeader eyebrow="FAQ" title={<>Questions, answered.</>} />
        <div className="mt-12 divide-y divide-border border-y border-border">
          {FAQ.map(([q, a], i) => {
            const isOpen = open === i;
            return (
              <div key={q}>
                <button
                  onClick={() => setOpen(isOpen ? null : i)}
                  className="w-full flex items-center justify-between gap-4 py-5 text-left"
                >
                  <span className="font-medium">{q}</span>
                  <ChevronDown className={`size-4 text-muted transition-transform ${isOpen ? "rotate-180" : ""}`} />
                </button>
                <div className={`grid transition-all duration-300 ${isOpen ? "grid-rows-[1fr] opacity-100 pb-5" : "grid-rows-[0fr] opacity-0"}`}>
                  <div className="overflow-hidden text-[14px] text-muted leading-relaxed">{a}</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ------------------------- Final CTA ------------------------------------ */
export function FinalCta() {
  return (
    <section className="relative py-32 px-6 overflow-hidden">
      <div className="absolute inset-0 -z-10 dot-grid opacity-50" />
      <div className="absolute inset-0 -z-10 radial-fade">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(99,102,241,0.15),transparent_60%)]" />
      </div>
      <div className="max-w-3xl mx-auto text-center">
        <h2 className="text-5xl md:text-6xl font-bold tracking-tight text-balance">
          Start seeing what your users<br />actually experience.
        </h2>
        <div className="mt-10 flex flex-col sm:flex-row justify-center items-center gap-3">
          <Link to="/auth" search={{ mode: "signup" } as never} className="inline-flex items-center gap-2 h-12 px-6 rounded-md bg-foreground text-background font-semibold hover:bg-primary hover:text-primary-foreground transition-colors">
            Start free <ArrowRight className="size-4" />
          </Link>
          <Link to="/contact" className="inline-flex items-center gap-2 h-12 px-6 rounded-md border border-border hover:bg-card font-medium transition-colors">
            Book a demo
          </Link>
        </div>
        <p className="mt-5 text-xs font-mono text-muted">Install in under two minutes · no credit card required</p>
      </div>
    </section>
  );
}

/* ------------------------- Shared header -------------------------------- */
export function SectionHeader({
  eyebrow, title, subtitle, align = "center",
}: { eyebrow?: string; title: React.ReactNode; subtitle?: string; align?: "center" | "left" }) {
  return (
    <div className={align === "center" ? "text-center max-w-3xl mx-auto" : "max-w-2xl"}>
      {eyebrow && (
        <div className="text-[11px] uppercase tracking-[0.22em] text-primary font-medium mb-4">{eyebrow}</div>
      )}
      <h2 className="text-4xl md:text-5xl font-bold tracking-tight text-balance leading-[1.05]">{title}</h2>
      {subtitle && (
        <p className={`mt-5 text-[15px] md:text-base text-muted leading-relaxed text-pretty ${align === "center" ? "mx-auto" : ""} max-w-2xl`}>{subtitle}</p>
      )}
    </div>
  );
}
