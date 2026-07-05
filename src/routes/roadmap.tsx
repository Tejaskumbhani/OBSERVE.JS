import { createFileRoute } from "@tanstack/react-router";
import { PageShell, PageHero } from "@/components/page-shell";
import { RoadmapGrid } from "@/components/roadmap-grid";
import { EarlyAccessForm } from "@/components/early-access-form";
import { BetaBadge } from "@/components/beta-badge";

export const Route = createFileRoute("/roadmap")({
  head: () => ({
    meta: [
      { title: "Roadmap — Observe.js" },
      {
        name: "description",
        content:
          "See what's shipped in Observe.js v0.9, what's in progress, and what's planned. Session Replay, Errors, Performance, Heatmaps, and AI Insights are on the way.",
      },
      { property: "og:title", content: "Roadmap — Observe.js" },
      {
        property: "og:description",
        content:
          "Shipped, in progress, and planned. Get notified when the next release goes live.",
      },
      { property: "og:url", content: "https://observejs.lovable.app/roadmap" },
    ],
    links: [{ rel: "canonical", href: "https://observejs.lovable.app/roadmap" }],
  }),
  component: RoadmapPage,
});

function RoadmapPage() {
  return (
    <PageShell>
      <PageHero
        eyebrow={<BetaBadge />}
        title="What we're building next."
        subtitle="Observe.js is in public beta. Analytics, sessions, and the SDK are shipping today. Here's what's coming after."
      />

      <section className="pb-16 md:pb-24 px-6">
        <div className="max-w-7xl mx-auto">
          <RoadmapGrid />
        </div>
      </section>

      <section className="pb-24 px-6">
        <div className="max-w-3xl mx-auto text-center rounded-2xl border border-white/10 bg-white/[0.02] p-10">
          <h2 className="text-2xl font-semibold tracking-tight">
            Get notified when we ship the next release.
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            One short email per major release. No spam, unsubscribe any time.
          </p>
          <div className="mt-6 flex justify-center">
            <EarlyAccessForm feature="roadmap" />
          </div>
        </div>
      </section>
    </PageShell>
  );
}
