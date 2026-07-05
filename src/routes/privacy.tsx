import { createFileRoute } from "@tanstack/react-router";
import { PageShell, PageHero } from "@/components/page-shell";

export const Route = createFileRoute("/privacy")({
  head: () => ({
    meta: [
      { title: "Privacy — Observe.js" },
      {
        name: "description",
        content:
          "How Observe.js collects, uses, and protects data. Privacy-friendly by default — inputs and PII are masked before they leave the browser.",
      },
      { property: "og:title", content: "Privacy — Observe.js" },
      { property: "og:url", content: "https://observejs.lovable.app/privacy" },
    ],
    links: [{ rel: "canonical", href: "https://observejs.lovable.app/privacy" }],
  }),
  component: PrivacyPage,
});

function PrivacyPage() {
  return (
    <PageShell>
      <PageHero
        eyebrow="Privacy"
        title="Privacy-friendly by default."
        subtitle="This page is maintained by the Observe.js team to answer common privacy questions. It is not legal advice."
      />
      <section className="pb-24 px-6">
        <div className="prose-legal max-w-3xl mx-auto text-[14.5px] text-muted-foreground leading-relaxed space-y-8">
          <p className="text-[12px] font-mono text-muted uppercase tracking-widest">
            Last updated: Public Beta v0.9
          </p>

          <div>
            <h2 className="text-lg font-semibold text-foreground mb-2">What Observe.js collects</h2>
            <p>
              The Observe.js SDK, running in your visitors' browsers, sends pageviews, clicks,
              form submissions, custom events you fire, and lightweight session metadata (referrer,
              country, device type, browser). It does <strong>not</strong> use third-party cookies
              and does not follow users across sites.
            </p>
          </div>

          <div>
            <h2 className="text-lg font-semibold text-foreground mb-2">What we mask by default</h2>
            <p>
              Text inputs, password fields, images, and any element you mark with{" "}
              <code className="text-primary">data-observe-mask</code> are redacted at capture time,
              before events leave the browser. You control which properties you attach to custom
              events.
            </p>
          </div>

          <div>
            <h2 className="text-lg font-semibold text-foreground mb-2">Where data is stored</h2>
            <p>
              Analytics events are stored in our managed database, encrypted at rest and in transit.
              We do not sell or share your data with advertising networks. Access to production
              systems is limited to on-call engineering.
            </p>
          </div>

          <div>
            <h2 className="text-lg font-semibold text-foreground mb-2">Your rights</h2>
            <p>
              You can export or delete your workspace data at any time from Settings, or by
              contacting <a href="/contact" className="text-primary hover:underline">support</a>.
              We respond to GDPR and CCPA data-subject requests within 30 days.
            </p>
          </div>

          <div>
            <h2 className="text-lg font-semibold text-foreground mb-2">Cookies</h2>
            <p>
              We use first-party cookies only to keep you signed into the Observe.js dashboard.
              The analytics SDK itself does not require cookies to function.
            </p>
          </div>

          <div>
            <h2 className="text-lg font-semibold text-foreground mb-2">Changes</h2>
            <p>
              As Observe.js evolves, we may update this page. Material changes will be announced in
              the <a href="/changelog" className="text-primary hover:underline">changelog</a>.
            </p>
          </div>

          <p className="text-[13px] text-muted">
            Questions? Email us via the{" "}
            <a href="/contact" className="text-primary hover:underline">contact page</a>.
          </p>
        </div>
      </section>
    </PageShell>
  );
}
