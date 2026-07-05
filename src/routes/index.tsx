import { createFileRoute, Link } from "@tanstack/react-router";
import { PageShell } from "@/components/page-shell";
import { HeroDashboard } from "@/components/landing/hero-dashboard";
import {
  DashboardShowcase, Faq, FinalCta, Integrations, Pricing,
  SectionHeader, SocialProof, Testimonials,
} from "@/components/landing/sections";
import { ROADMAP } from "@/components/roadmap-grid";
import {
  Activity, ArrowRight, BarChart3, BookOpen, Compass,
  MousePointerClick, Sparkles, Users, Zap,
} from "lucide-react";
import { BetaBadge } from "@/components/beta-badge";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Observe.js — Product analytics built for developers" },
      {
        name: "description",
        content:
          "Fast, privacy-friendly product analytics for modern web apps. Track events, sessions, and user journeys with a lightweight SDK in minutes.",
      },
      { property: "og:title", content: "Observe.js — Product analytics built for developers" },
      {
        property: "og:description",
        content:
          "Fast, privacy-friendly, and open. One lightweight SDK for events, sessions, and user journeys.",
      },
      { property: "og:url", content: "https://observejs.lovable.app/" },
    ],
    links: [{ rel: "canonical", href: "https://observejs.lovable.app/" }],
  }),
  component: HomePage,
});

function HomePage() {
  return (
    <PageShell>
      <Hero />
      <SocialProof />
      <AvailableToday />
      <DashboardShowcase />
      <ComingNext />
      <Integrations />
      <Pricing />
      <Testimonials />
      <Faq />
      <FinalCta />
    </PageShell>
  );
}

function Hero() {
  return (
    <section className="relative pt-24 pb-24 md:pt-32 md:pb-32 overflow-hidden">
      <div className="max-w-7xl mx-auto px-6">
        <div className="max-w-4xl mx-auto text-center animate-slide-up">
          <div className="inline-flex items-center gap-2">
            <BetaBadge />
          </div>

          <h1 className="mt-6 text-5xl sm:text-6xl md:text-7xl font-semibold tracking-[-0.03em] leading-[1.02] text-white text-balance">
            Product analytics built
            <br />
            <span className="bg-gradient-to-b from-white via-white to-white/40 bg-clip-text text-transparent">
              for developers.
            </span>
          </h1>

          <p className="mt-7 mx-auto max-w-2xl text-[17px] text-muted-foreground leading-relaxed text-pretty">
            Fast, privacy-friendly, and open. Track events, sessions, and user journeys with a
            lightweight SDK in minutes — no cookie banners, no third-party trackers.
          </p>

          <div className="mt-10 flex flex-col sm:flex-row justify-center items-center gap-3">
            <Link
              to="/auth"
              search={{ mode: "signup" } as never}
              className="btn-primary inline-flex items-center gap-2 h-11 px-5 rounded-lg font-medium text-[14px]"
            >
              Start free <ArrowRight className="size-4" />
            </Link>
            <Link
              to="/docs"
              className="btn-secondary inline-flex items-center gap-2 h-11 px-5 rounded-lg text-[14px]"
            >
              <BookOpen className="size-4" /> View documentation
            </Link>
          </div>

          <ul className="mt-7 flex flex-wrap justify-center gap-x-6 gap-y-2 text-[12px] text-muted font-mono">
            <li className="inline-flex items-center gap-1.5"><span className="size-1 rounded-full bg-success" /> 2-minute install</li>
            <li className="inline-flex items-center gap-1.5"><span className="size-1 rounded-full bg-success" /> 2.3 KB SDK</li>
            <li className="inline-flex items-center gap-1.5"><span className="size-1 rounded-full bg-success" /> Privacy-first by default</li>
          </ul>
        </div>

        <div className="mt-20 animate-slide-up" style={{ animationDelay: "200ms" }}>
          <HeroDashboard />
        </div>
      </div>
    </section>
  );
}

