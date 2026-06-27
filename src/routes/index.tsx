import { createFileRoute, Link } from "@tanstack/react-router";
import { PageShell } from "@/components/page-shell";
import { HeroDashboard } from "@/components/landing/hero-dashboard";
import {
  AiSection, DashboardShowcase, Enterprise, Faq, FeatureBento, FinalCta,
  Integrations, JourneySection, Pricing, ProblemSolution, SectionHeader, SocialProof, Testimonials,
} from "@/components/landing/sections";
import { SessionReplayDemo } from "@/components/landing/session-replay";
import { ArrowRight, PlayCircle } from "lucide-react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Observe.js — Find the bug before your users tell you about it." },
      {
        name: "description",
        content:
          "Front-end observability that replays every broken session, traces every slow API, and explains the root cause in plain English. Ship fixes in minutes, not days.",
      },
      { property: "og:title", content: "Observe.js — Front-end observability for shipping teams." },
      {
        property: "og:description",
        content:
          "Replay every session. Trace every API. Auto-explain every regression. One snippet, every signal.",
      },
    ],
  }),
  component: HomePage,
});

function HomePage() {
  return (
    <PageShell>
      <Hero />
      <SocialProof />
      <ProblemSolution />
      <DashboardShowcase />
      <FeatureBento />
      <JourneySection />
      <SessionReplaySection />
      <AiSection />
      <Integrations />
      <Enterprise />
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
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-white/10 bg-white/[0.02] backdrop-blur-sm text-[11px] font-medium uppercase tracking-[0.18em] text-muted-foreground hover:text-foreground transition-colors"
          >
            <span className="size-1.5 rounded-full bg-primary animate-pulse" />
            Observe 2.0 · session replay + AI root-cause
            <ArrowRight className="size-3" />
          </Link>

          <h1 className="mt-8 text-5xl sm:text-6xl md:text-7xl font-semibold tracking-[-0.03em] leading-[1.02] text-white text-balance">
            Find the bug before
            <br />
            <span className="bg-gradient-to-b from-white via-white to-white/40 bg-clip-text text-transparent">
              your users tell you about it.
            </span>
          </h1>

          <p className="mt-7 mx-auto max-w-2xl text-[17px] text-muted-foreground leading-relaxed text-pretty">
            Observe.js replays every broken session, traces every slow API, and explains the root
            cause in plain English — so your team ships fixes in minutes, not days.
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
              to="/contact"
              className="btn-secondary inline-flex items-center gap-2 h-11 px-5 rounded-lg text-[14px]"
            >
              <PlayCircle className="size-4" /> Watch 90-sec demo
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

function SessionReplaySection() {
  return (
    <section className="py-32 px-6 border-b border-border">
      <div className="max-w-6xl mx-auto">
        <SectionHeader
          eyebrow="Session replay"
          title={<>Watch what your users actually did.</>}
          subtitle="Pixel-perfect playback of every session — clicks, scrolls, network calls, and errors in one timeline. Inputs and PII are masked before they ever leave the browser."
        />
        <div className="mt-14">
          <SessionReplayDemo />
        </div>
      </div>
    </section>
  );
}
