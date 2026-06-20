import { createFileRoute } from "@tanstack/react-router";
import { PageShell, PageHero } from "@/components/page-shell";
import { CodeSnippet } from "@/components/code-snippet";
import { CtaSection } from "@/components/cta-section";

export const Route = createFileRoute("/integrations")({
  head: () => ({
    meta: [
      { title: "Integrations — Observe.js" },
      {
        name: "description",
        content:
          "Drop-in support for React, Next.js, Vue, Svelte, Angular, Shopify, WordPress, Webflow, Wix, and vanilla JS.",
      },
      { property: "og:title", content: "Integrations — Observe.js" },
      {
        property: "og:description",
        content: "One SDK. Every framework, CMS, and e-commerce platform.",
      },
    ],
  }),
  component: IntegrationsPage,
});

const PLATFORMS = [
  { name: "React", note: "Hook-based init, route change tracking via React Router or TanStack." },
  { name: "Next.js", note: "App Router & Pages Router. Edge-safe, SSR-aware page view detection." },
  { name: "Vue 3", note: "Plugin install with vue-router integration for SPA navigations." },
  { name: "Nuxt", note: "Auto-import module — drop it in modules and ship." },
  { name: "Svelte / SvelteKit", note: "Single import in your root +layout for full coverage." },
  { name: "Angular", note: "Standalone provider for Angular 16+, RouterModule-aware." },
  { name: "Shopify", note: "Theme.liquid one-liner — works on every storefront page." },
  { name: "WordPress", note: "Official plugin: install, paste your project ID, done." },
  { name: "Webflow", note: "Custom code embed in site settings — no developer needed." },
  { name: "Wix", note: "Velo snippet captures interactions across every Wix page." },
  { name: "Vanilla JS", note: "Plain <script> tag for any HTML site, including legacy stacks." },
  { name: "React Native", note: "Companion SDK for iOS and Android with the same dashboard." },
];

function IntegrationsPage() {
  return (
    <PageShell>
      <PageHero
        eyebrow="Integrations"
        title="One SDK. Every platform you ship on."
        subtitle="Whether you're on a modern framework, a legacy CMS, or a low-code builder — Observe.js installs in under a minute."
      />

      <section className="py-24 px-6">
        <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-16 items-start">
          <div>
            <div className="text-xs font-mono uppercase tracking-[0.2em] text-primary mb-4">
              Universal snippet
            </div>
            <h2 className="text-3xl font-bold tracking-tight mb-4">
              Works on anything that renders HTML.
            </h2>
            <p className="text-muted mb-8 max-w-prose">
              The vanilla snippet is all most teams need. Framework SDKs add type-safe APIs
              and automatic route detection on top.
            </p>
            <ul className="space-y-3 text-sm text-muted">
              <li className="flex gap-3">
                <span className="text-primary font-mono">→</span>
                <span>2 KB gzipped, async-loaded, never blocks render.</span>
              </li>
              <li className="flex gap-3">
                <span className="text-primary font-mono">→</span>
                <span>PII masking on by default. SOC 2 Type II compliant.</span>
              </li>
              <li className="flex gap-3">
                <span className="text-primary font-mono">→</span>
                <span>Self-hosted option available for regulated industries.</span>
              </li>
            </ul>
          </div>
          <CodeSnippet filename="index.html">
            <span className="text-muted">{"<!-- paste before </body> -->"}</span>
            {"\n"}
            <span className="text-muted">{"<script "}</span>
            <span className="text-primary">async</span>{" "}
            <span className="text-muted">{"src="}</span>
            <span className="text-amber-400">{'"https://cdn.observe.js/v1/sdk.js"'}</span>
            {"\n        "}
            <span className="text-muted">{"data-project-id="}</span>
            <span className="text-amber-400">{'"prj_829x"'}</span>
            {"\n        "}
            <span className="text-muted">{"data-autotrack="}</span>
            <span className="text-amber-400">{'"true"'}</span>
            <span className="text-muted">{"></script>"}</span>
          </CodeSnippet>
        </div>
      </section>

      <section className="py-24 px-6 bg-[#050507] border-y border-border">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-3xl font-bold tracking-tight mb-12">Native SDKs & plugins.</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-px bg-border border border-border rounded-xl overflow-hidden">
            {PLATFORMS.map((p) => (
              <div key={p.name} className="bg-background p-6 hover:bg-[#0f0f12] transition-colors">
                <div className="font-mono text-primary text-sm mb-2">{p.name.toUpperCase()}</div>
                <p className="text-sm text-muted leading-relaxed">{p.note}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <CtaSection />
    </PageShell>
  );
}
