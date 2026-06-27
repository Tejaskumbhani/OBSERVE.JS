import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { createSite, getRecentEvents } from "@/lib/dashboard.functions";
import { CodeSnippet } from "@/components/code-snippet";

type Step = 1 | 2 | 3;

export function OnboardingWizard({
  teamId,
  onComplete,
}: {
  teamId: string;
  onComplete: (siteId: string, trackingKey: string) => void;
}) {
  const [step, setStep] = useState<Step>(1);
  const [name, setName] = useState("");
  const [domain, setDomain] = useState("");
  const [siteId, setSiteId] = useState<string | null>(null);
  const [trackingKey, setTrackingKey] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const create = useServerFn(createSite);
  const queryClient = useQueryClient();

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!name || !domain) return;
    setSubmitting(true);
    setError(null);
    try {
      const site = await create({ data: { teamId, name, domain } });
      setSiteId(site.id);
      setTrackingKey(site.tracking_key);
      // Do NOT invalidate the sites query here — that would re-render the parent
      // and unmount the wizard. Parent refetches on completion.
      setStep(2);
    } catch (err: any) {
      setError(err.message ?? "Could not create site.");
    } finally {
      setSubmitting(false);
    }
  }

  const snippet = `<script>\n  window.__OBSERVE_ID = '${trackingKey ?? ""}';\n  import("/observe.js")\n</script>`;

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(snippet);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  }

  return (
    <div className="rounded-2xl border border-border bg-[#0f0f12]/40 p-8 md:p-12">
      <Stepper step={step} />

      {step === 1 && (
        <form onSubmit={handleCreate} className="mt-10 max-w-md mx-auto space-y-5">
          <div className="text-center">
            <h2 className="text-2xl font-bold">Name your site</h2>
            <p className="text-muted text-sm mt-2">
              We'll create a tracking key and snippet you can paste into your site.
            </p>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">Site name</label>
            <input
              autoFocus
              placeholder="My App"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-md border border-input bg-background px-3 py-2.5 text-sm"
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">Domain</label>
            <input
              placeholder="example.com"
              value={domain}
              onChange={(e) => setDomain(e.target.value)}
              className="w-full rounded-md border border-input bg-background px-3 py-2.5 text-sm"
            />
          </div>
          {error && <p className="text-sm text-destructive">{error}</p>}
          <button
            type="submit"
            disabled={submitting || !name || !domain}
            className="w-full rounded-md bg-primary px-4 py-2.5 text-sm font-bold text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
          >
            {submitting ? "Creating…" : "Create site"}
          </button>
        </form>
      )}

      {step === 2 && trackingKey && (
        <div className="mt-10 max-w-2xl mx-auto space-y-5">
          <div className="text-center">
            <h2 className="text-2xl font-bold">Install the snippet</h2>
            <p className="text-muted text-sm mt-2">
              Paste this just before <code className="font-mono text-foreground">&lt;/head&gt;</code> on{" "}
              <span className="text-foreground">{domain}</span>.
            </p>
          </div>
          <div className="relative">
            <CodeSnippet filename="index.html">
              <span className="text-muted">{"<script>"}</span>
              {"\n  "}
              <span className="text-primary">window</span>
              {".__OBSERVE_ID = "}
              <span className="text-amber-400">{`'${trackingKey}'`}</span>
              {";\n  "}
              <span className="text-primary">import</span>
              {"("}
              <span className="text-amber-400">{`"/observe.js"`}</span>
              {")\n"}
              <span className="text-muted">{"</script>"}</span>
            </CodeSnippet>
            <button
              onClick={handleCopy}
              className="absolute top-3 right-3 rounded-md border border-border bg-background px-3 py-1.5 text-xs font-medium hover:bg-accent"
            >
              {copied ? "Copied!" : "Copy"}
            </button>
          </div>
          <div className="flex justify-between">
            <button
              onClick={() => setStep(1)}
              className="rounded-md border border-border px-4 py-2 text-sm text-muted hover:text-foreground"
            >
              Back
            </button>
            <button
              onClick={() => setStep(3)}
              className="rounded-md bg-primary px-4 py-2 text-sm font-bold text-primary-foreground hover:bg-primary/90"
            >
              I've added it →
            </button>
          </div>
        </div>
      )}

      {step === 3 && siteId && trackingKey && (
        <WaitingStep
          siteId={siteId}
          trackingKey={trackingKey}
          onArrived={() => onComplete(siteId, trackingKey)}
          onBack={() => setStep(2)}
        />
      )}
    </div>
  );
}

