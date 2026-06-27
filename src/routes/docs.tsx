import { createFileRoute } from "@tanstack/react-router";
import { PageShell, PageHero } from "@/components/page-shell";
import { CodeSnippet } from "@/components/code-snippet";
import { CtaSection } from "@/components/cta-section";

export const Route = createFileRoute("/docs")({
  head: () => ({
    meta: [
      { title: "Docs — Observe.js" },
      {
        name: "description",
        content:
          "Install Observe.js in 60 seconds. Quick-start guides for vanilla JS, React, Next.js, Vue, and more.",
      },
      { property: "og:title", content: "Docs — Observe.js" },
      {
        property: "og:description",
        content: "Quick-start, init options, and framework recipes.",
      },
    ],
  }),
  component: DocsPage,
});

function DocsPage() {
  return (
    <PageShell>
      <PageHero
        eyebrow="Documentation"
        title="Up and tracking in 60 seconds."
        subtitle="Paste the snippet. Refresh your site. Watch events stream into the dashboard. That's the whole quick-start."
      />

      <section className="py-24 px-6">
        <div className="max-w-4xl mx-auto space-y-20">
          {/* Step 1 */}
          <div>
            <div className="text-xs font-mono uppercase tracking-[0.2em] text-primary mb-2">
              Step 01
            </div>
            <h2 className="text-2xl font-bold mb-4">Install the snippet</h2>
            <p className="text-muted mb-6">
              Drop this into the <code className="font-mono text-foreground text-sm">&lt;head&gt;</code> of every page you want to track.
            </p>
            <CodeSnippet filename="index.html">
              <span className="text-muted">{"<script>"}</span>
              {"\n  "}
              <span className="text-primary">window</span>
              {".__OBSERVE_ID = "}
              <span className="text-amber-400">{'"your-tracking-key"'}</span>
              {";\n  "}
              <span className="text-primary">import</span>
              {"("}
              <span className="text-amber-400">{'"/observe.js"'}</span>
              {")\n"}
              <span className="text-muted">{"</script>"}</span>
            </CodeSnippet>
          </div>

          {/* Step 2 */}
          <div>
            <div className="text-xs font-mono uppercase tracking-[0.2em] text-primary mb-2">
              Step 02
            </div>
            <h2 className="text-2xl font-bold mb-4">Or use the npm package</h2>
            <p className="text-muted mb-6">
              For frameworks like React, Next.js, and Vue — use the typed SDK.
            </p>
            <CodeSnippet filename="app.tsx">
              <span className="text-primary">import</span>{" "}
              <span className="text-foreground">{"{ init }"}</span>{" "}
              <span className="text-primary">from</span>{" "}
              <span className="text-amber-400">{"'@observe/sdk'"}</span>
              {";\n\n"}
              <span className="text-foreground">init</span>
              {"({\n  "}
              <span className="text-zinc-400">projectId</span>
              {": "}
              <span className="text-amber-400">{"'prj_YOUR_ID'"}</span>
              {",\n  "}
              <span className="text-zinc-400">heatmaps</span>
              {": "}
              <span className="text-cyan-400">true</span>
              {",\n  "}
              <span className="text-zinc-400">errors</span>
              {": "}
              <span className="text-cyan-400">true</span>
              {",\n  "}
              <span className="text-zinc-400">network</span>
              {": "}
              <span className="text-cyan-400">true</span>
              {",\n});\n"}
            </CodeSnippet>
          </div>

          {/* Step 3 */}
          <div>
            <div className="text-xs font-mono uppercase tracking-[0.2em] text-primary mb-2">
              Step 03
            </div>
            <h2 className="text-2xl font-bold mb-4">Track a custom event</h2>
            <p className="text-muted mb-6">
              Domain-specific moments like signups, upgrades, or checkout completion.
            </p>
            <CodeSnippet filename="checkout.ts">
              <span className="text-primary">import</span>{" "}
              <span className="text-foreground">{"{ track }"}</span>{" "}
              <span className="text-primary">from</span>{" "}
              <span className="text-amber-400">{"'@observe/sdk'"}</span>
              {";\n\n"}
              <span className="text-foreground">track</span>
              {"("}
              <span className="text-amber-400">{"'checkout_completed'"}</span>
              {", {\n  "}
              <span className="text-zinc-400">orderId</span>
              {": order.id,\n  "}
              <span className="text-zinc-400">total</span>
              {": order.total,\n  "}
              <span className="text-zinc-400">currency</span>
              {": "}
              <span className="text-amber-400">{"'USD'"}</span>
              {",\n});\n"}
            </CodeSnippet>
          </div>
        </div>
      </section>

      <CtaSection
        title="Need a deeper guide?"
        subtitle="Full docs cover framework recipes, custom event taxonomies, identity stitching, and self-hosting."
      />
    </PageShell>
  );
}
