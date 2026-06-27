import { createFileRoute, Link } from "@tanstack/react-router";
import { PageShell } from "@/components/page-shell";
import { HeroDashboard } from "@/components/landing/hero-dashboard";
import {
  AiSection, DashboardShowcase, Enterprise, Faq, FeatureBento, FinalCta,
  Integrations, JourneySection, Pricing, ProblemSolution, SocialProof, Testimonials,
} from "@/components/landing/sections";
import { ArrowRight } from "lucide-react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Observe.js — Understand every user. Fix every bottleneck." },
      {
        name: "description",
        content:
          "Observe.js combines product analytics, session replay, API monitoring, JavaScript error tracking, network tracing, and AI-powered insights into one developer-first platform.",
      },
      { property: "og:title", content: "Observe.js — Understand every user. Fix every bottleneck." },
      {
        property: "og:description",
        content:
          "One snippet. Every signal. Built for engineering teams who ship to real users.",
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
      <FeatureBento />
      <DashboardShowcase />
      <JourneySection />
      <Integrations />
      <AiSection />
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
    <section className="relative pt-20 pb-24 md:pt-28 md:pb-32 overflow-hidden">
      {/* Background layers */}
      <div className="absolute inset-0 -z-10 grid-lines opacity-40 radial-fade" />
      <div className="absolute inset-x-0 top-0 -z-10 h-[700px] bg-[radial-gradient(ellipse_at_50%_-20%,rgba(0,217,255,0.18),transparent_60%)]" />
      <div className="absolute inset-x-0 top-0 -z-10 h-[700px] bg-[radial-gradient(ellipse_at_80%_10%,rgba(91,140,255,0.12),transparent_55%)]" />

      <div className="max-w-7xl mx-auto px-6">
        <div className="max-w-4xl mx-auto text-center animate-slide-up">
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-border bg-card/60 backdrop-blur text-[12px] text-muted hover:text-foreground transition-colors"
          >
            <span className="size-1.5 rounded-full bg-primary animate-pulse-dot" />
            Observe AI is now generally available
            <ArrowRight className="size-3" />
          </Link>

          <h1 className="mt-8 text-5xl sm:text-6xl md:text-7xl font-bold tracking-[-0.03em] leading-[1.02] text-balance">
            Understand every user.
            <br />
            <span className="bg-gradient-to-r from-primary via-primary to-secondary bg-clip-text text-transparent">
              Fix every bottleneck.
            </span>
          </h1>

          <p className="mt-7 mx-auto max-w-2xl text-[17px] text-muted leading-relaxed text-pretty">
            Observe.js combines product analytics, session replay, API monitoring, JavaScript error
            tracking, network tracing, performance metrics, feature adoption, and AI-powered
            insights — one developer-first platform.
          </p>

          <div className="mt-10 flex flex-col sm:flex-row justify-center items-center gap-3">
            <Link
              to="/auth"
              search={{ mode: "signup" } as never}
              className="inline-flex items-center gap-2 h-11 px-5 rounded-md bg-foreground text-background font-semibold text-[14px] hover:bg-primary hover:text-primary-foreground transition-colors"
            >
              Start free <ArrowRight className="size-4" />
            </Link>
            <Link
              to="/contact"
              className="inline-flex items-center gap-2 h-11 px-5 rounded-md border border-border bg-card/60 backdrop-blur font-medium text-[14px] hover:bg-card transition-colors"
            >
              Book demo
            </Link>
          </div>

          <ul className="mt-7 flex flex-wrap justify-center gap-x-6 gap-y-2 text-[12px] text-muted font-mono">
            <li className="inline-flex items-center gap-1.5"><span className="size-1 rounded-full bg-success" /> No credit card</li>
            <li className="inline-flex items-center gap-1.5"><span className="size-1 rounded-full bg-success" /> 2-minute setup</li>
            <li className="inline-flex items-center gap-1.5"><span className="size-1 rounded-full bg-success" /> Works with any framework</li>
          </ul>
        </div>

        <div className="mt-20 animate-slide-up" style={{ animationDelay: "200ms" }}>
          <HeroDashboard />
        </div>
      </div>
    </section>
  );
}
