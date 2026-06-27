import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { AdminShell } from "@/components/dashboard/admin-shell";
import {
  ArrowRight,
  ChevronDown,
  Compass,
  Filter,
  GitBranch,
  GitCompare,
  LineChart,
  MousePointerClick,
  Percent,
  TrendingDown,
  TrendingUp,
  Users,
} from "lucide-react";

export const Route = createFileRoute("/_authenticated/journey")({
  head: () => ({
    meta: [
      { title: "User Journey — Observe" },
      {
        name: "description",
        content:
          "Visualize the entire customer journey with funnels, retention cohorts, drop-off analysis and segment comparison.",
      },
    ],
  }),
  component: JourneyPage,
});

/* ============================ Mock data ============================ */

type Segment = "all" | "new" | "returning" | "paid" | "mobile";

const SEGMENTS: { id: Segment; label: string; users: number }[] = [
  { id: "all", label: "All users", users: 24820 },
  { id: "new", label: "New users", users: 13412 },
  { id: "returning", label: "Returning", users: 11408 },
  { id: "paid", label: "Paid acquisition", users: 6210 },
  { id: "mobile", label: "Mobile", users: 9876 },
];

const TIMELINE_STEPS = [
  { label: "Landing", users: 24820, kind: "page" },
  { label: "Pricing", users: 12104, kind: "page" },
  { label: "Signup", users: 6420, kind: "form" },
  { label: "Email verify", users: 5103, kind: "email" },
  { label: "Onboarding", users: 4882, kind: "flow" },
  { label: "First project", users: 4011, kind: "action" },
  { label: "Install SDK", users: 2645, kind: "action" },
  { label: "First event", users: 2218, kind: "event" },
  { label: "Upgrade", users: 612, kind: "revenue" },
];

const SIGNUP_FUNNEL = [
  { step: "Visit /signup", users: 9820, reasons: [] as string[] },
  { step: "Fill email", users: 6210, reasons: ["Bounce — slow LCP", "Closed tab"] },
  { step: "Fill password", users: 5340, reasons: ["Password strength UI confusion"] },
  { step: "Verify email", users: 4188, reasons: ["Email in spam", "Token expired"] },
  { step: "Complete profile", users: 3712, reasons: ["Required field overload"] },
  { step: "Activated", users: 3104, reasons: ["No clear next step"] },
];

const CHECKOUT_FUNNEL = [
  { step: "View pricing", users: 12104, reasons: [] as string[] },
  { step: "Select plan", users: 4220, reasons: ["Price anchor too high"] },
  { step: "Open checkout", users: 3188, reasons: ["Required signup before checkout"] },
  { step: "Enter card", users: 2014, reasons: ["No Apple Pay / Link"] },
  { step: "3DS challenge", users: 1620, reasons: ["3DS popup blocked"] },
  { step: "Purchased", users: 1402, reasons: ["Card declined", "Coupon invalid"] },
];

const RETENTION = [
  // rows = cohorts (weeks), cols = W0..W7
  { cohort: "Jun 02", size: 1240, weeks: [100, 64, 48, 38, 32, 28, 25, 22] },
  { cohort: "Jun 09", size: 1408, weeks: [100, 68, 51, 41, 34, 30, 27, null] },
  { cohort: "Jun 16", size: 1612, weeks: [100, 70, 54, 43, 36, 31, null, null] },
  { cohort: "Jun 23", size: 1480, weeks: [100, 72, 56, 45, 37, null, null, null] },
  { cohort: "Jun 30", size: 1690, weeks: [100, 74, 58, 47, null, null, null, null] },
  { cohort: "Jul 07", size: 1820, weeks: [100, 76, 60, null, null, null, null, null] },
  { cohort: "Jul 14", size: 1755, weeks: [100, 78, null, null, null, null, null, null] },
  { cohort: "Jul 21", size: 1902, weeks: [100, null, null, null, null, null, null, null] },
];

