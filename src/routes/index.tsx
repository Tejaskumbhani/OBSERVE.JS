import { createFileRoute, Link } from "@tanstack/react-router";
import { PageShell } from "@/components/page-shell";
import { CodeSnippet } from "@/components/code-snippet";
import { DashboardMockup } from "@/components/dashboard-mockup";
import { TrackGrid } from "@/components/track-grid";
import { LogoWall } from "@/components/logo-wall";
import { CtaSection } from "@/components/cta-section";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Observe.js — Every click. Every error. Zero latency." },
      {
        name: "description",
        content:
          "The observability layer for modern front-ends. Track interactions, network requests, and DOM mutations without slowing down your site.",
      },
      { property: "og:title", content: "Observe.js — Every click. Every error." },
      {
        property: "og:description",
        content:
          "Drop one snippet into your site. See every click, error, and slow request your real users hit.",
      },
    ],
  }),
  component: HomePage,
});

function HomePage() {
  return (
    <PageShell>
      {/* Hero */}
      <section className="relative pt-24 pb-32 overflow-hidden dot-grid border-b border-border">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div className="animate-slide-up">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-primary/20 bg-primary/5 text-primary text-xs font-mono mb-6">
                <span
                  className="size-1.5 rounded-full bg-primary"
                  style={{ animation: "blink 1s infinite" }}
                />
                v4.2 now tracking network latency
              </div>
              <h1 className="text-6xl md:text-7xl font-extrabold tracking-tight text-balance mb-8 leading-[1.05]">
                Every click.<br />
                <span className="text-primary">Every error.</span>
              </h1>
              <p className="text-xl text-muted max-w-[50ch] text-pretty mb-10">
                The observability layer for modern front-ends. Track interactions, network
                requests, and DOM mutations without slowing down your site.
              </p>
              <div className="flex flex-wrap gap-4">
                <Link
                  to="/pricing"
                  className="h-12 px-8 bg-primary text-background font-bold rounded-lg hover:shadow-[0_0_24px_rgba(6,182,212,0.45)] transition-all inline-flex items-center"
                >
                  Start Tracking Free
                </Link>
                <Link
                  to="/docs"
                  className="h-12 px-8 border border-border bg-background hover:bg-[#18181b] rounded-lg font-medium transition-colors inline-flex items-center"
                >
                  View Docs
                </Link>
              </div>
            </div>

            <div className="animate-slide-up" style={{ animationDelay: "200ms" }}>
              <CodeSnippet filename="index.html">
                <span className="text-muted">{"<script>"}</span>
                {"\n  "}
                <span className="text-primary">window</span>
                {".OBSERVE_ID = "}
                <span className="text-amber-400">{"'prj_829x'"}</span>
                {";\n  "}
                <span className="text-primary">import</span>
                {" { init } "}
                <span className="text-primary">from</span>{" "}
                <span className="text-amber-400">{"'@observe/sdk'"}</span>
                {";\n  init({ "}
                <span className="text-zinc-400">heatmaps</span>
                {": "}
                <span className="text-cyan-400">true</span>
                {", "}
                <span className="text-zinc-400">errors</span>
                {": "}
                <span className="text-cyan-400">true</span>
                {" });\n"}
                <span className="text-muted">{"</script>"}</span>
              </CodeSnippet>
            </div>
          </div>
        </div>
      </section>

      {/* Dashboard Preview */}
      <section className="py-24">
        <div className="max-w-7xl mx-auto px-6">
          <div className="mb-16 flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <h2 className="text-3xl font-bold tracking-tight mb-4">
                Full-stack visibility, front-end focus.
              </h2>
              <p className="text-muted max-w-[60ch]">
                Replay sessions, analyze heatmaps, and debug JS errors in a single
                high-performance dashboard.
              </p>
            </div>
            <div className="flex gap-2 p-1 bg-[#0f0f12] border border-border rounded-lg">
              <div className="px-3 py-1.5 bg-border text-xs font-medium rounded-md">Heatmap</div>
              <div className="px-3 py-1.5 text-xs font-medium text-muted">Funnels</div>
              <div className="px-3 py-1.5 text-xs font-medium text-muted">Network</div>
            </div>
          </div>
          <DashboardMockup />
        </div>
      </section>

      <TrackGrid />
      <LogoWall />
      <CtaSection />
    </PageShell>
  );
}
