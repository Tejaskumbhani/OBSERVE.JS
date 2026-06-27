import { createFileRoute, Link } from "@tanstack/react-router";
import { PageShell, PageHero } from "@/components/page-shell";
import { Faq, FinalCta } from "@/components/landing/sections";

export const Route = createFileRoute("/pricing")({
  head: () => ({
    meta: [
      { title: "Pricing — Observe.js" },
      {
        name: "description",
        content:
          "Simple, event-based pricing. Free for hobby projects, scales with your traffic. Teams and multi-site support included.",
      },
      { property: "og:title", content: "Pricing — Observe.js" },
      {
        property: "og:description",
        content: "From your first 5K events to 100M+. No per-seat fees.",
      },
    ],
  }),
  component: PricingPage,
});

const TIERS = [
  {
    name: "Hobby",
    price: "$0",
    period: "forever",
    desc: "For personal projects and prototypes.",
    features: [
      "10,000 monthly events",
      "1 site",
      "7-day data retention",
      "Heatmaps & error tracking",
      "Community support",
    ],
    cta: "Start free",
    highlight: false,
  },
  {
    name: "Pro",
    price: "$79",
    period: "/month",
    desc: "For growing products that need real visibility.",
    features: [
      "500,000 monthly events",
      "Unlimited sites",
      "30-day data retention",
      "Funnels & custom events",
      "Slack & webhook alerts",
      "Email support",
    ],
    cta: "Start 14-day trial",
    highlight: true,
  },
  {
    name: "Team",
    price: "$249",
    period: "/month",
    desc: "For engineering teams managing multiple properties.",
    features: [
      "5M monthly events",
      "Unlimited teammates & sites",
      "90-day retention",
      "Role-based access control",
      "SSO (SAML / OIDC)",
      "Priority support & SLA",
    ],
    cta: "Talk to sales",
    highlight: false,
  },
];

function PricingPage() {
  return (
    <PageShell>
      <PageHero
        eyebrow="Pricing"
        title="Simple, event-based pricing."
        subtitle="Pay for what you track. No per-seat fees, no surprise overages — we'll email before you hit a limit."
      />

      <section className="py-24 px-6">
        <div className="max-w-7xl mx-auto grid md:grid-cols-3 gap-6">
          {TIERS.map((tier) => (
            <div
              key={tier.name}
              className={`p-8 rounded-2xl flex flex-col border ${
                tier.highlight
                  ? "border-primary bg-primary/5 relative"
                  : "border-border bg-card/40"
              }`}
            >
              {tier.highlight && (
                <div className="absolute -top-3 right-6 bg-primary text-background text-[10px] font-bold px-2 py-0.5 rounded">
                  MOST POPULAR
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
                    <span className="text-primary mt-0.5">✓</span>
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
              <Link
                to={tier.name === "Team" ? "/contact" : "/docs"}
                className={`w-full text-center py-3 rounded-lg font-bold transition-colors ${
                  tier.highlight
                    ? "bg-primary text-background hover:shadow-[0_0_24px_rgba(6,182,212,0.45)]"
                    : "border border-border hover:bg-accent text-foreground"
                }`}
              >
                {tier.cta}
              </Link>
            </div>
          ))}
        </div>
      </section>

      <section className="py-24 px-6 border-t border-border bg-surface">
        <div className="max-w-4xl mx-auto text-center">
          <div className="text-xs font-mono uppercase tracking-[0.2em] text-primary mb-4">
            For Teams
          </div>
          <h2 className="text-3xl font-bold tracking-tight mb-4">
            Multi-site, multi-teammate, by default.
          </h2>
          <p className="text-muted max-w-prose mx-auto">
            Every paid plan includes unlimited sites and unlimited teammates. Invite
            engineering, product, and support — give them scoped roles, audit every action,
            and revoke access in one click.
          </p>
        </div>
      </section>
      <Faq />
      <FinalCta />
    </PageShell>
  );
}