const FEATURES = [
  { name: "Live event stream", adopted: 0.82, weekly: 0.61, power: 0.34 },
  { name: "Session replay", adopted: 0.74, weekly: 0.48, power: 0.21 },
  { name: "Funnels", adopted: 0.58, weekly: 0.31, power: 0.14 },
  { name: "Alerts", adopted: 0.42, weekly: 0.22, power: 0.09 },
  { name: "API keys", adopted: 0.88, weekly: 0.12, power: 0.05 },
  { name: "Team invites", adopted: 0.31, weekly: 0.08, power: 0.03 },
  { name: "SDK install", adopted: 0.94, weekly: 0.04, power: 0.02 },
];

const COMPARISON_A = [
  { step: "Visit", users: 100 },
  { step: "Signup", users: 64 },
  { step: "Activate", users: 41 },
  { step: "Convert", users: 18 },
  { step: "Retain", users: 12 },
];
const COMPARISON_B = [
  { step: "Visit", users: 100 },
  { step: "Signup", users: 48 },
  { step: "Activate", users: 22 },
  { step: "Convert", users: 8 },
  { step: "Retain", users: 5 },
];

/* ============================ Page ============================ */

function JourneyPage() {
  const [segment, setSegment] = useState<Segment>("all");
  const [range, setRange] = useState<"7d" | "30d" | "90d">("30d");
  const seg = SEGMENTS.find((s) => s.id === segment)!;

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 -z-10"
        style={{
          background:
            "radial-gradient(900px 480px at 12% 0%, rgba(99,102,241,0.10), transparent 60%), radial-gradient(700px 360px at 90% 0%, rgba(244,114,182,0.06), transparent 60%)",
        }}
      />

      <Header
        segment={segment}
        setSegment={setSegment}
        range={range}
        setRange={setRange}
        seg={seg}
      />

      <main className="mx-auto max-w-[1500px] px-6 py-6 space-y-6">
        <OverviewStrip />
        <TimelineSection />

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
          <FunnelCard
            title="Signup funnel"
            subtitle="Anonymous → Activated"
            icon={<Users className="size-3.5 text-emerald-400" />}
            steps={SIGNUP_FUNNEL}
            tone="emerald"
          />
          <FunnelCard
            title="Checkout funnel"
            subtitle="Pricing → Purchased"
            icon={<Percent className="size-3.5 text-amber-400" />}
            steps={CHECKOUT_FUNNEL}
            tone="amber"
          />
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-[1.4fr_1fr] gap-4">
          <RetentionCard />
          <DropoffCard />
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-[1fr_1fr] gap-4">
          <FeatureAdoptionCard />
          <ComparisonCard />
        </div>
      </main>
    </div>
  );
}

/* ============================ Header ============================ */

