import { createFileRoute, Link } from "@tanstack/react-router";
import { CheckCircle2, Zap } from "lucide-react";
import { PageHeader, Panel } from "@/components/workspace/shell";

export const Route = createFileRoute("/_authenticated/workspace/billing")({
  component: BillingPage,
});

const PLANS = [
  {
    id: "free",
    name: "Free",
    price: "$0",
    period: "forever",
    events: "10k events / mo",
    perks: ["1 project", "7-day retention", "Community support"],
    current: true,
  },
  {
    id: "team",
    name: "Team",
    price: "$49",
    period: "per month",
    events: "1M events / mo",
    perks: ["Unlimited projects", "30-day retention", "Session replay", "Priority support"],
  },
  {
    id: "scale",
    name: "Scale",
    price: "Contact",
    period: "us",
    events: "Custom volume",
    perks: ["SSO + SAML", "90-day retention", "Dedicated CSM", "99.99% SLA"],
  },
];

function BillingPage() {
  return (
    <div>
      <PageHeader
        title="Billing"
        description="Manage your plan, payment method, and invoices."
      />

      <Panel title="Current plan" description="You're on the Free plan.">
        <div className="flex flex-col sm:flex-row sm:items-end gap-4 justify-between">
          <div>
            <div className="text-[28px] font-semibold tracking-tight">
              Free <span className="text-[14px] text-muted font-normal">/ forever</span>
            </div>
            <p className="text-[12.5px] text-muted">Up to 10,000 events per month.</p>
          </div>
          <div className="flex items-center gap-2">
            <Link
              to="/pricing"
              className="inline-flex items-center gap-1.5 rounded-md bg-primary text-primary-foreground px-3 py-1.5 text-[13px] font-medium hover:brightness-110"
            >
              <Zap className="size-3.5" /> Upgrade plan
            </Link>
          </div>
        </div>
      </Panel>

      <div className="mt-5 grid md:grid-cols-3 gap-3">
        {PLANS.map((p) => (
          <div
            key={p.id}
            className={
              "rounded-xl border p-5 " +
              (p.current
                ? "border-primary/50 bg-primary/[0.05]"
                : "border-white/8 bg-white/[0.018]")
            }
          >
            <div className="flex items-center justify-between">
              <span className="text-[13px] font-semibold">{p.name}</span>
              {p.current && (
                <span className="text-[10px] uppercase tracking-widest font-mono text-primary">
                  Current
                </span>
              )}
            </div>
            <div className="mt-3 text-[24px] font-semibold tracking-tight">
              {p.price}{" "}
              <span className="text-[12px] text-muted font-normal">/{p.period}</span>
            </div>
            <div className="mt-1 text-[12px] text-muted">{p.events}</div>
            <ul className="mt-4 space-y-1.5">
              {p.perks.map((perk) => (
                <li key={perk} className="flex items-start gap-2 text-[12.5px]">
                  <CheckCircle2 className="size-3.5 text-primary mt-0.5 shrink-0" />
                  <span className="text-foreground/85">{perk}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
