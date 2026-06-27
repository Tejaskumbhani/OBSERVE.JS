import { createFileRoute } from "@tanstack/react-router";
import { PageShell, PageHero } from "@/components/page-shell";
import { SocialProof, FinalCta, Faq } from "@/components/landing/sections";

export const Route = createFileRoute("/features")({
  head: () => ({
    meta: [
      { title: "Features — Observe.js" },
      {
        name: "description",
        content:
          "Page views, clicks, form submits, network requests, JS errors, funnels, feature heatmaps, and session timelines — all auto-captured.",
      },
      { property: "og:title", content: "Features — Observe.js" },
      {
        property: "og:description",
        content: "Every signal you need to understand how real users use your product.",
      },
    ],
  }),
  component: FeaturesPage,
});

const FEATURES = [
  {
    title: "Page Views & Navigation",
    body: "Automatic SPA route detection, time-on-page, referrer chains, and bounce signals across every framework.",
  },
  {
    title: "Clicks & Form Submits",
    body: "Auto-captures button clicks, link taps, and form submissions with the element selector and surrounding context.",
  },
  {
    title: "Network Requests",
    body: "Trace every fetch and XHR — URL, method, status, duration, and payload size. Spot failing APIs before users report them.",
  },
  {
    title: "JS Errors & Stack Traces",
    body: "Uncaught exceptions, unhandled promise rejections, and console errors with sourcemapped stack traces.",
  },
  {
    title: "Funnel Drop-off",
    body: "Define multi-step flows like cart → checkout → paid and see exactly which step loses users.",
  },
  {
    title: "Feature Usage Heatmap",
    body: "See which features your users actually touch — and which expensive features sit unused.",
  },
  {
    title: "Session Timeline",
    body: "Per-user chronological feed of every page, click, request, and error. Reproduce any bug step by step.",
  },
  {
    title: "Custom Events",
    body: "Track domain-specific events like 'subscription_upgraded' with arbitrary properties.",
  },
  {
    title: "Performance Metrics",
    body: "Core Web Vitals (LCP, INP, CLS), long tasks, and slow renders correlated with user actions.",
  },
  {
    title: "Rage Clicks & Dead Clicks",
    body: "Surface frustration signals automatically — clicks that did nothing, repeated taps on broken UI.",
  },
  {
    title: "PII Masking",
    body: "Input values masked by default. Configurable allowlist for fields you do want to capture.",
  },
  {
    title: "Real-time Alerts",
    body: "Slack and webhook alerts when error rate spikes, conversion drops, or a critical API starts failing.",
  },
];

function FeaturesPage() {
  return (
    <PageShell>
      <PageHero
        eyebrow="Features"
        title="Every signal that matters. Auto-captured."
        subtitle="Stop tagging every event by hand. Observe.js captures the full picture out of the box — and you decide what to keep."
      />
      <SocialProof />
      <section className="py-24 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-px bg-border border border-border rounded-xl overflow-hidden">
            {FEATURES.map((f, i) => (
              <div key={f.title} className="bg-background p-8 hover:bg-card transition-colors">
                <div className="size-10 rounded bg-primary/10 flex items-center justify-center mb-6">
                  <span className="text-primary font-mono text-sm">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                </div>
                <h3 className="font-bold mb-2 text-lg">{f.title}</h3>
                <p className="text-sm text-muted leading-relaxed">{f.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      <Faq />
      <FinalCta />
    </PageShell>
  );
}