function Header({
  segment,
  setSegment,
  range,
  setRange,
  seg,
}: {
  segment: Segment;
  setSegment: (s: Segment) => void;
  range: "7d" | "30d" | "90d";
  setRange: (r: "7d" | "30d" | "90d") => void;
  seg: (typeof SEGMENTS)[number];
}) {
  const [segOpen, setSegOpen] = useState(false);
  return (
    <header className="sticky top-0 z-20 border-b border-white/8 bg-black/60 backdrop-blur-xl">
      <div className="mx-auto max-w-[1500px] px-6 h-14 flex items-center gap-3">
        <span className="grid place-items-center size-7 rounded-md border border-white/10 bg-white/[0.03]">
          <Compass className="size-3.5 text-primary" />
        </span>
        <div className="min-w-0">
          <div className="text-[13px] font-semibold leading-none">User Journey</div>
          <div className="text-[10.5px] text-muted font-mono mt-1">
            {seg.users.toLocaleString()} users · {range}
          </div>
        </div>

        <div className="flex-1" />

        {/* segment */}
        <div className="relative">
          <button
            onClick={() => setSegOpen((v) => !v)}
            className="inline-flex items-center gap-2 rounded-md border border-white/10 bg-white/[0.025] hover:bg-white/[0.05] px-2.5 h-8 text-[12px]"
          >
            <Filter className="size-3.5 text-muted" />
            <span className="text-muted">Segment</span>
            <span className="font-medium">{seg.label}</span>
            <ChevronDown className="size-3.5 text-muted" />
          </button>
          {segOpen && (
            <>
              <div
                className="fixed inset-0 z-30"
                onClick={() => setSegOpen(false)}
              />
              <div className="absolute right-0 mt-1.5 z-40 w-[240px] rounded-lg border border-white/10 bg-[#0B0B10]/95 backdrop-blur-xl shadow-elevated p-1">
                {SEGMENTS.map((s) => (
                  <button
                    key={s.id}
                    onClick={() => {
                      setSegment(s.id);
                      setSegOpen(false);
                    }}
                    className={
                      "w-full text-left px-2.5 py-1.5 rounded-md text-[12px] flex items-center justify-between hover:bg-white/[0.05] " +
                      (s.id === segment ? "bg-white/[0.04]" : "")
                    }
                  >
                    <span>{s.label}</span>
                    <span className="font-mono text-[10.5px] text-muted">
                      {s.users.toLocaleString()}
                    </span>
                  </button>
                ))}
              </div>
            </>
          )}
        </div>

        {/* range pill */}
        <div className="inline-flex items-center rounded-md border border-white/10 bg-white/[0.025] p-0.5 text-[11.5px] font-mono">
          {(["7d", "30d", "90d"] as const).map((r) => (
            <button
              key={r}
              onClick={() => setRange(r)}
              className={
                "px-2 h-7 rounded " +
                (range === r ? "bg-white/[0.08] text-foreground" : "text-muted hover:text-foreground")
              }
            >
              {r}
            </button>
          ))}
        </div>
      </div>
    </header>
  );
}

/* ============================ Overview strip ============================ */

function OverviewStrip() {
  const items = [
    {
      label: "Total users entered",
      value: "24,820",
      delta: "+12.4%",
      up: true,
      icon: <Users className="size-3.5 text-primary" />,
    },
    {
      label: "Overall conversion",
      value: "12.5%",
      delta: "+1.8 pts",
      up: true,
      icon: <Percent className="size-3.5 text-emerald-400" />,
    },
    {
      label: "Biggest drop-off",
      value: "Verify email",
      delta: "−68% step",
      up: false,
      icon: <TrendingDown className="size-3.5 text-rose-400" />,
    },
    {
      label: "Time to activate (p50)",
      value: "4m 12s",
      delta: "−38s",
      up: true,
      icon: <MousePointerClick className="size-3.5 text-fuchsia-400" />,
    },
  ];
  return (
    <section className="grid grid-cols-2 md:grid-cols-4 gap-3">
      {items.map((it) => (
        <div
          key={it.label}
          className="rounded-xl border border-white/8 bg-white/[0.02] p-3.5"
        >
          <div className="flex items-center justify-between text-[11px] text-muted">
            <span>{it.label}</span>
            {it.icon}
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <div className="text-[20px] font-semibold tracking-tight">
              {it.value}
            </div>
            <div
              className={
                "text-[11px] font-mono " +
                (it.up ? "text-emerald-400" : "text-rose-400")
              }
            >
              {it.up ? "▲" : "▼"} {it.delta}
            </div>
          </div>
        </div>
      ))}
    </section>
  );
}

/* ============================ Timeline ============================ */

