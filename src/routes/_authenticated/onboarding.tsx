import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import observeLogo from "@/assets/observejs-logo.png.asset.json";
import { useEffect, useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Check,
  CheckCircle2,
  Code2,
  Copy,
  Globe2,
  Loader2,
  Mail,
  Plus,
  Radar,
  Rocket,
  ShieldCheck,
  Sparkles,
  Users,
  X,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { createWorkspace } from "@/lib/workspace.functions";
import { createInvitation } from "@/lib/team.functions";
import { createSite, getRecentEvents, getUserTeams } from "@/lib/dashboard.functions";
import { useActiveWorkspaceId } from "@/components/workspace/shell";

export const Route = createFileRoute("/_authenticated/onboarding")({
  head: () => ({
    meta: [
      { title: "Get started — Observe.js" },
      { name: "description", content: "Set up your Observe workspace in minutes." },
    ],
  }),
  component: OnboardingPage,
});

const STEPS = [
  { key: "workspace", label: "Workspace", icon: Building2 },
  { key: "team", label: "Invite team", icon: Users },
  { key: "project", label: "Project", icon: Globe2 },
  { key: "install", label: "Install SDK", icon: Code2 },
  { key: "verify", label: "Verify", icon: ShieldCheck },
  { key: "live", label: "Live events", icon: Radar },
] as const;

type StepKey = (typeof STEPS)[number]["key"];

function OnboardingPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [, setActive] = useActiveWorkspaceId();
  const { data: existingTeams } = useQuery({
    queryKey: ["teams"],
    queryFn: () => getUserTeams(),
  });

  const [step, setStep] = useState<StepKey>("workspace");
  const [workspaceId, setWorkspaceId] = useState<string | null>(null);
  const [workspaceName, setWorkspaceName] = useState("");
  const [siteId, setSiteId] = useState<string | null>(null);
  const [trackingKey, setTrackingKey] = useState<string | null>(null);

  // Prefill with first existing team if the user already has one (e.g. auto-created on signup)
  useEffect(() => {
    if (!workspaceId && existingTeams && existingTeams.length > 0) {
      const t = existingTeams[0];
      setWorkspaceId(t.id);
      setWorkspaceName(t.name);
    }
  }, [existingTeams, workspaceId]);

  const idx = STEPS.findIndex((s) => s.key === step);

  function go(next: StepKey) {
    setStep(next);
    if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function finish() {
    if (workspaceId) setActive(workspaceId);
    queryClient.invalidateQueries({ queryKey: ["teams"] });
    navigate({ to: "/workspace" });
  }

  return (
    <div className="relative min-h-screen bg-background text-foreground overflow-x-hidden">
      <div aria-hidden className="pointer-events-none fixed inset-0 -z-10">
        <div className="absolute inset-0 grid-lines grid-fade opacity-60" />
        <div className="absolute -top-[20%] left-1/2 -translate-x-1/2 h-[60vh] w-[80vh] rounded-full bg-primary/[0.10] blur-[140px]" />
      </div>

      {/* Top bar */}
      <header className="h-14 px-5 sm:px-8 border-b border-white/8 bg-black/40 backdrop-blur-xl flex items-center justify-between">
        <Link to="/" className="inline-flex items-center" aria-label="Observe.js home">
          <img src={observeLogo.url} alt="Observe.js" className="h-6 w-auto drop-shadow-[0_0_10px_rgba(139,92,246,0.35)]" />
        </Link>
        <button
          onClick={finish}
          className="text-[12px] text-muted hover:text-foreground inline-flex items-center gap-1"
          title="Skip onboarding"
        >
          Skip <X className="size-3.5" />
        </button>
      </header>

      <div className="max-w-5xl mx-auto px-5 sm:px-8 py-8 sm:py-12">
        <Stepper currentIdx={idx} />

        <div className="mt-8 rounded-2xl border border-white/10 bg-[#0A0A0A]/70 backdrop-blur-xl shadow-elevated overflow-hidden">
          <div className="p-6 sm:p-10">
            {step === "workspace" && (
              <WorkspaceStep
                initialName={workspaceName}
                existingId={workspaceId}
                onDone={(id, name) => {
                  setWorkspaceId(id);
                  setWorkspaceName(name);
                  setActive(id);
                  go("team");
                }}
              />
            )}

            {step === "team" && workspaceId && (
              <TeamStep
                workspaceId={workspaceId}
                onBack={() => go("workspace")}
                onNext={() => go("project")}
              />
            )}

            {step === "project" && workspaceId && (
              <ProjectStep
                workspaceId={workspaceId}
                onBack={() => go("team")}
                onDone={(s, key) => {
                  setSiteId(s);
                  setTrackingKey(key);
                  go("install");
                }}
              />
            )}

            {step === "install" && trackingKey && (
              <InstallStep
                trackingKey={trackingKey}
                onBack={() => go("project")}
                onNext={() => go("verify")}
              />
            )}

            {step === "verify" && siteId && trackingKey && (
              <VerifyStep
                siteId={siteId}
                onBack={() => go("install")}
                onArrived={() => go("live")}
              />
            )}

            {step === "live" && (
              <LiveStep onFinish={finish} />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------- Stepper -------------------------------- */

function Stepper({ currentIdx }: { currentIdx: number }) {
  return (
    <ol className="flex items-center w-full overflow-x-auto pb-1">
      {STEPS.map((s, i) => {
        const Icon = s.icon;
        const done = i < currentIdx;
        const active = i === currentIdx;
        return (
          <li key={s.key} className="flex items-center min-w-fit flex-1">
            <div className="flex items-center gap-2 min-w-fit">
              <span
                className={
                  "grid place-items-center size-7 rounded-full border transition-all " +
                  (done
                    ? "bg-primary border-primary text-primary-foreground shadow-[0_0_18px_-4px_rgba(99,102,241,0.7)]"
                    : active
                    ? "bg-primary/15 border-primary text-primary"
                    : "bg-white/[0.025] border-white/10 text-muted")
                }
              >
                {done ? <Check className="size-3.5" /> : <Icon className="size-3.5" />}
              </span>
              <span
                className={
                  "text-[12px] font-medium hidden sm:inline " +
                  (active ? "text-foreground" : done ? "text-foreground/70" : "text-muted")
                }
              >
                {s.label}
              </span>
            </div>
            {i < STEPS.length - 1 && (
              <span
                className={
                  "mx-2 sm:mx-3 h-px flex-1 transition-colors " +
                  (i < currentIdx ? "bg-primary/60" : "bg-white/10")
                }
              />
            )}
          </li>
        );
      })}
    </ol>
  );
}

/* ---------------------------- Step containers --------------------------- */

function StepHeader({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description: string;
}) {
  return (
    <div className="mb-7">
      <div className="text-[10px] uppercase tracking-[0.18em] text-primary font-mono mb-2">
        {eyebrow}
      </div>
      <h1 className="text-[26px] sm:text-[30px] leading-tight font-semibold tracking-tight">
        {title}
      </h1>
      <p className="mt-2 text-[14px] text-muted max-w-2xl">{description}</p>
    </div>
  );
}

function NavRow({
  onBack,
  onNext,
  nextLabel = "Continue",
  nextDisabled,
  loading,
  skip,
}: {
  onBack?: () => void;
  onNext?: () => void;
  nextLabel?: string;
  nextDisabled?: boolean;
  loading?: boolean;
  skip?: { label: string; onClick: () => void };
}) {
  return (
    <div className="mt-8 flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-3">
      {onBack ? (
        <button
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-[13px] text-muted hover:text-foreground"
        >
          <ArrowLeft className="size-3.5" /> Back
        </button>
      ) : (
        <span />
      )}
      <div className="flex items-center gap-2">
        {skip && (
          <button
            onClick={skip.onClick}
            className="text-[13px] text-muted hover:text-foreground"
          >
            {skip.label}
          </button>
        )}
        {onNext && (
          <button
            onClick={onNext}
            disabled={nextDisabled || loading}
            className="inline-flex items-center gap-1.5 h-10 px-4 rounded-md bg-gradient-to-b from-primary to-[#4f46e5] text-primary-foreground text-[13px] font-semibold shadow-[0_1px_0_0_rgba(255,255,255,0.18)_inset,0_8px_24px_-8px_rgba(99,102,241,0.6)] hover:brightness-110 disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {loading && <Loader2 className="size-3.5 animate-spin" />}
            {nextLabel} <ArrowRight className="size-3.5" />
          </button>
        )}
      </div>
    </div>
  );
}

/* ------------------------------ 1. Workspace ----------------------------- */

function WorkspaceStep({
  initialName,
  existingId,
  onDone,
}: {
  initialName: string;
  existingId: string | null;
  onDone: (id: string, name: string) => void;
}) {
  const [name, setName] = useState(initialName);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const create = useServerFn(createWorkspace);

  async function handleNext() {
    if (existingId && name === initialName) {
      onDone(existingId, name);
      return;
    }
    if (!name.trim()) return;
    setLoading(true);
    setErr(null);
    try {
      const ws = await create({ data: { name } });
      onDone(ws.id, ws.name);
    } catch (e: any) {
      setErr(e.message ?? "Could not create workspace.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <StepHeader
        eyebrow="Step 1 of 6"
        title="Name your workspace"
        description="A workspace is the home for your projects, team, billing, and tracking keys."
      />
      <div className="max-w-lg space-y-4">
        <label className="block">
          <span className="text-[12px] font-medium mb-1.5 block">Workspace name</span>
          <input
            autoFocus
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Acme Inc."
            className="w-full h-11 rounded-md border border-white/10 bg-white/[0.025] px-3.5 text-[14px] focus:outline-none focus:ring-3 focus:ring-primary/25 focus:border-primary/60"
          />
        </label>
        {err && (
          <p className="text-[12.5px] text-destructive">{err}</p>
        )}
        <p className="text-[12px] text-muted">
          You can change this any time in workspace settings.
        </p>
      </div>
      <NavRow onNext={handleNext} loading={loading} nextDisabled={!name.trim()} />
    </>
  );
}

/* -------------------------------- 2. Team -------------------------------- */

function TeamStep({
  workspaceId,
  onBack,
  onNext,
}: {
  workspaceId: string;
  onBack: () => void;
  onNext: () => void;
}) {
  const [rows, setRows] = useState<Array<{ email: string; role: "admin" | "viewer" }>>([
    { email: "", role: "viewer" },
    { email: "", role: "viewer" },
  ]);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState<number | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const create = useServerFn(createInvitation);

  function update(i: number, patch: Partial<(typeof rows)[number]>) {
    setRows((prev) => prev.map((r, idx) => (i === idx ? { ...r, ...patch } : r)));
  }

  async function sendInvites() {
    const valid = rows.filter((r) => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(r.email));
    if (valid.length === 0) {
      onNext();
      return;
    }
    setSending(true);
    setErr(null);
    try {
      let n = 0;
      for (const r of valid) {
        await create({ data: { teamId: workspaceId, email: r.email, role: r.role } });
        n++;
      }
      setSent(n);
      setTimeout(onNext, 700);
    } catch (e: any) {
      setErr(e.message ?? "Could not send invites.");
    } finally {
      setSending(false);
    }
  }

  return (
    <>
      <StepHeader
        eyebrow="Step 2 of 6"
        title="Invite your team"
        description="Add anyone who'll dig into dashboards, replays, or errors. You can do this later too."
      />

      <div className="max-w-xl space-y-2.5">
        {rows.map((r, i) => (
          <div key={i} className="grid grid-cols-[1fr_120px_auto] gap-2">
            <div className="relative">
              <Mail className="size-3.5 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                value={r.email}
                onChange={(e) => update(i, { email: e.target.value })}
                placeholder={`teammate${i + 1}@company.com`}
                className="w-full h-10 rounded-md border border-white/10 bg-white/[0.025] pl-9 pr-3 text-[13.5px] focus:outline-none focus:ring-3 focus:ring-primary/25 focus:border-primary/60"
              />
            </div>
            <select
              value={r.role}
              onChange={(e) => update(i, { role: e.target.value as "admin" | "viewer" })}
              className="h-10 rounded-md border border-white/10 bg-white/[0.025] px-2 text-[13px]"
            >
              <option value="viewer">Viewer</option>
              <option value="admin">Admin</option>
            </select>
            <button
              onClick={() => setRows((prev) => prev.filter((_, idx) => idx !== i))}
              className="grid place-items-center size-10 rounded-md text-muted hover:text-destructive hover:bg-destructive/10"
              disabled={rows.length === 1}
              aria-label="Remove row"
            >
              <X className="size-3.5" />
            </button>
          </div>
        ))}
        <button
          onClick={() => setRows((prev) => [...prev, { email: "", role: "viewer" }])}
          className="inline-flex items-center gap-1.5 text-[12.5px] text-muted hover:text-foreground"
        >
          <Plus className="size-3.5" /> Add another
        </button>
        {err && <p className="text-[12.5px] text-destructive mt-2">{err}</p>}
        {sent !== null && (
          <p className="text-[12.5px] text-emerald-400 mt-2 inline-flex items-center gap-1.5">
            <CheckCircle2 className="size-3.5" /> Sent {sent} invitation{sent === 1 ? "" : "s"}.
          </p>
        )}
      </div>

      <NavRow
        onBack={onBack}
        onNext={sendInvites}
        loading={sending}
        nextLabel={rows.some((r) => r.email) ? "Send & continue" : "Skip for now"}
        skip={
          rows.some((r) => r.email)
            ? { label: "Skip", onClick: onNext }
            : undefined
        }
      />
    </>
  );
}

/* ------------------------------- 3. Project ------------------------------ */

function ProjectStep({
  workspaceId,
  onBack,
  onDone,
}: {
  workspaceId: string;
  onBack: () => void;
  onDone: (siteId: string, trackingKey: string) => void;
}) {
  const [name, setName] = useState("");
  const [domain, setDomain] = useState("");
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const create = useServerFn(createSite);

  async function next() {
    if (!name || !domain) return;
    setLoading(true);
    setErr(null);
    try {
      const site = await create({ data: { teamId: workspaceId, name, domain } });
      onDone(site.id, site.tracking_key);
    } catch (e: any) {
      setErr(e.message ?? "Could not create project.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <StepHeader
        eyebrow="Step 3 of 6"
        title="Create your first project"
        description="A project is one site or app that sends events to Observe."
      />
      <div className="grid sm:grid-cols-2 gap-4 max-w-2xl">
        <label className="block">
          <span className="text-[12px] font-medium mb-1.5 block">Project name</span>
          <input
            autoFocus
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Acme web"
            className="w-full h-11 rounded-md border border-white/10 bg-white/[0.025] px-3.5 text-[14px] focus:outline-none focus:ring-3 focus:ring-primary/25 focus:border-primary/60"
          />
        </label>
        <label className="block">
          <span className="text-[12px] font-medium mb-1.5 block">Production domain</span>
          <input
            value={domain}
            onChange={(e) => setDomain(e.target.value)}
            placeholder="acme.com"
            className="w-full h-11 rounded-md border border-white/10 bg-white/[0.025] px-3.5 text-[14px] font-mono focus:outline-none focus:ring-3 focus:ring-primary/25 focus:border-primary/60"
          />
        </label>
      </div>
      {err && <p className="mt-3 text-[12.5px] text-destructive">{err}</p>}
      <NavRow
        onBack={onBack}
        onNext={next}
        loading={loading}
        nextDisabled={!name || !domain}
        nextLabel="Create project"
      />
    </>
  );
}

/* ------------------------------ 4. Install ------------------------------ */

function InstallStep({
  trackingKey,
  onBack,
  onNext,
}: {
  trackingKey: string;
  onBack: () => void;
  onNext: () => void;
}) {
  const [fw, setFw] = useState<"html" | "react" | "next" | "vue">("html");
  const [copied, setCopied] = useState(false);

  const snippet = useMemo(() => {
    if (fw === "html") {
      return `<script>\n  window.__OBSERVE_ID = '${trackingKey}';\n  window.__OBSERVE_ENDPOINT = 'https://observejs.lovable.app/api/public/ingest';\n</script>\n<script async src="https://observejs.lovable.app/observe.js"></script>`;
    }
    if (fw === "next") {
      return `// app/layout.tsx\nimport Script from "next/script";\n\nexport default function RootLayout({ children }) {\n  return (\n    <html><head>\n      <Script id="observe-config" strategy="beforeInteractive">{\`\n        window.__OBSERVE_ID = '${trackingKey}';\n        window.__OBSERVE_ENDPOINT = 'https://observejs.lovable.app/api/public/ingest';\n      \`}</Script>\n      <Script src="https://observejs.lovable.app/observe.js" strategy="afterInteractive" />\n    </head><body>{children}</body></html>\n  );\n}`;
    }
    return `import { Observe } from "@observejs/browser";\n\nObserve.init({\n  apiKey: "${trackingKey}",\n  apiUrl: "https://observejs.lovable.app/api/public",\n});`;
  }, [fw, trackingKey]);

  async function copy() {
    await navigator.clipboard.writeText(snippet);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <>
      <StepHeader
        eyebrow="Step 4 of 6"
        title="Install the SDK"
        description="Drop this snippet into your app. Events will start flowing within seconds of the next page load."
      />
      <div className="flex flex-wrap items-center gap-2 mb-3">
        {(["html", "react", "next", "vue"] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFw(f)}
            className={
              "rounded-md px-3 py-1.5 text-[12.5px] font-medium border " +
              (fw === f
                ? "border-primary/50 bg-primary/15 text-foreground"
                : "border-white/10 bg-white/[0.025] text-muted hover:text-foreground")
            }
          >
            {f === "html" ? "HTML" : f === "next" ? "Next.js" : f[0].toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      <div className="relative rounded-lg border border-white/8 bg-black/60 overflow-hidden">
        <div className="flex items-center justify-between px-3 py-2 border-b border-white/8 bg-white/[0.02]">
          <span className="font-mono text-[10px] uppercase tracking-widest text-muted">
            {fw === "html" ? "index.html" : fw === "next" ? "app/layout.tsx" : "main.tsx"}
          </span>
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
        </div>
        <pre className="p-4 text-[12.5px] font-mono leading-relaxed text-foreground/90 overflow-x-auto">
          {snippet}
        </pre>
      </div>

      <p className="mt-4 text-[12px] text-muted">
        <Sparkles className="inline size-3.5 text-primary mr-1" />
        Your tracking key{" "}
        <code className="font-mono text-foreground">{trackingKey}</code> is pre-filled.
      </p>

      <NavRow onBack={onBack} onNext={onNext} nextLabel="I've installed it" />
    </>
  );
}

/* ------------------------------- 5. Verify ------------------------------ */

function VerifyStep({
  siteId,
  onBack,
  onArrived,
}: {
  siteId: string;
  onBack: () => void;
  onArrived: () => void;
}) {
  const { data: events } = useQuery({
    queryKey: ["onboarding-events", siteId],
    queryFn: () => getRecentEvents({ data: { siteId, limit: 1 } }),
    refetchInterval: (q) => ((q.state.data as any[] | undefined)?.length ? false : 3000),
    refetchIntervalInBackground: false,
  });
  const arrived = (events?.length ?? 0) > 0;

  useEffect(() => {
    if (arrived) {
      const id = setTimeout(onArrived, 900);
      return () => clearTimeout(id);
    }
  }, [arrived, onArrived]);

  return (
    <>
      <StepHeader
        eyebrow="Step 5 of 6"
        title={arrived ? "First event received" : "Waiting for your first event"}
        description={
          arrived
            ? "We're seeing data from your project. Let's open your live event stream."
            : "Open any page on your site that has the snippet installed. We check every few seconds."
        }
      />
      <div className="rounded-xl border border-white/10 bg-white/[0.02] p-6 max-w-xl">
        {arrived ? (
          <div className="flex items-start gap-3">
            <div className="grid place-items-center size-9 rounded-lg bg-emerald-500/15 text-emerald-400 shrink-0">
              <CheckCircle2 className="size-4" />
            </div>
            <div>
              <div className="text-[14px] font-medium">Connected</div>
              <div className="text-[12.5px] text-muted">
                Your SDK is sending events. Taking you to live mode…
              </div>
            </div>
          </div>
        ) : (
          <div className="flex items-start gap-3">
            <div className="grid place-items-center size-9 rounded-lg bg-primary/15 text-primary shrink-0">
              <Loader2 className="size-4 animate-spin" />
            </div>
            <div>
              <div className="text-[14px] font-medium">Listening for events…</div>
              <div className="text-[12.5px] text-muted">
                Reload the page where you installed the snippet — your event will appear here.
              </div>
            </div>
          </div>
        )}
      </div>
      <NavRow
        onBack={onBack}
        onNext={onArrived}
        nextLabel={arrived ? "Continue" : "Skip"}
      />
    </>
  );
}

/* -------------------------------- 6. Live ------------------------------- */

function LiveStep({ onFinish }: { onFinish: () => void }) {
  const [email, setEmail] = useState("");
  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setEmail(data.user?.email ?? ""));
  }, []);

  return (
    <>
      <StepHeader
        eyebrow="Step 6 of 6"
        title="You're live"
        description="Your workspace is set up. Open the dashboard to watch sessions land in real time."
      />
      <div className="rounded-xl border border-white/10 bg-gradient-to-b from-primary/[0.08] to-transparent p-6 max-w-xl">
        <div className="flex items-start gap-3">
          <div className="grid place-items-center size-10 rounded-lg bg-primary text-primary-foreground shadow-[0_0_22px_-4px_rgba(99,102,241,0.7)] shrink-0">
            <Rocket className="size-5" />
          </div>
          <div>
            <div className="text-[15px] font-semibold">Welcome aboard{email ? `, ${email.split("@")[0]}` : ""}.</div>
            <div className="text-[12.5px] text-muted mt-1">
              We'll keep your workspace ready, and we'll let you know if anything starts misbehaving.
            </div>
            <ul className="mt-4 grid sm:grid-cols-2 gap-2">
              <Bullet>Watch real-time sessions and errors</Bullet>
              <Bullet>Invite teammates from Workspace → Members</Bullet>
              <Bullet>Add another project any time</Bullet>
              <Bullet>Configure alerts in Notifications</Bullet>
            </ul>
          </div>
        </div>
      </div>
      <div className="mt-8 flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-3">
        <Link
          to="/workspace"
          onClick={onFinish}
          className="text-[13px] text-muted hover:text-foreground"
        >
          Go to workspace
        </Link>
        <button
          onClick={onFinish}
          className="inline-flex items-center gap-1.5 h-10 px-4 rounded-md bg-gradient-to-b from-primary to-[#4f46e5] text-primary-foreground text-[13px] font-semibold shadow-[0_1px_0_0_rgba(255,255,255,0.18)_inset,0_8px_24px_-8px_rgba(99,102,241,0.6)] hover:brightness-110"
        >
          Open dashboard <ArrowRight className="size-3.5" />
        </button>
      </div>
    </>
  );
}

function Bullet({ children }: { children: React.ReactNode }) {
  return (
    <li className="flex items-start gap-2 text-[12.5px] text-foreground/85">
      <span className="mt-1.5 size-1 rounded-full bg-primary shrink-0" /> {children}
    </li>
  );
}
