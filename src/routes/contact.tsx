import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { PageShell, PageHero } from "@/components/page-shell";
import { FinalCta } from "@/components/landing/sections";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact — Observe.js" },
      {
        name: "description",
        content:
          "Talk to sales, ask about self-hosting, or report an issue. We respond within one business day.",
      },
      { property: "og:title", content: "Contact — Observe.js" },
      {
        property: "og:description",
        content: "Get in touch with the Observe.js team.",
      },
    ],
  }),
  component: ContactPage,
});

function ContactPage() {
  const [submitted, setSubmitted] = useState(false);

  return (
    <PageShell>
      <PageHero
        eyebrow="Contact"
        title="Get in touch."
        subtitle="Sales, support, partnerships, or just curious about what we're building — drop us a line."
      />

      <section className="py-24 px-6">
        <div className="max-w-5xl mx-auto grid lg:grid-cols-[1fr_1.4fr] gap-16">
          <div className="space-y-8">
            <div>
              <div className="text-xs font-mono uppercase tracking-[0.2em] text-primary mb-2">
                Email
              </div>
              <a
                href="mailto:hello@observe.js"
                className="text-lg hover:text-primary transition-colors"
              >
                hello@observe.js
              </a>
            </div>
            <div>
              <div className="text-xs font-mono uppercase tracking-[0.2em] text-primary mb-2">
                Sales
              </div>
              <a
                href="mailto:sales@observe.js"
                className="text-lg hover:text-primary transition-colors"
              >
                sales@observe.js
              </a>
            </div>
            <div>
              <div className="text-xs font-mono uppercase tracking-[0.2em] text-primary mb-2">
                Status
              </div>
              <p className="text-muted text-sm">
                All systems operational.
                <br />
                <a href="#" className="text-primary hover:underline">
                  status.observe.js →
                </a>
              </p>
            </div>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              setSubmitted(true);
            }}
            className="bg-card border border-border rounded-2xl p-8 space-y-5"
          >
            {submitted ? (
              <div className="py-12 text-center">
                <div className="size-12 rounded-full bg-primary/10 text-primary flex items-center justify-center mx-auto mb-4 text-xl">
                  ✓
                </div>
                <h3 className="text-xl font-bold mb-2">Thanks — we got it.</h3>
                <p className="text-muted text-sm">
                  We respond within one business day, often much faster.
                </p>
              </div>
            ) : (
              <>
                <div>
                  <label className="block text-xs font-mono uppercase tracking-wider text-muted mb-2">
                    Name
                  </label>
                  <input
                    required
                    type="text"
                    className="w-full bg-background border border-border rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-primary transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono uppercase tracking-wider text-muted mb-2">
                    Work email
                  </label>
                  <input
                    required
                    type="email"
                    className="w-full bg-background border border-border rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-primary transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono uppercase tracking-wider text-muted mb-2">
                    What's on your mind?
                  </label>
                  <textarea
                    required
                    rows={5}
                    className="w-full bg-background border border-border rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-primary transition-colors resize-none"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full h-12 bg-primary text-background font-bold rounded-lg hover:shadow-[0_0_24px_rgba(6,182,212,0.45)] transition-all"
                >
                  Send message
                </button>
              </>
            )}
          </form>
        </div>
      </section>
      <FinalCta />
    </PageShell>
  );
}
