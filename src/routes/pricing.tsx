import { createFileRoute, Link } from "@tanstack/react-router";
import { PageShell, PageHero } from "@/components/page-shell";
import { Faq, FinalCta } from "@/components/landing/sections";
import { ArrowRight, Check } from "lucide-react";

export const Route = createFileRoute("/pricing")({
  head: () => ({
    meta: [
      { title: "Pricing — Observe.js" },
      {
        name: "description",
        content:
          "Simple event-based pricing. Start free with 10K events per month. Upgrade to Pro for unlimited teammates, projects, and priority support.",
      },
      { property: "og:title", content: "Pricing — Observe.js" },
      {
        property: "og:description",
        content: "Two plans. Start free. Upgrade when you outgrow it.",
      },
      { property: "og:url", content: "https://observejs.lovable.app/pricing" },
    ],
    links: [{ rel: "canonical", href: "https://observejs.lovable.app/pricing" }],
  }),
  component: PricingPage,
});

const TIERS = [
  {
    name: "Free",
    price: "$0",
    period: "forever",
    desc: "For hobby projects and prototypes.",
    features: [
      "10,000 events / month",
      "1 project",
      "Analytics + Sessions",
      "Auto-tracking SDK",
      "Community support",
    ],
    cta: "Start free",
    highlight: false,
  },
  {
    name: "Pro",
    price: "$19",
    period: "/month",
    desc: "For teams shipping to real users.",
    features: [
      "100,000 events / month included",
      "$5 per additional 100K events",
      "Unlimited projects and teammates",
      "Custom events, identify(), groups",
      "API access",
      "Priority email support",
    ],
    cta: "Start free",
    highlight: true,
  },
];

function PricingPage() {
  return (
    <PageShell>
      <PageHero
        eyebrow="Pricing"
        title="Two plans. No per-seat tax."
        subtitle="Start free with 10K events per month. Upgrade when you outgrow it."
      />

      <section className="py-16 md:py-20 px-6">
        <div className="max-w-3xl mx-auto grid md:grid-cols-2 gap-6">
          {TIERS.map((tier) => (
            <div
              key={tier.name}
              className={`relative p-8 rounded-2xl flex flex-col border ${
                tier.highlight
                  ? "border-primary bg-primary/5"
                  : "border-border bg-card/40"
              }`}
            >
              {tier.highlight && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-primary text-primary-foreground text-[10px] font-mono uppercase tracking-widest px-2.5 py-0.5 rounded-full">
                  Recommended
                </div>
              )}
              <div className="text-sm font-mono text-primary mb-4">{tier.name.toUpperCase()}</div>
              <div className="flex items-baseline gap-2 mb-2">
                <span className="text-4xl font-bold">{tier.price}</span>
                <span className="text-muted text-sm">{tier.period}</span>
              </div>
              <p className="text-sm text-muted mb-8">{tier.desc}</p>
              <ul className="space-y-3 mb-8 flex-grow">
                {tier.features.map((f) => (
                  <li key={f} className="flex gap-3 text-sm">
                    <Check className="size-4 text-primary mt-0.5 shrink-0" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
              <Link
                to="/auth"
                search={{ mode: "signup" } as never}
                className={`w-full inline-flex justify-center items-center gap-1.5 py-3 rounded-lg font-semibold transition-colors ${
                  tier.highlight
                    ? "bg-primary text-primary-foreground hover:opacity-90"
                    : "border border-border hover:bg-accent text-foreground"
                }`}
              >
                {tier.cta} <ArrowRight className="size-3.5" />
              </Link>
            </div>
          ))}
        </div>

        <div className="mt-12 max-w-2xl mx-auto text-center rounded-xl border border-white/10 bg-white/[0.02] p-6">
          <p className="text-sm text-muted-foreground">
            All future premium features — Session Replay, Error Tracking, Performance, Heatmaps,
            and AI Insights — will be included in the Pro plan when they ship.{" "}
            <Link to="/roadmap" className="text-primary hover:underline">
              See the roadmap →
            </Link>
          </p>
        </div>
      </section>

      <Faq />
      <FinalCta />
    </PageShell>
  );
}