const AVAILABLE = [
  { icon: BarChart3, title: "Analytics", desc: "Pageviews, referrers, UTM, countries, devices, and browsers." },
  { icon: Activity, title: "Live Visitors", desc: "Realtime feed of who's on your site right now." },
  { icon: Compass, title: "Sessions", desc: "Timeline of every session with the full event stream." },
  { icon: Zap, title: "Event Tracking", desc: "Fire custom events with typed properties from anywhere." },
  { icon: Users, title: "Visitor Journey", desc: "Identify users, track them across sessions, group by cohort." },
  { icon: Sparkles, title: "Lightweight SDK", desc: "2.3 KB gzipped. One snippet. Zero dependencies." },
];

function AvailableToday() {
  return (
    <section className="py-24 md:py-32 px-6 border-b border-border">
      <div className="max-w-7xl mx-auto">
        <SectionHeader
          eyebrow="Available today"
          title={<>Everything you need to understand your product.</>}
          subtitle="Ship a complete analytics stack today. No feature flags, no beta gates."
        />
        <div className="mt-14 grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {AVAILABLE.map((f) => (
            <div
              key={f.title}
              className="rounded-2xl border border-white/10 bg-white/[0.02] p-6 hover:border-white/20 transition-colors"
            >
              <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-2 py-0.5 text-[10px] font-mono uppercase tracking-widest text-emerald-300">
                Available
              </div>
              <div className="mt-4 flex items-center gap-3">
                <span className="grid place-items-center size-9 rounded-lg bg-primary/10 text-primary">
                  <f.icon className="size-4" />
                </span>
                <h3 className="text-[15px] font-semibold text-foreground">{f.title}</h3>
              </div>
              <p className="mt-3 text-[13.5px] text-muted-foreground leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

const COMING_ICON: Record<string, typeof Zap> = {
  "Session Replay": MousePointerClick,
  "Error Tracking": Zap,
  "Performance": Activity,
  "Heatmaps": Compass,
  "Network Monitoring": Users,
  "AI Insights": Sparkles,
};

function ComingNext() {
  const upcoming = ROADMAP.filter(
    (r) => r.status !== "shipped" && COMING_ICON[r.title],
  );
  return (
    <section className="py-24 md:py-32 px-6 border-b border-border">
      <div className="max-w-7xl mx-auto">
        <SectionHeader
          eyebrow="Coming next"
          title={<>What we're building next.</>}
          subtitle="A public roadmap so you always know what's shipping and what's planned."
        />
        <div className="mt-14 grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {upcoming.map((f) => {
            const Icon = COMING_ICON[f.title] ?? Sparkles;
            return (
              <Link
                key={f.title}
                to="/roadmap"
                className="group rounded-2xl border border-white/10 bg-white/[0.015] p-6 hover:border-primary/40 transition-colors"
              >
                <div className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-2 py-0.5 text-[10px] font-mono uppercase tracking-widest text-primary">
                  Coming soon · {f.version}
                </div>
                <div className="mt-4 flex items-center gap-3">
                  <span className="grid place-items-center size-9 rounded-lg bg-white/[0.04] text-muted-foreground group-hover:text-primary transition-colors">
                    <Icon className="size-4" />
                  </span>
                  <h3 className="text-[15px] font-semibold text-foreground">{f.title}</h3>
                </div>
                <p className="mt-3 text-[13.5px] text-muted-foreground leading-relaxed">
                  {f.description}
                </p>
                <div className="mt-4 inline-flex items-center gap-1 text-[12px] text-primary opacity-0 group-hover:opacity-100 transition-opacity">
                  See on roadmap <ArrowRight className="size-3" />
                </div>
              </Link>
            );
          })}
        </div>
        <div className="mt-10 text-center">
          <Link
            to="/roadmap"
            className="inline-flex items-center gap-1.5 text-[13px] font-medium text-primary hover:underline"
          >
            View full roadmap <ArrowRight className="size-3.5" />
          </Link>
        </div>
      </div>
    </section>
  );
}
