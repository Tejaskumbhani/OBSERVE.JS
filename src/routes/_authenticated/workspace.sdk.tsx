import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Check, Copy } from "lucide-react";
import { getTeamSites } from "@/lib/dashboard.functions";
import {
  useActiveWorkspaceId,
  PageHeader,
  Panel,
  EmptyState,
} from "@/components/workspace/shell";

export const Route = createFileRoute("/_authenticated/workspace/sdk")({
  component: SdkPage,
});

type FW = "html" | "react" | "next" | "vue";

function SdkPage() {
  const [teamId] = useActiveWorkspaceId();
  const { data: sites } = useQuery({
    queryKey: ["sites", teamId],
    queryFn: () => getTeamSites({ data: { teamId: teamId! } }),
    enabled: !!teamId,
  });
  const [siteId, setSiteId] = useState<string | null>(null);
  const [fw, setFw] = useState<FW>("html");
  const [copied, setCopied] = useState(false);

  const active = sites?.find((s) => s.id === siteId) ?? sites?.[0] ?? null;
  const key = active?.tracking_key ?? "YOUR_TRACKING_KEY";

  const snippet = useMemo(() => buildSnippet(fw, key), [fw, key]);

  async function copy() {
    await navigator.clipboard.writeText(snippet);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <div>
      <PageHeader
        title="SDK installation"
        description="Drop in the snippet and start receiving events in under a minute."
      />

      {!sites || sites.length === 0 ? (
        <EmptyState
          title="No project to install against"
          description="Create a project first to get a tracking key."
        />
      ) : (
        <div className="grid lg:grid-cols-[260px_1fr] gap-5">
          <div className="space-y-5">
            <Panel title="Project">
              <div className="space-y-1.5">
                {sites.map((s) => (
                  <button
                    key={s.id}
                    onClick={() => setSiteId(s.id)}
                    className={
                      "w-full text-left rounded-md px-2.5 py-2 text-[13px] " +
                      (active?.id === s.id
                        ? "bg-primary/15 text-foreground"
                        : "text-muted hover:text-foreground hover:bg-white/[0.04]")
                    }
                  >
                    <div className="truncate font-medium">{s.name}</div>
                    <div className="truncate text-[11px] font-mono text-muted">{s.domain}</div>
                  </button>
                ))}
              </div>
            </Panel>
            <Panel title="Framework">
              <div className="grid grid-cols-2 gap-1.5">
                {(["html", "react", "next", "vue"] as FW[]).map((f) => (
                  <button
                    key={f}
                    onClick={() => setFw(f)}
                    className={
                      "rounded-md px-2 py-1.5 text-[12px] font-medium border " +
                      (fw === f
                        ? "border-primary/50 bg-primary/15 text-foreground"
                        : "border-white/10 bg-white/[0.025] text-muted hover:text-foreground")
                    }
                  >
                    {f === "html" ? "HTML" : f === "next" ? "Next.js" : f[0].toUpperCase() + f.slice(1)}
                  </button>
                ))}
              </div>
            </Panel>
          </div>

          <Panel
            title={fw === "html" ? "index.html" : fw === "next" ? "app/layout.tsx" : fw === "vue" ? "main.ts" : "main.tsx"}
            actions={
              <button
                onClick={copy}
                className="inline-flex items-center gap-1.5 rounded-md border border-white/10 bg-white/[0.025] hover:bg-white/[0.05] px-2.5 py-1 text-[12px]"
              >
                {copied ? (
                  <>
                    <Check className="size-3.5 text-emerald-400" /> Copied
                  </>
                ) : (
                  <>
                    <Copy className="size-3.5" /> Copy
                  </>
                )}
              </button>
            }
          >
            <pre className="rounded-md bg-black/50 border border-white/8 p-4 overflow-x-auto text-[12.5px] font-mono leading-relaxed text-foreground/90">
              {snippet}
            </pre>
            <div className="mt-4 grid sm:grid-cols-3 gap-3">
              <Tip n="1" title="Paste the snippet" body="In your <head> or app entrypoint." />
              <Tip n="2" title="Deploy" body="The SDK will start sending events on first page load." />
              <Tip n="3" title="Verify" body="Open Analytics to see your first event in real time." />
            </div>
          </Panel>
        </div>
      )}
    </div>
  );
}

function Tip({ n, title, body }: { n: string; title: string; body: string }) {
  return (
    <div className="rounded-lg border border-white/8 bg-white/[0.02] p-3">
      <div className="text-[10px] font-mono uppercase tracking-widest text-primary">step {n}</div>
      <div className="text-[13px] font-medium mt-0.5">{title}</div>
      <div className="text-[11.5px] text-muted">{body}</div>
    </div>
  );
}

function buildSnippet(fw: FW, key: string): string {
  if (fw === "html") {
    return `<script>
  window.__OBSERVE_ID = '${key}';
  window.__OBSERVE_ENDPOINT = 'https://observejs.lovable.app/api/public/ingest';
</script>
<script async src="https://observejs.lovable.app/observe.js"></script>`;
  }
  if (fw === "react") {
    return `// main.tsx
import { Observe } from "@observejs/browser";

Observe.init({
  apiKey: "${key}",
  apiUrl: "https://observejs.lovable.app/api/public",
});`;
  }
  if (fw === "next") {
    return `// 1. Install
//    npm install @observejs/nextjs @observejs/browser @observejs/plugin-auto-track
//
// 2. Add to .env.local
//    NEXT_PUBLIC_OBSERVE_API_KEY=${key}
//
// 3. app/layout.tsx
import { ObserveProvider } from "@observejs/nextjs";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <ObserveProvider
          apiKey={process.env.NEXT_PUBLIC_OBSERVE_API_KEY!}
          apiUrl="https://observejs.lovable.app/api/public"
        >
          {children}
        </ObserveProvider>
      </body>
    </html>
  );
}`;
  }
  return `// main.ts
import { Observe } from "@observejs/browser";

Observe.init({
  apiKey: "${key}",
  apiUrl: "https://observejs.lovable.app/api/public",
});`;
}
