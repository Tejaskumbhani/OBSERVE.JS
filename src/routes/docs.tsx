import { createFileRoute } from "@tanstack/react-router";
import { PageShell, PageHero } from "@/components/page-shell";
import { CodeSnippet } from "@/components/code-snippet";
import { FinalCta } from "@/components/landing/sections";

export const Route = createFileRoute("/docs")({
  head: () => ({
    meta: [
      { title: "Docs — Observe.js SDK Reference" },
      {
        name: "description",
        content:
          "Complete Observe.js SDK documentation: install, configuration, API reference, event schema, plugins, and framework recipes for React, Next.js, Vue, and vanilla JS.",
      },
      { property: "og:title", content: "Docs — Observe.js SDK Reference" },
      {
        property: "og:description",
        content:
          "Install, configure, and use the Observe.js SDK. Full API reference with framework recipes.",
      },
    ],
  }),
  component: DocsPage,
});

function Section({
  step,
  title,
  children,
}: {
  step?: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      {step && (
        <div className="text-xs font-mono uppercase tracking-[0.2em] text-primary mb-2">
          {step}
        </div>
      )}
      <h2 className="text-2xl font-bold mb-4">{title}</h2>
      <div className="space-y-4 text-muted">{children}</div>
    </div>
  );
}

function DocsPage() {
  return (
    <PageShell>
      <PageHero
        eyebrow="Documentation"
        title="Up and tracking in 60 seconds."
        subtitle="Paste the snippet. Refresh your site. Watch events stream into the dashboard. Everything you need — install, config, API, plugins — is on this page."
      />

      {/* Table of contents */}
      <section className="px-6 pb-8">
        <div className="max-w-4xl mx-auto">
          <div className="rounded-lg border border-border/50 bg-card/30 p-6">
            <div className="text-xs font-mono uppercase tracking-[0.2em] text-primary mb-3">
              On this page
            </div>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 text-sm">
              <li><a href="#install" className="text-foreground hover:text-primary">1. Install</a></li>
              <li><a href="#init" className="text-foreground hover:text-primary">2. Initialize</a></li>
              <li><a href="#config" className="text-foreground hover:text-primary">3. Configuration</a></li>
              <li><a href="#api" className="text-foreground hover:text-primary">4. API reference</a></li>
              <li><a href="#frameworks" className="text-foreground hover:text-primary">5. Framework recipes</a></li>
              <li><a href="#schema" className="text-foreground hover:text-primary">6. Event schema</a></li>
              <li><a href="#plugins" className="text-foreground hover:text-primary">7. Plugins</a></li>
              <li><a href="#reliability" className="text-foreground hover:text-primary">8. Reliability</a></li>
            </ul>
          </div>
        </div>
      </section>

      <section className="pb-24 px-6">
        <div className="max-w-4xl mx-auto space-y-20">
          {/* Install */}
          <div id="install">
            <Section step="Step 01" title="Install the SDK">
              <p>
                Two ways to install — pick the one that matches your stack. Both ship the same
                framework-agnostic core (<code className="font-mono text-foreground text-sm">@observejs/browser</code>),
                ~10KB gzipped, zero dependencies.
              </p>
              <p className="font-semibold text-foreground mt-6">Option A — Script tag (any site)</p>
              <CodeSnippet filename="index.html">
                <span className="text-muted">{"<script>"}</span>
                {"\n  "}
                <span className="text-primary">window</span>
                {".__OBSERVE_ID = "}
                <span className="text-amber-400">{'"obs_pk_live_xxx"'}</span>
                {";\n  "}
                <span className="text-primary">import</span>
                {"("}
                <span className="text-amber-400">{'"/observe.js"'}</span>
                {");\n"}
                <span className="text-muted">{"</script>"}</span>
              </CodeSnippet>
              <p className="font-semibold text-foreground mt-6">Option B — npm package</p>
              <CodeSnippet filename="terminal">
                <span className="text-zinc-400">npm</span>
                {" install "}
                <span className="text-amber-400">@observejs/browser</span>
                {"\n"}
                <span className="text-muted"># Framework wrappers</span>
                {"\n"}
                <span className="text-zinc-400">npm</span>
                {" install "}
                <span className="text-amber-400">@observejs/react</span>
                {"     "}
                <span className="text-muted"># React</span>
                {"\n"}
                <span className="text-zinc-400">npm</span>
                {" install "}
                <span className="text-amber-400">@observejs/nextjs</span>
                {"    "}
                <span className="text-muted"># Next.js</span>
                {"\n"}
                <span className="text-zinc-400">npm</span>
                {" install "}
                <span className="text-amber-400">@observejs/vue</span>
                {"       "}
                <span className="text-muted"># Vue</span>
              </CodeSnippet>
            </Section>
          </div>

          {/* Initialize */}
          <div id="init">
            <Section step="Step 02" title="Initialize once at bootstrap">
              <p>
                Call <code className="font-mono text-foreground text-sm">Observe.init()</code> once
                — the SDK is idempotent, SSR-safe (no-ops on the server), and never throws into your app.
              </p>
              <CodeSnippet filename="app.ts">
                <span className="text-primary">import</span>
                {" { "}
                <span className="text-foreground">Observe</span>
                {" } "}
                <span className="text-primary">from</span>
                {" "}
                <span className="text-amber-400">{'"@observejs/browser"'}</span>
                {";\n\n"}
                <span className="text-foreground">Observe</span>
                {".init({\n  "}
                <span className="text-zinc-400">apiKey</span>
                {": "}
                <span className="text-amber-400">{'"obs_pk_live_xxx"'}</span>
                {",\n  "}
                <span className="text-zinc-400">environment</span>
                {": "}
                <span className="text-amber-400">{'"production"'}</span>
                {",\n});\n\n"}
                <span className="text-foreground">Observe</span>
                {".page();\n"}
                <span className="text-foreground">Observe</span>
                {".identify("}
                <span className="text-amber-400">{'"user_123"'}</span>
                {", { email: "}
                <span className="text-amber-400">{'"ada@example.com"'}</span>
                {" });\n"}
                <span className="text-foreground">Observe</span>
                {".track("}
                <span className="text-amber-400">{'"Signup Completed"'}</span>
                {", { plan: "}
                <span className="text-amber-400">{'"pro"'}</span>
                {" });"}
              </CodeSnippet>
            </Section>
          </div>

          {/* Configuration */}
          <div id="config">
            <Section step="Step 03" title="Configuration options">
              <p>
                All options accepted by <code className="font-mono text-foreground text-sm">Observe.init(config)</code>.
                Only <code className="font-mono text-foreground text-sm">apiKey</code> is required.
              </p>
              <div className="overflow-x-auto rounded-lg border border-border/50 bg-card/30">
                <table className="w-full text-sm">
                  <thead className="text-left text-xs uppercase tracking-wider text-muted border-b border-border/50">
                    <tr>
                      <th className="p-3 font-mono">Option</th>
                      <th className="p-3">Type</th>
                      <th className="p-3">Default</th>
                      <th className="p-3">Description</th>
                    </tr>
                  </thead>
                  <tbody className="text-foreground">
                    {[
                      ["apiKey", "string ★", "—", "Project tracking key (publishable)."],
                      ["apiUrl", "string", "observejs.lovable.app/api/public", "Ingestion base URL."],
                      ["environment", "string", '"production"', 'e.g. "production", "staging", "dev".'],
                      ["release", "string", "—", "App version / git SHA for source maps."],
                      ["debug", "boolean", "false", "Verbose console logging."],
                      ["batchSize", "number", "20", "Events queued before auto-flush."],
                      ["flushInterval", "number ms", "5000", "Periodic auto-flush interval."],
                      ["offlineQueue", "boolean", "true", "Persist queue to localStorage."],
                      ["sampling", "0..1", "1", "Drop events outside the sample rate."],
                      ["sessionTimeout", "number ms", "1_800_000", "Inactivity before new session."],
                      ["ignoreUrls", "(string|RegExp)[]", "[]", "Drop events whose url matches."],
                      ["ignoreSelectors", "string[]", "[]", "Selectors auto-track skips."],
                      ["globalContext", "object", "{}", "Static props merged into every event."],
                      ["plugins", "Plugin[]", "[]", "Plugins registered at init."],
                      ["enabled", "boolean", "true", "Master kill-switch (opt-out flows)."],
                      ["fetchImpl", "typeof fetch", "globalThis.fetch", "Override fetch (SSR / tests)."],
                    ].map(([opt, type, def, desc]) => (
                      <tr key={opt} className="border-b border-border/30 last:border-0">
                        <td className="p-3 font-mono text-primary whitespace-nowrap">{opt}</td>
                        <td className="p-3 font-mono text-xs text-muted whitespace-nowrap">{type}</td>
                        <td className="p-3 font-mono text-xs text-muted whitespace-nowrap">{def}</td>
                        <td className="p-3 text-muted">{desc}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="text-xs mt-2">★ required</p>
            </Section>
          </div>

          {/* API Reference */}
          <div id="api">
            <Section step="Step 04" title="API reference">
              <p>The public surface of the <code className="font-mono text-foreground text-sm">Observe</code> singleton.</p>

              <p className="font-semibold text-foreground mt-6">Observe.track(name, properties?)</p>
              <p>Record a product event. Use <code className="font-mono text-foreground text-sm">"Object Action"</code> title-case names.</p>
              <CodeSnippet filename="checkout.ts">
                <span className="text-foreground">Observe</span>
                {".track("}
                <span className="text-amber-400">{'"Checkout Completed"'}</span>
                {", {\n  "}
                <span className="text-zinc-400">orderId</span>
                {": order.id,\n  "}
                <span className="text-zinc-400">total</span>
                {": order.total,\n  "}
                <span className="text-zinc-400">currency</span>
                {": "}
                <span className="text-amber-400">{'"USD"'}</span>
                {",\n});"}
              </CodeSnippet>

              <p className="font-semibold text-foreground mt-6">Observe.page(properties?)</p>
              <p>Record a pageview. Auto-captures URL, path, referrer, and sticky UTM params.</p>

              <p className="font-semibold text-foreground mt-6">Observe.identify(userId, traits?)</p>
              <p>Bind the anonymous visitor to a known user. Traits persist across sessions.</p>
              <CodeSnippet filename="auth.ts">
                <span className="text-foreground">Observe</span>
                {".identify(user.id, {\n  "}
                <span className="text-zinc-400">email</span>
                {": user.email,\n  "}
                <span className="text-zinc-400">plan</span>
                {": user.plan,\n  "}
                <span className="text-zinc-400">createdAt</span>
                {": user.createdAt,\n});"}
              </CodeSnippet>

              <p className="font-semibold text-foreground mt-6">Observe.alias, group, setUserProperties, reset</p>
              <CodeSnippet filename="identity.ts">
                <span className="text-muted">// Merge an anonymous visitor into a user</span>
                {"\n"}
                <span className="text-foreground">Observe</span>
                {".alias("}
                <span className="text-amber-400">{'"user_123"'}</span>
                {");\n\n"}
                <span className="text-muted">// Associate a user with an account/org</span>
                {"\n"}
                <span className="text-foreground">Observe</span>
                {".group("}
                <span className="text-amber-400">{'"acme_corp"'}</span>
                {", { plan: "}
                <span className="text-amber-400">{'"enterprise"'}</span>
                {" });\n\n"}
                <span className="text-muted">// Update traits without re-identifying</span>
                {"\n"}
                <span className="text-foreground">Observe</span>
                {".setUserProperties({ plan: "}
                <span className="text-amber-400">{'"enterprise"'}</span>
                {" });\n\n"}
                <span className="text-muted">// Clear identity on logout</span>
                {"\n"}
                <span className="text-foreground">Observe</span>
                {".reset();"}
              </CodeSnippet>

              <p className="font-semibold text-foreground mt-6">Observe.flush()</p>
              <p>Force-flush the queue. Returns a Promise. Useful before redirects or logout.</p>
              <CodeSnippet filename="checkout.ts">
                <span className="text-primary">await</span>
                {" "}
                <span className="text-foreground">Observe</span>
                {".flush();\nwindow.location.href = "}
                <span className="text-amber-400">{'"https://billing.stripe.com/..."'}</span>
                {";"}
              </CodeSnippet>

              <p className="font-semibold text-foreground mt-6">captureException, captureMessage, setGlobalContext, shutdown</p>
              <CodeSnippet filename="misc.ts">
                <span className="text-foreground">Observe</span>
                {".captureException(err, { component: "}
                <span className="text-amber-400">{'"Checkout"'}</span>
                {" });\n"}
                <span className="text-foreground">Observe</span>
                {".captureMessage("}
                <span className="text-amber-400">{'"Payment retried"'}</span>
                {", "}
                <span className="text-amber-400">{'"warn"'}</span>
                {");\n"}
                <span className="text-foreground">Observe</span>
                {".setGlobalContext({ tenant: "}
                <span className="text-amber-400">{'"acme"'}</span>
                {" });\n"}
                <span className="text-primary">await</span>
                {" "}
                <span className="text-foreground">Observe</span>
                {".shutdown();"}
              </CodeSnippet>
            </Section>
          </div>

          {/* Framework recipes */}
          <div id="frameworks">
            <Section step="Step 05" title="Framework recipes">
              <p className="font-semibold text-foreground">Next.js (App Router)</p>
              <CodeSnippet filename="app/layout.tsx">
                <span className="text-primary">import</span>
                {" { ObserveProvider } "}
                <span className="text-primary">from</span>
                {" "}
                <span className="text-amber-400">{'"@observejs/nextjs"'}</span>
                {";\n\n"}
                <span className="text-primary">export default function</span>
                {" RootLayout({ children }) {\n  "}
                <span className="text-primary">return</span>
                {" (\n    <ObserveProvider apiKey={process.env.NEXT_PUBLIC_OBSERVE_API_KEY!}>\n      {children}\n    </ObserveProvider>\n  );\n}"}
              </CodeSnippet>

              <p className="font-semibold text-foreground mt-6">React / Vite</p>
              <CodeSnippet filename="main.tsx">
                <span className="text-primary">import</span>
                {" { ObserveProvider } "}
                <span className="text-primary">from</span>
                {" "}
                <span className="text-amber-400">{'"@observejs/react"'}</span>
                {";\n\n"}
                {"<ObserveProvider apiKey={import.meta.env.VITE_OBSERVE_KEY}>\n  <App />\n</ObserveProvider>"}
              </CodeSnippet>

              <p className="font-semibold text-foreground mt-6">Vue 3</p>
              <CodeSnippet filename="main.ts">
                <span className="text-primary">import</span>
                {" { ObservePlugin } "}
                <span className="text-primary">from</span>
                {" "}
                <span className="text-amber-400">{'"@observejs/vue"'}</span>
                {";\n\napp.use(ObservePlugin, { apiKey: "}
                <span className="text-amber-400">{'"obs_pk_live_xxx"'}</span>
                {" });"}
              </CodeSnippet>

              <p className="font-semibold text-foreground mt-6">TanStack Router</p>
              <CodeSnippet filename="hooks/use-pageviews.ts">
                <span className="text-primary">const</span>
                {" { location } = useRouterState();\n"}
                <span className="text-foreground">useEffect</span>
                {"(() => Observe.page({ path: location.pathname }), [location.pathname]);"}
              </CodeSnippet>
            </Section>
          </div>

          {/* Event schema */}
          <div id="schema">
            <Section step="Step 06" title="Event schema">
              <p>Every event shipped by the SDK carries this shape:</p>
              <CodeSnippet filename="event.json">
                {"{\n  "}
                <span className="text-zinc-400">eventId</span>
                {": "}
                <span className="text-amber-400">{'"uuid"'}</span>
                {",\n  "}
                <span className="text-zinc-400">eventName</span>
                {": "}
                <span className="text-amber-400">{'"Signup Completed"'}</span>
                {",\n  "}
                <span className="text-zinc-400">type</span>
                {": "}
                <span className="text-amber-400">{'"track"'}</span>
                {",\n  "}
                <span className="text-zinc-400">timestamp</span>
                {": "}
                <span className="text-amber-400">{'"2026-06-27T12:34:56.789Z"'}</span>
                {",\n  sessionId, visitorId, deviceId, userId,\n  projectKey, environment, release,\n  url, path, referrer,\n  utm: { source, medium, campaign, term, content },\n  device: {\n    browser, browserVersion, os, osVersion,\n    device: "}
                <span className="text-amber-400">{'"desktop"'}</span>
                {" | "}
                <span className="text-amber-400">{'"mobile"'}</span>
                {" | "}
                <span className="text-amber-400">{'"tablet"'}</span>
                {",\n    screen: { width, height, dpr },\n    language, timezone, userAgent,\n  },\n  level: "}
                <span className="text-amber-400">{'"info"'}</span>
                {" | "}
                <span className="text-amber-400">{'"warn"'}</span>
                {" | "}
                <span className="text-amber-400">{'"error"'}</span>
                {",\n  metadata: { ...globalContext },\n  properties: { ...yourProps },\n  sdk: { name, version, api: "}
                <span className="text-amber-400">{'"v1"'}</span>
                {" }\n}"}
              </CodeSnippet>
            </Section>
          </div>

          {/* Plugins */}
          <div id="plugins">
            <Section step="Step 07" title="Plugins">
              <p>
                The SDK is plugin-driven. Auto-track, replay, heatmaps, errors, network, performance,
                and AI insights are all plugins that share the same contract — no core changes needed.
              </p>
              <CodeSnippet filename="plugin.ts">
                <span className="text-primary">import</span>
                {" { Observe, definePlugin } "}
                <span className="text-primary">from</span>
                {" "}
                <span className="text-amber-400">{'"@observejs/browser"'}</span>
                {";\n\n"}
                <span className="text-primary">const</span>
                {" consoleSpy = definePlugin({\n  name: "}
                <span className="text-amber-400">{'"console-spy"'}</span>
                {",\n  setup(ctx) {\n    "}
                <span className="text-primary">const</span>
                {" off = ctx.on("}
                <span className="text-amber-400">{'"event"'}</span>
                {", (e) => ctx.logger.debug(e.eventName, e.properties));\n    "}
                <span className="text-primary">return</span>
                {" () => off();\n  },\n});\n\nObserve.init({ apiKey: "}
                <span className="text-amber-400">{'"obs_pk_live_xxx"'}</span>
                {", plugins: [consoleSpy] });"}
              </CodeSnippet>
              <p className="mt-4">
                Available hooks: <code className="font-mono text-foreground text-sm">init</code>,{" "}
                <code className="font-mono text-foreground text-sm">event</code>,{" "}
                <code className="font-mono text-foreground text-sm">beforeSend</code>,{" "}
                <code className="font-mono text-foreground text-sm">page</code>,{" "}
                <code className="font-mono text-foreground text-sm">identify</code>,{" "}
                <code className="font-mono text-foreground text-sm">flush</code>,{" "}
                <code className="font-mono text-foreground text-sm">shutdown</code>. A throwing
                plugin is isolated — it can't crash the host app or the SDK.
              </p>
              <p className="mt-4 font-semibold text-foreground">Official plugins</p>
              <ul className="list-disc pl-6 space-y-1">
                <li><code className="font-mono text-foreground text-sm">@observejs/plugin-auto-track</code> — clicks, forms, scroll, visibility</li>
                <li><code className="font-mono text-foreground text-sm">@observejs/plugin-errors</code> — window errors + unhandled rejections</li>
                <li><code className="font-mono text-foreground text-sm">@observejs/plugin-network</code> — fetch + XHR instrumentation</li>
                <li><code className="font-mono text-foreground text-sm">@observejs/plugin-performance</code> — Core Web Vitals</li>
                <li><code className="font-mono text-foreground text-sm">@observejs/plugin-replay</code> — session replay</li>
                <li><code className="font-mono text-foreground text-sm">@observejs/plugin-heatmaps</code> — click / scroll heatmaps</li>
                <li><code className="font-mono text-foreground text-sm">@observejs/plugin-ai</code> — AI-powered insights</li>
              </ul>
            </Section>
          </div>

          {/* Reliability */}
          <div id="reliability">
            <Section step="Step 08" title="Reliability & privacy">
              <ul className="list-disc pl-6 space-y-2">
                <li><span className="text-foreground font-semibold">Batching.</span> Flushes when <code className="font-mono text-foreground text-sm">batchSize</code> is reached, every <code className="font-mono text-foreground text-sm">flushInterval</code>, on <code className="font-mono text-foreground text-sm">visibilitychange→hidden</code>, and on <code className="font-mono text-foreground text-sm">pagehide</code>.</li>
                <li><span className="text-foreground font-semibold">Retries.</span> Exponential backoff (500ms → 30s, 5 attempts) for network / 408 / 429 / 5xx. Permanent 4xx drops the batch.</li>
                <li><span className="text-foreground font-semibold">Offline.</span> Queue mirrored to <code className="font-mono text-foreground text-sm">localStorage</code> (capped 500 events), restored on next load.</li>
                <li><span className="text-foreground font-semibold">Beacon.</span> Final flush during unload uses <code className="font-mono text-foreground text-sm">navigator.sendBeacon</code>.</li>
                <li><span className="text-foreground font-semibold">Safety.</span> Every public method is wrapped — internal errors never reach the host app.</li>
                <li><span className="text-foreground font-semibold">Privacy.</span> No third-party cookies. IDs are first-party in <code className="font-mono text-foreground text-sm">localStorage</code>. Use <code className="font-mono text-foreground text-sm">enabled: false</code> for opt-out flows.</li>
              </ul>
            </Section>
          </div>
        </div>
      </section>

      <FinalCta />
    </PageShell>
  );
}
