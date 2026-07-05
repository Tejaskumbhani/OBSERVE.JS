import { createFileRoute } from "@tanstack/react-router";
import { PageShell, PageHero } from "@/components/page-shell";

export const Route = createFileRoute("/terms")({
  head: () => ({
    meta: [
      { title: "Terms of Service — Observe.js" },
      {
        name: "description",
        content:
          "The rules of the road for using Observe.js. Fair use, uptime expectations, and how to cancel.",
      },
      { property: "og:title", content: "Terms of Service — Observe.js" },
      { property: "og:url", content: "https://observejs.lovable.app/terms" },
    ],
    links: [{ rel: "canonical", href: "https://observejs.lovable.app/terms" }],
  }),
  component: TermsPage,
});

function TermsPage() {
  return (
    <PageShell>
      <PageHero
        eyebrow="Terms"
        title="Terms of Service."
        subtitle="This page is maintained by the Observe.js team. It is not legal advice — for enterprise agreements please reach out."
      />
      <section className="pb-24 px-6">
        <div className="max-w-3xl mx-auto text-[14.5px] text-muted-foreground leading-relaxed space-y-8">
          <p className="text-[12px] font-mono text-muted uppercase tracking-widest">
            Last updated: Public Beta v0.9
          </p>

          <div>
            <h2 className="text-lg font-semibold text-foreground mb-2">1. The service</h2>
            <p>
              Observe.js provides product analytics tools including a browser SDK, a hosted ingest
              endpoint, and a dashboard. You may install the SDK on sites and applications you own
              or operate.
            </p>
          </div>

          <div>
            <h2 className="text-lg font-semibold text-foreground mb-2">2. Your account</h2>
            <p>
              You are responsible for keeping your credentials, API keys, and workspace member list
              accurate. Do not use Observe.js to track people without their knowledge or in ways
              that violate applicable law.
            </p>
          </div>

          <div>
            <h2 className="text-lg font-semibold text-foreground mb-2">3. Fair use</h2>
            <p>
              During public beta we apply generous soft limits to prevent abuse. If your workload
              approaches those limits we will reach out before enforcing anything.
            </p>
          </div>

          <div>
            <h2 className="text-lg font-semibold text-foreground mb-2">4. Beta software</h2>
            <p>
              Observe.js is in public beta (v0.9). The service is provided <strong>as is</strong>{" "}
              while we harden it for general availability. Please back up anything you can't lose.
            </p>
          </div>

          <div>
            <h2 className="text-lg font-semibold text-foreground mb-2">5. Cancellation</h2>
            <p>
              You can cancel at any time from workspace settings. Paid plans are pro-rated on
              cancellation. On termination, your data is retained for 30 days then permanently
              deleted.
            </p>
          </div>

          <div>
            <h2 className="text-lg font-semibold text-foreground mb-2">6. Changes</h2>
            <p>
              We may update these terms as the product evolves. Material changes will be posted in
              the <a href="/changelog" className="text-primary hover:underline">changelog</a> and
              emailed to workspace owners.
            </p>
          </div>

          <p className="text-[13px] text-muted">
            Questions? Reach out via the{" "}
            <a href="/contact" className="text-primary hover:underline">contact page</a>.
          </p>
        </div>
      </section>
    </PageShell>
  );
}