function TimelineSection() {
  const max = TIMELINE_STEPS[0].users;
  return (
    <Panel
      title="Journey timeline"
      subtitle="End-to-end touchpoints for the selected segment"
      icon={<GitBranch className="size-3.5 text-primary" />}
    >
      <div className="overflow-x-auto -mx-4 px-4">
        <div className="min-w-[980px] grid grid-cols-9 gap-2">
          {TIMELINE_STEPS.map((s, i) => {
            const conv = (s.users / max) * 100;
            const prev = i > 0 ? TIMELINE_STEPS[i - 1].users : s.users;
            const stepConv = (s.users / prev) * 100;
            const drop = prev - s.users;
            return (
              <div key={s.label} className="relative">
                <div className="rounded-lg border border-white/8 bg-white/[0.02] p-3 h-full">
                  <div className="flex items-center gap-1.5 text-[10.5px] font-mono text-muted uppercase tracking-wide">
                    <span
                      className={
                        "size-1.5 rounded-full " +
                        (i === TIMELINE_STEPS.length - 1
                          ? "bg-emerald-400"
                          : "bg-primary")
                      }
                    />
                    Step {i + 1}
                  </div>
                  <div className="mt-1.5 text-[12.5px] font-medium leading-tight">
                    {s.label}
                  </div>
                  <div className="mt-1.5 text-[15px] font-semibold font-mono">
                    {s.users.toLocaleString()}
                  </div>
                  <div className="mt-2 h-1 rounded-full bg-white/5 overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-primary to-fuchsia-500"
                      style={{ width: `${conv}%` }}
                    />
                  </div>
                  <div className="mt-1.5 flex items-center justify-between text-[10.5px] font-mono">
                    <span className="text-muted">{conv.toFixed(1)}%</span>
                    {i > 0 && (
                      <span
                        className={
                          stepConv >= 70
                            ? "text-emerald-400"
                            : stepConv >= 40
                            ? "text-amber-400"
                            : "text-rose-400"
                        }
                      >
                        {stepConv.toFixed(0)}% step
                      </span>
                    )}
                  </div>
                  {i > 0 && drop > 0 && (
                    <div className="mt-1 text-[10px] text-rose-400/80">
                      −{drop.toLocaleString()} dropped
                    </div>
                  )}
                </div>
                {i < TIMELINE_STEPS.length - 1 && (
                  <ArrowRight className="hidden md:block absolute -right-2 top-1/2 -translate-y-1/2 size-3 text-white/20" />
                )}
              </div>
            );
          })}
        </div>
      </div>
    </Panel>
  );
}

/* ============================ Funnel card ============================ */

