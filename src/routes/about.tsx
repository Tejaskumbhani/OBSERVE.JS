import { createFileRoute } from "@tanstack/react-router";
import { PageShell, PageHero } from "@/components/page-shell";
import { SocialProof, FinalCta } from "@/components/landing/sections";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About — Observe.js" },
      {
        name: "description",
        content:
          "We're building the observability layer engineering teams actually want — fast, private, and honest about its limits.",
      },
      { property: "og:title", content: "About — Observe.js" },
      {
        property: "og:description",
        content: "Why we're building Observe.js, and who it's for.",
      },
    ],
  }),
  component: AboutPage,
});

function AboutPage() {
  return (
    <PageShell>
      <PageHero
        eyebrow="About"
        title="Built by engineers who got tired of guessing."
        subtitle="We were product and infra engineers at teams shipping consumer apps to millions. Existing analytics told us nothing useful when a checkout broke."
      />

      <section className="py-24 px-6">
        <div className="max-w-3xl mx-auto space-y-12 text-muted leading-relaxed">
          <div>
            <h2 className="text-2xl font-bold text-foreground mb-4">Why we built this</h2>
            <p>
              Product analytics tools show you funnels but not why users dropped off. Error
              monitors show you stack traces but not what the user was trying to do. Session
              replay tools are slow, expensive, and creep out your security team.
            </p>
            <p className="mt-4">
              Observe.js is one snippet that captures every signal — clicks, errors, network
              requests, performance, and custom events — and stitches them into a single
              session timeline. So when something breaks, you don't have to guess.
            </p>
          </div>

          <div>
            <h2 className="text-2xl font-bold text-foreground mb-4">Principles</h2>
            <ul className="space-y-4">
              <li className="flex gap-3">
                <span className="text-primary font-mono mt-1">01</span>
                <span><strong className="text-foreground">Fast by default.</strong> The SDK is 2 KB and never blocks render. If it slows your site, we failed.</span>
              </li>
              <li className="flex gap-3">
                <span className="text-primary font-mono mt-1">02</span>
                <span><strong className="text-foreground">Private by default.</strong> Input values are masked. We don't sell or share customer data. Ever.</span>
              </li>
              <li className="flex gap-3">
                <span className="text-primary font-mono mt-1">03</span>
                <span><strong className="text-foreground">Honest pricing.</strong> Event-based, no per-seat fees. We tell you before you hit a limit.</span>
              </li>
              <li className="flex gap-3">
                <span className="text-primary font-mono mt-1">04</span>
                <span><strong className="text-foreground">Open where we can.</strong> The SDK is open source. Self-hosting is a first-class option.</span>
              </li>
            </ul>
          </div>
        </div>
      </section>

      <SocialProof />
      <FinalCta />
    </PageShell>
  );
}