function Stepper({ step }: { step: Step }) {
  const steps = ["Name site", "Install snippet", "First event"];
  return (
    <div className="flex items-center justify-center gap-2 md:gap-4">
      {steps.map((label, i) => {
        const n = (i + 1) as Step;
        const active = n === step;
        const done = n < step;
        return (
          <div key={label} className="flex items-center gap-2 md:gap-4">
            <div className="flex items-center gap-2">
              <div
                className={`h-7 w-7 rounded-full flex items-center justify-center text-xs font-bold ${
                  done
                    ? "bg-primary text-primary-foreground"
                    : active
                    ? "bg-primary/20 text-primary border border-primary"
                    : "bg-border text-muted"
                }`}
              >
                {done ? "✓" : n}
              </div>
              <span className={`text-xs md:text-sm ${active ? "text-foreground font-medium" : "text-muted"}`}>
                {label}
              </span>
            </div>
            {i < steps.length - 1 && <div className="h-px w-6 md:w-12 bg-border" />}
          </div>
        );
      })}
    </div>
  );
}

function WaitingStep({
  siteId,
  trackingKey,
  onArrived,
  onBack,
}: {
  siteId: string;
  trackingKey: string;
  onArrived: () => void;
  onBack: () => void;
}) {
  const { data: events } = useQuery({
    queryKey: ["onboarding-events", siteId],
    queryFn: () => getRecentEvents({ data: { siteId, limit: 1 } }),
    refetchInterval: (q) => ((q.state.data as any[] | undefined)?.length ? false : 3000),
    refetchIntervalInBackground: false,
  });

  const arrived = (events?.length ?? 0) > 0;

  return (
    <div className="mt-10 max-w-md mx-auto text-center space-y-6">
      {arrived ? (
        <>
          <div className="h-16 w-16 mx-auto rounded-full bg-primary/20 text-primary flex items-center justify-center text-3xl">
            ✓
          </div>
          <div>
            <h2 className="text-2xl font-bold">You're live</h2>
            <p className="text-muted text-sm mt-2">
              First event received. Loading your dashboard…
            </p>
          </div>
          <button
            onClick={onArrived}
            className="w-full rounded-md bg-primary px-4 py-2.5 text-sm font-bold text-primary-foreground hover:bg-primary/90"
          >
            Go to dashboard
          </button>
        </>
      ) : (
        <>
          <div className="h-16 w-16 mx-auto rounded-full border-2 border-primary/30 border-t-primary animate-spin" />
          <div>
            <h2 className="text-2xl font-bold">Waiting for your first event…</h2>
            <p className="text-muted text-sm mt-2">
              Load any page with the snippet installed. We'll detect it within a few seconds.
            </p>
            <p className="text-xs text-muted mt-4 font-mono">key: {trackingKey}</p>
          </div>
          <div className="flex justify-between">
            <button
              onClick={onBack}
              className="rounded-md border border-border px-4 py-2 text-sm text-muted hover:text-foreground"
            >
              Back
            </button>
            <button
              onClick={onArrived}
              className="rounded-md border border-border px-4 py-2 text-sm text-muted hover:text-foreground"
            >
              Skip for now
            </button>
          </div>
        </>
      )}
    </div>
  );
}