function FunnelCard({
  title,
  subtitle,
  icon,
  steps,
  tone,
}: {
  title: string;
  subtitle: string;
  icon: React.ReactNode;
  steps: { step: string; users: number; reasons: string[] }[];
  tone: "emerald" | "amber";
}) {
  const max = steps[0].users;
  const total = steps[steps.length - 1].users;
  const overall = (total / max) * 100;
  const gradient =
    tone === "emerald"
      ? "from-emerald-400/80 to-emerald-500/30"
      : "from-amber-400/80 to-amber-500/30";

  return (
    <Panel
      title={title}
      subtitle={subtitle}
      icon={icon}
      right={
        <div className="text-[11px] font-mono text-muted">
          end-to-end{" "}
          <span
            className={
              tone === "emerald" ? "text-emerald-400" : "text-amber-400"
            }
          >
            {overall.toFixed(1)}%
          </span>
        </div>
      }
    >
      <div className="space-y-2">
        {steps.map((s, i) => {
          const pct = (s.users / max) * 100;
          const prev = i > 0 ? steps[i - 1].users : s.users;
          const stepConv = (s.users / prev) * 100;
          const drop = prev - s.users;
          return (
            <div key={s.step} className="group">
              <div className="flex items-center justify-between text-[11.5px] mb-1">
                <span className="flex items-center gap-2">
                  <span className="font-mono text-muted w-5">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="font-medium">{s.step}</span>
                </span>
                <span className="font-mono text-muted">
                  {s.users.toLocaleString()} ·{" "}
                  <span className="text-foreground">
                    {pct.toFixed(1)}%
                  </span>
                </span>
              </div>
              <div className="relative h-7 rounded-md bg-white/[0.025] border border-white/8 overflow-hidden">
                <div
                  className={
                    "absolute inset-y-0 left-0 bg-gradient-to-r " + gradient
                  }
                  style={{ width: `${pct}%` }}
                />
                {i > 0 && (
                  <div className="absolute inset-y-0 right-2 flex items-center gap-2 text-[10.5px] font-mono">
                    <span
                      className={
                        stepConv >= 70
                          ? "text-emerald-300"
                          : stepConv >= 40
                          ? "text-amber-300"
                          : "text-rose-300"
                      }
                    >
                      {stepConv.toFixed(0)}% kept
                    </span>
                    <span className="text-rose-300/80">
                      −{drop.toLocaleString()}
                    </span>
                  </div>
                )}
              </div>
              {s.reasons.length > 0 && (
                <div className="mt-1 ml-7 flex flex-wrap gap-1.5">
                  {s.reasons.map((r) => (
                    <span
                      key={r}
                      className="text-[10.5px] font-mono px-1.5 py-0.5 rounded border border-rose-500/20 bg-rose-500/5 text-rose-300/90"
                    >
                      {r}
                    </span>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </Panel>
  );
}

/* ============================ Retention ============================ */

function RetentionCard() {
  const weeks = Array.from({ length: 8 }, (_, i) => `W${i}`);
  return (
    <Panel
      title="Retention"
      subtitle="Weekly cohort retention since signup"
      icon={<LineChart className="size-3.5 text-primary" />}
    >
      <div className="overflow-x-auto -mx-2 px-2">
        <table className="w-full text-[11px] font-mono">
          <thead>
            <tr className="text-muted">
              <th className="text-left font-normal py-1.5 pr-3">Cohort</th>
              <th className="text-right font-normal pr-3">Size</th>
              {weeks.map((w) => (
                <th key={w} className="font-normal text-center w-12">
                  {w}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {RETENTION.map((row) => (
              <tr key={row.cohort} className="border-t border-white/5">
                <td className="py-1.5 pr-3 text-foreground">{row.cohort}</td>
                <td className="pr-3 text-right text-muted">
                  {row.size.toLocaleString()}
                </td>
                {row.weeks.map((v, i) => (
                  <td key={i} className="p-0.5">
                    <HeatCell value={v} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mt-3 flex items-center justify-between text-[10.5px] text-muted font-mono">
        <span>Average D7 ~ 70% · D28 ~ 38%</span>
        <div className="flex items-center gap-1.5">
          <span>low</span>
          <div className="flex">
            {[0.1, 0.25, 0.45, 0.65, 0.85].map((a) => (
              <span
                key={a}
                className="size-3 mx-px rounded-sm"
                style={{
                  background: `rgba(99,102,241,${a})`,
                  border: "1px solid rgba(255,255,255,0.06)",
                }}
              />
            ))}
          </div>
          <span>high</span>
        </div>
      </div>
    </Panel>
  );
}

function HeatCell({ value }: { value: number | null }) {
  if (value === null)
    return (
      <div className="h-7 rounded-sm border border-dashed border-white/8 bg-white/[0.01]" />
    );
  const a = 0.08 + (value / 100) * 0.85;
  const text = value >= 60 ? "text-white" : "text-white/85";
  return (
    <div
      className={
        "h-7 rounded-sm grid place-items-center text-[10.5px] " + text
      }
      style={{
        background: `rgba(99,102,241,${a})`,
        border: "1px solid rgba(255,255,255,0.06)",
      }}
    >
      {value}%
    </div>
  );
}

/* ============================ Drop-off ============================ */

function DropoffCard() {
  const rows = useMemo(
    () =>
      [
        {
          step: "Verify email",
          loss: 1215,
          pct: 19.6,
          reasons: [
            ["Email in spam folder", 0.42],
            ["Token expired", 0.27],
            ["Wrong email entered", 0.18],
            ["Other", 0.13],
          ] as [string, number][],
        },
        {
          step: "Enter card",
          loss: 1174,
          pct: 36.8,
          reasons: [
            ["No Apple Pay / Link", 0.38],
            ["Form felt unsafe", 0.24],
            ["Price reconsidered", 0.22],
            ["Other", 0.16],
          ] as [string, number][],
        },
        {
          step: "Install SDK",
          loss: 1366,
          pct: 34.1,
          reasons: [
            ["No engineer available", 0.34],
            ["Framework not documented", 0.31],
            ["CSP / CORS blocker", 0.21],
            ["Other", 0.14],
          ] as [string, number][],
        },
        {
          step: "Onboarding survey",
          loss: 470,
          pct: 8.8,
          reasons: [
            ["Too many fields", 0.51],
            ["Required company size", 0.27],
            ["Other", 0.22],
          ] as [string, number][],
        },
      ].sort((a, b) => b.loss - a.loss),
    [],
  );

  return (
    <Panel
      title="Drop-off analysis"
      subtitle="Where users leave and why"
      icon={<TrendingDown className="size-3.5 text-rose-400" />}
    >
      <div className="space-y-3">
        {rows.map((r) => (
          <div
            key={r.step}
            className="rounded-lg border border-white/8 bg-white/[0.02] p-3"
          >
            <div className="flex items-center justify-between text-[12px]">
              <span className="font-medium">{r.step}</span>
              <span className="font-mono text-rose-300">
                −{r.loss.toLocaleString()} ({r.pct}%)
              </span>
            </div>
            <div className="mt-2 flex h-2 rounded-full overflow-hidden bg-white/5">
              {r.reasons.map(([label, w], i) => (
                <div
                  key={label}
                  title={`${label} ${(w * 100).toFixed(0)}%`}
                  className="h-full"
                  style={{
                    width: `${w * 100}%`,
                    background: [
                      "rgb(244, 63, 94)",
                      "rgb(251, 146, 60)",
                      "rgb(250, 204, 21)",
                      "rgba(255,255,255,0.18)",
                    ][i],
                  }}
                />
              ))}
            </div>
            <div className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1 text-[10.5px] font-mono">
              {r.reasons.map(([label, w], i) => (
                <div key={label} className="flex items-center gap-1.5">
                  <span
                    className="size-2 rounded-sm shrink-0"
                    style={{
                      background: [
                        "rgb(244, 63, 94)",
                        "rgb(251, 146, 60)",
                        "rgb(250, 204, 21)",
                        "rgba(255,255,255,0.18)",
                      ][i],
                    }}
                  />
                  <span className="text-muted truncate">{label}</span>
                  <span className="ml-auto text-foreground">
                    {(w * 100).toFixed(0)}%
                  </span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </Panel>
  );
}

/* ============================ Feature Adoption ============================ */

function FeatureAdoptionCard() {
  return (
    <Panel
      title="Feature adoption"
      subtitle="What users actually do after activation"
      icon={<MousePointerClick className="size-3.5 text-fuchsia-400" />}
    >
      <div className="space-y-2.5">
        {FEATURES.map((f) => (
          <div key={f.name}>
            <div className="flex items-center justify-between text-[11.5px] mb-1">
              <span className="font-medium">{f.name}</span>
              <span className="font-mono text-muted">
                <span className="text-foreground">
                  {(f.adopted * 100).toFixed(0)}%
                </span>{" "}
                tried · {(f.weekly * 100).toFixed(0)}% weekly ·{" "}
                <span className="text-fuchsia-300">
                  {(f.power * 100).toFixed(0)}%
                </span>{" "}
                power
              </span>
            </div>
            <div className="relative h-3 rounded-md bg-white/[0.025] border border-white/8 overflow-hidden">
              <div
                className="absolute inset-y-0 left-0 bg-white/10"
                style={{ width: `${f.adopted * 100}%` }}
              />
              <div
                className="absolute inset-y-0 left-0 bg-primary/70"
                style={{ width: `${f.weekly * 100}%` }}
              />
              <div
                className="absolute inset-y-0 left-0 bg-fuchsia-500"
                style={{ width: `${f.power * 100}%` }}
              />
            </div>
          </div>
        ))}
      </div>
      <div className="mt-3 flex items-center gap-3 text-[10.5px] font-mono text-muted">
        <Legend color="bg-white/20" label="Ever tried" />
        <Legend color="bg-primary/70" label="Weekly active" />
        <Legend color="bg-fuchsia-500" label="Power user" />
      </div>
    </Panel>
  );
}

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className={"size-2 rounded-sm " + color} />
      {label}
    </span>
  );
}

/* ============================ Comparison ============================ */

function ComparisonCard() {
  const [a, setA] = useState<Segment>("new");
  const [b, setB] = useState<Segment>("paid");
  return (
    <Panel
      title="Journey comparison"
      subtitle="Pit two segments against each other"
      icon={<GitCompare className="size-3.5 text-primary" />}
      right={
        <div className="flex items-center gap-2 text-[11px]">
          <SegPicker value={a} onChange={setA} tone="primary" />
          <span className="text-muted">vs</span>
          <SegPicker value={b} onChange={setB} tone="fuchsia" />
        </div>
      }
    >
      <div className="space-y-3">
        {COMPARISON_A.map((row, i) => {
          const va = row.users;
          const vb = COMPARISON_B[i].users;
          const winner = va === vb ? null : va > vb ? "a" : "b";
          return (
            <div key={row.step}>
              <div className="flex items-center justify-between text-[11.5px] mb-1">
                <span className="font-medium">{row.step}</span>
                <span className="font-mono text-muted">
                  <span className="text-primary">{va}%</span> ·{" "}
                  <span className="text-fuchsia-400">{vb}%</span>
                  {winner && (
                    <span
                      className={
                        "ml-2 " +
                        (winner === "a"
                          ? "text-emerald-400"
                          : "text-rose-400")
                      }
                    >
                      {winner === "a" ? (
                        <TrendingUp className="inline size-3" />
                      ) : (
                        <TrendingDown className="inline size-3" />
                      )}{" "}
                      {Math.abs(va - vb)} pts
                    </span>
                  )}
                </span>
              </div>
              <div className="space-y-1">
                <Bar pct={va} className="bg-primary/80" />
                <Bar pct={vb} className="bg-fuchsia-500/80" />
              </div>
            </div>
          );
        })}
      </div>
    </Panel>
  );
}

function Bar({ pct, className }: { pct: number; className: string }) {
  return (
    <div className="relative h-3 rounded-md bg-white/[0.025] border border-white/8 overflow-hidden">
      <div
        className={"absolute inset-y-0 left-0 " + className}
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}

function SegPicker({
  value,
  onChange,
  tone,
}: {
  value: Segment;
  onChange: (s: Segment) => void;
  tone: "primary" | "fuchsia";
}) {
  return (
    <div className="relative">
      <select
        value={value}
        onChange={(e) => onChange(e.target.value as Segment)}
        className={
          "appearance-none rounded-md border border-white/10 bg-white/[0.03] hover:bg-white/[0.06] pl-2 pr-6 h-7 text-[11.5px] font-medium " +
          (tone === "primary" ? "text-primary" : "text-fuchsia-400")
        }
      >
        {SEGMENTS.map((s) => (
          <option key={s.id} value={s.id} className="bg-[#0B0B10] text-foreground">
            {s.label}
          </option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute right-1 top-1/2 -translate-y-1/2 size-3 text-muted" />
    </div>
  );
}

/* ============================ Panel ============================ */

function Panel({
  title,
  subtitle,
  icon,
  right,
  children,
}: {
  title: string;
  subtitle?: string;
  icon?: React.ReactNode;
  right?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-xl border border-white/8 bg-white/[0.02] backdrop-blur-xl">
      <header className="flex items-center justify-between gap-3 px-4 h-11 border-b border-white/8">
        <div className="flex items-center gap-2 min-w-0">
          {icon}
          <div className="min-w-0">
            <div className="text-[12.5px] font-semibold leading-none truncate">
              {title}
            </div>
            {subtitle && (
              <div className="text-[10.5px] text-muted mt-1 truncate">
                {subtitle}
              </div>
            )}
          </div>
        </div>
        {right}
      </header>
      <div className="p-4">{children}</div>
    </section>
  );
}
