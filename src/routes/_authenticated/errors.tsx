import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { AdminShell } from "@/components/dashboard/admin-shell";
import {
  AlertTriangle,
  ArrowUpRight,
  Bookmark,
  CheckCheck,
  ChevronRight,
  Chrome,
  Clock,
  Code2,
  Compass,
  Cpu,
  Filter,
  GitBranch,
  Globe,
  Layers,
  Link as LinkIcon,
  MapPin,
  Network,
  Search,
  Shield,
  Smartphone,
  Tag,
  Users,
  Zap,
} from "lucide-react";

export const Route = createFileRoute("/_authenticated/errors")({
  head: () => ({
    meta: [
      { title: "Error Monitoring — Observe" },
      {
        name: "description",
        content:
          "Grouped errors with stack traces, breadcrumbs, releases, source maps, affected users, replay and triage.",
      },
    ],
  }),
  component: ErrorsPage,
});

/* ============================ Mock data ============================ */

type Level = "fatal" | "error" | "warning";
type Status = "unresolved" | "resolved" | "ignored";
type Priority = "high" | "medium" | "low";

type ErrorGroup = {
  id: string;
  title: string;
  culprit: string;
  level: Level;
  status: Status;
  priority: Priority;
  events: number;
  users: number;
  firstSeen: string;
  lastSeen: string;
  release: string;
  env: "production" | "staging" | "development";
  assignee?: string;
  tags: string[];
  spark: number[];
};

const GROUPS: ErrorGroup[] = [
  {
    id: "OBS-1042",
    title: "TypeError: Cannot read properties of undefined (reading 'id')",
    culprit: "components/Checkout/PaymentForm.tsx in handleSubmit",
    level: "fatal",
    status: "unresolved",
    priority: "high",
    events: 4821,
    users: 1240,
    firstSeen: "2d",
    lastSeen: "3m",
    release: "web@4.12.0",
    env: "production",
    assignee: "you",
    tags: ["chrome", "ios", "checkout", "stripe"],
    spark: [4, 6, 9, 7, 12, 18, 22, 30, 28, 36, 44, 41, 52, 60, 58, 72, 68, 84, 78, 92],
  },
  {
    id: "OBS-1039",
    title: "ChunkLoadError: Loading chunk 47 failed",
    culprit: "vendor/react-router.chunk.js",
    level: "error",
    status: "unresolved",
    priority: "high",
    events: 2188,
    users: 902,
    firstSeen: "5h",
    lastSeen: "12s",
    release: "web@4.12.0",
    env: "production",
    tags: ["safari", "deploy", "stale-cache"],
    spark: [0, 0, 0, 0, 0, 0, 4, 10, 18, 32, 48, 60, 72, 88, 96, 110, 124, 132, 140, 156],
  },
  {
    id: "OBS-1031",
    title: "UnhandledPromiseRejection: 504 Gateway Timeout /api/payments",
    culprit: "lib/api/payments.ts:84 fetchPayment",
    level: "error",
    status: "unresolved",
    priority: "medium",
    events: 1456,
    users: 412,
    firstSeen: "1d",
    lastSeen: "1m",
    release: "web@4.11.8",
    env: "production",
    assignee: "marta",
    tags: ["network", "timeout", "payments"],
    spark: [12, 14, 18, 16, 22, 26, 30, 28, 34, 32, 40, 38, 46, 50, 48, 56, 60, 58, 66, 72],
  },
  {
    id: "OBS-1028",
    title: "ResizeObserver loop completed with undelivered notifications",
    culprit: "vendor/react-dom.production.min.js",
    level: "warning",
    status: "ignored",
    priority: "low",
    events: 982,
    users: 540,
    firstSeen: "8d",
    lastSeen: "30s",
    release: "web@4.11.8",
    env: "production",
    tags: ["chrome", "noise"],
    spark: [20, 22, 18, 24, 26, 22, 28, 30, 26, 32, 28, 30, 34, 30, 32, 28, 30, 32, 28, 30],
  },
  {
    id: "OBS-1019",
    title: "NetworkError when attempting to fetch resource",
    culprit: "hooks/useAnalytics.ts:42",
    level: "error",
    status: "unresolved",
    priority: "medium",
    events: 720,
    users: 318,
    firstSeen: "3d",
    lastSeen: "8m",
    release: "web@4.11.4",
    env: "production",
    tags: ["firefox", "offline"],
    spark: [4, 6, 5, 8, 10, 12, 9, 14, 11, 16, 13, 18, 14, 20, 16, 22, 18, 24, 20, 26],
  },
  {
    id: "OBS-1011",
    title: "ReferenceError: gtag is not defined",
    culprit: "components/Analytics.tsx:18",
    level: "warning",
    status: "resolved",
    priority: "low",
    events: 410,
    users: 220,
    firstSeen: "14d",
    lastSeen: "2h",
    release: "web@4.10.2",
    env: "production",
    tags: ["consent", "blocker"],
    spark: [30, 32, 28, 30, 26, 22, 20, 16, 14, 10, 8, 6, 4, 4, 2, 2, 1, 1, 0, 0],
  },
];

const STACK = [
  { file: "components/Checkout/PaymentForm.tsx", line: 142, col: 18, fn: "handleSubmit", app: true, src: "const id = order.customer.id;" },
  { file: "components/Checkout/PaymentForm.tsx", line: 88, col: 9, fn: "onPay", app: true, src: "await submit(order, paymentMethod);" },
  { file: "node_modules/react-dom/cjs/react-dom.production.min.js", line: 4218, col: 14, fn: "invokeGuardedCallback", app: false, src: "// minified" },
  { file: "node_modules/react/cjs/react.production.min.js", line: 16, col: 211, fn: "dispatchEvent", app: false, src: "// minified" },
  { file: "lib/stripe/elements.ts", line: 64, col: 5, fn: "confirmPayment", app: true, src: "return stripe.confirmCardPayment(secret);" },
];

const BREADCRUMBS = [
  { t: "-12.4s", cat: "navigation", msg: "/checkout → /checkout/pay", level: "info" },
  { t: "-9.1s", cat: "ui.click", msg: 'button[aria-label="Continue"]', level: "info" },
  { t: "-6.8s", cat: "xhr", msg: "POST /api/orders → 201 (412ms)", level: "info" },
  { t: "-3.2s", cat: "ui.click", msg: 'button[type="submit"]', level: "info" },
  { t: "-1.9s", cat: "fetch", msg: "POST /api/payments → 504 (1842ms)", level: "warning" },
  { t: "-0.8s", cat: "console", msg: 'order.customer is undefined', level: "warning" },
  { t: "0s", cat: "exception", msg: "TypeError: Cannot read properties of undefined", level: "error" },
];

const RECENT_EVENTS = [
  { id: "evt_8211", user: "u_8f12", ip: "84.12.x", country: "DE", browser: "Chrome 126", os: "macOS 14", time: "3m ago" },
  { id: "evt_8198", user: "u_7c44", ip: "201.4.x", country: "BR", browser: "Safari iOS 17", os: "iOS 17.5", time: "5m ago" },
  { id: "evt_8190", user: "u_9012", ip: "104.20.x", country: "US", browser: "Chrome 126", os: "Windows 11", time: "9m ago" },
  { id: "evt_8181", user: "u_4421", ip: "62.8.x", country: "FR", browser: "Firefox 128", os: "Ubuntu 22", time: "14m ago" },
  { id: "evt_8175", user: "u_3198", ip: "203.0.x", country: "JP", browser: "Chrome Android", os: "Android 14", time: "21m ago" },
];

/* ============================ Page ============================ */

function ErrorsPage() {
  const [query, setQuery] = useState("");
  const [level, setLevel] = useState<"all" | Level>("all");
  const [status, setStatus] = useState<"all" | Status>("unresolved");
  const [sort, setSort] = useState<"last" | "events" | "users">("last");
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [active, setActive] = useState<string>(GROUPS[0].id);

  const filtered = useMemo(() => {
    let list = GROUPS.filter((g) => {
      if (level !== "all" && g.level !== level) return false;
      if (status !== "all" && g.status !== status) return false;
      if (query && !(`${g.title} ${g.culprit} ${g.id}`.toLowerCase().includes(query.toLowerCase()))) return false;
      return true;
    });
    list = list.sort((a, b) => (sort === "events" ? b.events - a.events : sort === "users" ? b.users - a.users : 0));
    return list;
  }, [query, level, status, sort]);

  const activeGroup = GROUPS.find((g) => g.id === active) ?? GROUPS[0];

  function toggle(id: string) {
    setSelected((s) => {
      const n = new Set(s);
      if (n.has(id)) n.delete(id); else n.add(id);
      return n;
    });
  }
  function toggleAll() {
    if (selected.size === filtered.length) setSelected(new Set());
    else setSelected(new Set(filtered.map((g) => g.id)));
  }

  return (
    <AdminShell>
      <div className="space-y-6">
      <Header />

      {/* Top trend strip */}
      <TrendStrip />

      {/* Filter bar */}
      <div className="rounded-xl border border-white/8 bg-black/40 backdrop-blur-xl">
        <div className="flex flex-wrap items-center gap-2 p-2">
          <div className="relative flex-1 min-w-[240px]">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 size-3.5 text-muted" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder='Search "TypeError", is:unresolved release:web@4.12.0 browser:chrome'
              className="w-full pl-8 pr-3 py-1.5 rounded-md bg-white/[0.03] border border-white/10 text-[12.5px] placeholder:text-muted/70 focus:outline-none focus:border-primary/40"
            />
          </div>
          <Segment value={level} onChange={(v) => setLevel(v as "all" | Level)} options={[
            { id: "all", label: "All" },
            { id: "fatal", label: "Fatal", dot: "bg-rose-500" },
            { id: "error", label: "Error", dot: "bg-orange-400" },
            { id: "warning", label: "Warn", dot: "bg-amber-300" },
          ]} />
          <Segment value={status} onChange={(v) => setStatus(v as "all" | Status)} options={[
            { id: "unresolved", label: "Unresolved" },
            { id: "resolved", label: "Resolved" },
            { id: "ignored", label: "Ignored" },
            { id: "all", label: "All" },
          ]} />
          <Segment value={sort} onChange={(v) => setSort(v as typeof sort)} options={[
            { id: "last", label: "Last seen" },
            { id: "events", label: "Events" },
            { id: "users", label: "Users" },
          ]} />
        </div>

        {selected.size > 0 && (
          <div className="flex items-center gap-2 border-t border-white/8 px-3 py-2 bg-primary/[0.04]">
            <span className="text-[12px] text-foreground/90 font-mono">
              {selected.size} selected
            </span>
            <BulkBtn icon={CheckCheck} label="Resolve" />
            <BulkBtn icon={Shield} label="Ignore" />
            <BulkBtn icon={Tag} label="Assign" />
            <BulkBtn icon={Bookmark} label="Bookmark" />
            <button
              onClick={() => setSelected(new Set())}
              className="ml-auto text-[11px] text-muted hover:text-foreground"
            >
              Clear selection
            </button>
          </div>
        )}
      </div>

      {/* Main split */}
      <div className="grid grid-cols-12 gap-5">
        {/* Group list */}
        <div className="col-span-12 xl:col-span-5 rounded-xl border border-white/8 bg-black/40 backdrop-blur-xl overflow-hidden">
          <div className="flex items-center gap-2 px-3 py-2 border-b border-white/8 text-[11px] uppercase tracking-widest text-muted font-mono">
            <input
              type="checkbox"
              checked={selected.size === filtered.length && filtered.length > 0}
              onChange={toggleAll}
              className="size-3.5 accent-primary"
            />
            <span>Issue</span>
            <span className="ml-auto">Events · Users</span>
          </div>
          <ul className="divide-y divide-white/[0.05] max-h-[640px] overflow-y-auto">
            {filtered.map((g) => (
              <GroupRow
                key={g.id}
                g={g}
                active={g.id === active}
                checked={selected.has(g.id)}
                onCheck={() => toggle(g.id)}
                onOpen={() => setActive(g.id)}
              />
            ))}
            {filtered.length === 0 && (
              <li className="px-4 py-12 text-center text-[12.5px] text-muted">
                No issues match your filters.
              </li>
            )}
          </ul>
        </div>

        {/* Detail panel */}
        <div className="col-span-12 xl:col-span-7 space-y-5">
          <IssueHeader g={activeGroup} />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <StackPanel />
            <ContextPanel g={activeGroup} />
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <BreadcrumbsPanel />
            <NetworkPanel />
          </div>
          <ReleasePanel g={activeGroup} />
          <EventsTable />
        </div>
      </div>
      </div>
    </AdminShell>
  );
}

/* ============================ Header ============================ */

function Header() {
  return (
    <div className="flex items-end justify-between gap-4 flex-wrap">
      <div>
        <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.18em] text-muted font-mono">
          <AlertTriangle className="size-3.5 text-rose-400" />
          Error Monitoring
        </div>
        <h1 className="mt-1 text-[26px] font-semibold tracking-tight">
          Issues
        </h1>
        <p className="text-[13px] text-muted mt-1 max-w-2xl">
          Grouped exceptions across your releases. Triage by impact, jump into a session replay, and ship the fix.
        </p>
      </div>
      <div className="flex items-center gap-2">
        <PillStat label="Open" value="14" tone="rose" />
        <PillStat label="New today" value="3" tone="amber" />
        <PillStat label="Regressions" value="1" tone="violet" />
        <PillStat label="Crash-free" value="98.6%" tone="emerald" />
      </div>
    </div>
  );
}

function PillStat({ label, value, tone }: { label: string; value: string; tone: "rose" | "amber" | "violet" | "emerald" }) {
  const toneMap = {
    rose: "from-rose-500/20 text-rose-200",
    amber: "from-amber-400/20 text-amber-200",
    violet: "from-violet-500/20 text-violet-200",
    emerald: "from-emerald-500/20 text-emerald-200",
  } as const;
  return (
    <div className={`rounded-lg border border-white/10 bg-gradient-to-b ${toneMap[tone]} to-transparent px-3 py-1.5`}>
      <div className="text-[10px] uppercase tracking-widest text-muted">{label}</div>
      <div className="text-[14px] font-mono font-semibold">{value}</div>
    </div>
  );
}

/* ============================ Trend strip ============================ */

function TrendStrip() {
  const total = GROUPS.reduce((s, g) => s + g.events, 0);
  const totalUsers = GROUPS.reduce((s, g) => s + g.users, 0);
  const fatal = GROUPS.filter((g) => g.level === "fatal").length;

  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
      <TrendCard title="Events / 24h" value={total.toLocaleString()} delta="+18%" tone="rose">
        <Sparkline data={[12, 18, 14, 22, 28, 24, 36, 30, 44, 52, 40, 60, 70, 64, 82, 90, 78, 96, 108, 120]} stroke="#fb7185" />
      </TrendCard>
      <TrendCard title="Users impacted" value={totalUsers.toLocaleString()} delta="+12%" tone="amber">
        <Sparkline data={[6, 8, 10, 14, 12, 18, 16, 22, 26, 30, 28, 34, 38, 36, 44, 48, 52, 58, 62, 70]} stroke="#fbbf24" />
      </TrendCard>
      <TrendCard title="Fatal issues" value={String(fatal)} delta="+1" tone="violet">
        <Sparkline data={[1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2, 2]} stroke="#a78bfa" />
      </TrendCard>
      <TrendCard title="Crash-free sessions" value="98.6%" delta="-0.2%" tone="emerald">
        <Sparkline data={[99, 99, 99, 99, 98.9, 98.9, 98.8, 98.8, 98.7, 98.7, 98.7, 98.6, 98.6, 98.5, 98.5, 98.6, 98.6, 98.6, 98.6, 98.6]} stroke="#34d399" />
      </TrendCard>
    </div>
  );
}

function TrendCard({ title, value, delta, tone, children }: { title: string; value: string; delta: string; tone: "rose" | "amber" | "violet" | "emerald"; children: React.ReactNode }) {
  const dotMap = { rose: "bg-rose-400", amber: "bg-amber-400", violet: "bg-violet-400", emerald: "bg-emerald-400" } as const;
  return (
    <div className="rounded-xl border border-white/8 bg-black/40 backdrop-blur-xl p-4">
      <div className="flex items-center gap-2 text-[11px] uppercase tracking-widest text-muted font-mono">
        <span className={`size-1.5 rounded-full ${dotMap[tone]}`} />
        {title}
      </div>
      <div className="mt-1 flex items-end justify-between">
        <div className="text-[22px] font-mono font-semibold">{value}</div>
        <div className="text-[11px] font-mono text-muted">{delta}</div>
      </div>
      <div className="mt-2 h-10">{children}</div>
    </div>
  );
}

function Sparkline({ data, stroke }: { data: number[]; stroke: string }) {
  const w = 240, h = 40;
  const max = Math.max(...data), min = Math.min(...data);
  const range = max - min || 1;
  const step = w / (data.length - 1);
  const pts = data.map((v, i) => `${i * step},${h - ((v - min) / range) * h}`).join(" ");
  const area = `0,${h} ${pts} ${w},${h}`;
  return (
    <svg viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" className="w-full h-full">
      <polygon points={area} fill={stroke} opacity={0.12} />
      <polyline points={pts} fill="none" stroke={stroke} strokeWidth={1.4} />
    </svg>
  );
}

/* ============================ Group row ============================ */

function GroupRow({ g, active, checked, onCheck, onOpen }: { g: ErrorGroup; active: boolean; checked: boolean; onCheck: () => void; onOpen: () => void }) {
  const levelStyle =
    g.level === "fatal" ? "text-rose-300 border-rose-500/40 bg-rose-500/10"
      : g.level === "error" ? "text-orange-300 border-orange-400/40 bg-orange-400/10"
      : "text-amber-200 border-amber-300/40 bg-amber-300/10";

  return (
    <li
      onClick={onOpen}
      className={`group relative cursor-pointer px-3 py-3 transition-colors ${active ? "bg-primary/[0.06]" : "hover:bg-white/[0.025]"}`}
    >
      {active && <span className="absolute left-0 top-0 bottom-0 w-[2px] bg-primary" />}
      <div className="flex items-start gap-3">
        <input
          type="checkbox"
          checked={checked}
          onClick={(e) => e.stopPropagation()}
          onChange={onCheck}
          className="mt-1 size-3.5 accent-primary shrink-0"
        />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span className={`text-[9.5px] uppercase tracking-widest font-mono px-1.5 py-0.5 rounded border ${levelStyle}`}>
              {g.level}
            </span>
            <span className="text-[10px] font-mono text-muted">{g.id}</span>
            {g.status === "resolved" && <span className="text-[9.5px] font-mono text-emerald-300">resolved</span>}
            {g.status === "ignored" && <span className="text-[9.5px] font-mono text-muted/70">ignored</span>}
            {g.priority === "high" && (
              <span className="text-[9.5px] font-mono uppercase tracking-widest text-rose-200 bg-rose-500/10 border border-rose-500/30 px-1.5 py-0.5 rounded">P1</span>
            )}
            {g.priority === "medium" && (
              <span className="text-[9.5px] font-mono uppercase tracking-widest text-amber-200 bg-amber-400/10 border border-amber-400/30 px-1.5 py-0.5 rounded">P2</span>
            )}
          </div>
          <div className="mt-1 text-[13px] font-medium leading-snug truncate text-foreground">
            {g.title}
          </div>
          <div className="text-[11.5px] text-muted font-mono truncate">{g.culprit}</div>
          <div className="mt-1.5 flex items-center gap-2 flex-wrap">
            {g.tags.slice(0, 4).map((t) => (
              <span key={t} className="text-[10px] font-mono text-muted/80 bg-white/[0.04] border border-white/8 rounded px-1.5 py-[1px]">
                {t}
              </span>
            ))}
            <span className="text-[10px] text-muted/70 font-mono ml-auto">
              <Clock className="inline size-3 mr-1 -mt-px" />
              {g.lastSeen} · first {g.firstSeen}
            </span>
          </div>
        </div>
        <div className="shrink-0 w-32 flex flex-col items-end gap-1.5">
          <div className="h-7 w-32">
            <Sparkline data={g.spark} stroke={g.level === "fatal" ? "#fb7185" : g.level === "error" ? "#fb923c" : "#fbbf24"} />
          </div>
          <div className="text-[11.5px] font-mono">
            <span className="text-foreground">{g.events.toLocaleString()}</span>
            <span className="text-muted"> · </span>
            <span className="text-foreground">{g.users.toLocaleString()}</span>
          </div>
        </div>
      </div>
    </li>
  );
}

/* ============================ Issue header ============================ */

function IssueHeader({ g }: { g: ErrorGroup }) {
  return (
    <div className="rounded-xl border border-white/8 bg-black/40 backdrop-blur-xl p-4">
      <div className="flex items-start gap-3 flex-wrap">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 text-[10px] uppercase tracking-widest font-mono text-muted">
            <span className="text-rose-300">{g.id}</span>
            <span>·</span>
            <span>{g.env}</span>
            <span>·</span>
            <GitBranch className="size-3" />
            <span>{g.release}</span>
          </div>
          <h2 className="mt-1 text-[18px] font-semibold tracking-tight text-foreground leading-snug">
            {g.title}
          </h2>
          <div className="text-[12px] text-muted font-mono mt-0.5">{g.culprit}</div>
        </div>
        <div className="flex items-center gap-1.5">
          <ActionBtn icon={Compass} label="Open replay" primary />
          <ActionBtn icon={CheckCheck} label="Resolve" />
          <ActionBtn icon={Shield} label="Ignore" />
          <ActionBtn icon={LinkIcon} label="Copy link" />
        </div>
      </div>

      <div className="mt-3 grid grid-cols-2 md:grid-cols-4 gap-3">
        <Meta label="Events" value={g.events.toLocaleString()} icon={Zap} />
        <Meta label="Users affected" value={g.users.toLocaleString()} icon={Users} />
        <Meta label="First seen" value={g.firstSeen + " ago"} icon={Clock} />
        <Meta label="Last seen" value={g.lastSeen + " ago"} icon={Clock} />
      </div>
    </div>
  );
}

function Meta({ label, value, icon: Icon }: { label: string; value: string; icon: typeof Users }) {
  return (
    <div className="rounded-lg border border-white/8 bg-white/[0.02] px-3 py-2">
      <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-widest font-mono text-muted">
        <Icon className="size-3" /> {label}
      </div>
      <div className="text-[14px] font-mono font-semibold mt-0.5">{value}</div>
    </div>
  );
}

/* ============================ Stack panel ============================ */

function StackPanel() {
  const [appOnly, setAppOnly] = useState(true);
  const frames = STACK.filter((f) => (appOnly ? f.app : true));
  return (
    <div className="md:col-span-2 rounded-xl border border-white/8 bg-black/40 backdrop-blur-xl overflow-hidden">
      <div className="flex items-center justify-between px-3 py-2 border-b border-white/8">
        <div className="flex items-center gap-2 text-[11px] uppercase tracking-widest text-muted font-mono">
          <Code2 className="size-3.5" /> Stack trace
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-mono text-emerald-300 bg-emerald-500/10 border border-emerald-500/30 rounded px-1.5 py-0.5">
            source maps ✓
          </span>
          <label className="flex items-center gap-1.5 text-[11px] text-muted">
            <input type="checkbox" checked={appOnly} onChange={(e) => setAppOnly(e.target.checked)} className="size-3.5 accent-primary" />
            App only
          </label>
        </div>
      </div>
      <ul className="divide-y divide-white/[0.05]">
        {frames.map((f, i) => (
          <li key={i} className="px-3 py-2.5">
            <div className="flex items-center gap-2 text-[12px] font-mono">
              <span className={f.app ? "text-foreground" : "text-muted"}>{f.fn}</span>
              <span className="text-muted">·</span>
              <span className="text-muted truncate">{f.file}</span>
              <span className="text-muted/70">:{f.line}:{f.col}</span>
              {!f.app && <span className="ml-auto text-[9.5px] uppercase tracking-widest text-muted/60">vendor</span>}
            </div>
            {f.app && (
              <pre className="mt-1.5 text-[11.5px] font-mono text-foreground/80 bg-black/40 border border-white/8 rounded px-2.5 py-1.5 overflow-x-auto">
                <span className="text-muted mr-3">{f.line}</span>
                {f.src}
              </pre>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ============================ Context panel ============================ */

function ContextPanel({ g }: { g: ErrorGroup }) {
  return (
    <div className="rounded-xl border border-white/8 bg-black/40 backdrop-blur-xl overflow-hidden">
      <div className="px-3 py-2 border-b border-white/8 text-[11px] uppercase tracking-widest text-muted font-mono flex items-center gap-2">
        <Layers className="size-3.5" /> Context
      </div>
      <dl className="divide-y divide-white/[0.05] text-[12px]">
        <Row icon={Chrome} label="Browser" value="Chrome 126.0" />
        <Row icon={Cpu} label="OS" value="macOS 14.5" />
        <Row icon={Smartphone} label="Device" value="MacBook Pro 14” · 2560×1664" />
        <Row icon={Globe} label="URL" value="/checkout/pay?plan=team" mono />
        <Row icon={MapPin} label="Location" value="Berlin, DE" />
        <Row icon={GitBranch} label="Release" value={g.release} mono />
        <Row icon={Tag} label="Env" value={g.env} mono />
      </dl>
    </div>
  );
}

function Row({ icon: Icon, label, value, mono }: { icon: typeof Users; label: string; value: string; mono?: boolean }) {
  return (
    <div className="px-3 py-2 flex items-center gap-2">
      <Icon className="size-3.5 text-muted" />
      <span className="text-muted w-20 shrink-0">{label}</span>
      <span className={`flex-1 text-right truncate ${mono ? "font-mono" : ""}`}>{value}</span>
    </div>
  );
}

/* ============================ Breadcrumbs ============================ */

function BreadcrumbsPanel() {
  return (
    <div className="rounded-xl border border-white/8 bg-black/40 backdrop-blur-xl overflow-hidden">
      <div className="px-3 py-2 border-b border-white/8 text-[11px] uppercase tracking-widest text-muted font-mono flex items-center gap-2">
        <ChevronRight className="size-3.5" /> Breadcrumbs
      </div>
      <ul className="text-[12px] font-mono divide-y divide-white/[0.05]">
        {BREADCRUMBS.map((b, i) => (
          <li key={i} className="px-3 py-1.5 flex items-center gap-3">
            <span className="w-10 text-muted text-[10.5px] text-right">{b.t}</span>
            <span className={
              "text-[9.5px] uppercase tracking-widest px-1.5 py-0.5 rounded border w-20 text-center " +
              (b.level === "error" ? "text-rose-300 border-rose-500/40 bg-rose-500/10"
                : b.level === "warning" ? "text-amber-200 border-amber-300/40 bg-amber-300/10"
                : "text-muted border-white/8 bg-white/[0.03]")
            }>{b.cat}</span>
            <span className="flex-1 truncate text-foreground/85">{b.msg}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ============================ Network panel ============================ */

function NetworkPanel() {
  const reqs = [
    { m: "POST", u: "/api/orders", s: 201, t: 412, ok: true },
    { m: "POST", u: "/api/payments", s: 504, t: 1842, ok: false },
    { m: "GET", u: "/api/user/me", s: 401, t: 88, ok: false },
    { m: "POST", u: "/api/checkout/confirm", s: 0, t: 0, ok: false },
  ];
  return (
    <div className="rounded-xl border border-white/8 bg-black/40 backdrop-blur-xl overflow-hidden">
      <div className="px-3 py-2 border-b border-white/8 text-[11px] uppercase tracking-widest text-muted font-mono flex items-center gap-2">
        <Network className="size-3.5" /> Network
      </div>
      <ul className="text-[12px] font-mono divide-y divide-white/[0.05]">
        {reqs.map((r, i) => (
          <li key={i} className="px-3 py-2 flex items-center gap-3">
            <span className="w-12 text-muted">{r.m}</span>
            <span className="flex-1 truncate">{r.u}</span>
            <span className={
              "w-10 text-right " +
              (r.s === 0 ? "text-rose-300" : r.s >= 500 ? "text-rose-300" : r.s >= 400 ? "text-amber-300" : "text-emerald-300")
            }>{r.s === 0 ? "ERR" : r.s}</span>
            <span className="w-14 text-right text-muted">{r.t ? r.t + "ms" : "—"}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ============================ Release panel ============================ */

function ReleasePanel({ g }: { g: ErrorGroup }) {
  return (
    <div className="rounded-xl border border-white/8 bg-black/40 backdrop-blur-xl p-4">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-2 text-[11px] uppercase tracking-widest text-muted font-mono">
          <GitBranch className="size-3.5" /> Release health · {g.release}
        </div>
        <a className="text-[11px] text-primary inline-flex items-center gap-1 hover:underline" href="#">
          Open commit <ArrowUpRight className="size-3" />
        </a>
      </div>
      <div className="mt-3 grid grid-cols-2 md:grid-cols-4 gap-3">
        <Meta label="Adoption" value="62%" icon={Users} />
        <Meta label="Sessions" value="184,210" icon={Zap} />
        <Meta label="Crash-free users" value="97.4%" icon={Shield} />
        <Meta label="New issues" value="3" icon={AlertTriangle} />
      </div>
      <div className="mt-3 text-[12px] text-muted">
        Regression introduced in <span className="font-mono text-foreground">7c2f1a9</span> by <span className="text-foreground">marta</span> — touched 4 files in <span className="font-mono text-foreground">components/Checkout/*</span>.
      </div>
    </div>
  );
}

/* ============================ Events table ============================ */

function EventsTable() {
  return (
    <div className="rounded-xl border border-white/8 bg-black/40 backdrop-blur-xl overflow-hidden">
      <div className="flex items-center justify-between px-3 py-2 border-b border-white/8">
        <div className="text-[11px] uppercase tracking-widest text-muted font-mono flex items-center gap-2">
          <Users className="size-3.5" /> Recent events
        </div>
        <button className="text-[11px] text-muted hover:text-foreground flex items-center gap-1">
          <Filter className="size-3" /> Filter
        </button>
      </div>
      <table className="w-full text-[12px] font-mono">
        <thead className="text-[10px] uppercase tracking-widest text-muted">
          <tr className="border-b border-white/8">
            <th className="text-left font-normal px-3 py-2">Event</th>
            <th className="text-left font-normal px-3 py-2">User</th>
            <th className="text-left font-normal px-3 py-2">Browser</th>
            <th className="text-left font-normal px-3 py-2">OS</th>
            <th className="text-left font-normal px-3 py-2">Geo</th>
            <th className="text-right font-normal px-3 py-2">Replay</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-white/[0.05]">
          {RECENT_EVENTS.map((e) => (
            <tr key={e.id} className="hover:bg-white/[0.02]">
              <td className="px-3 py-2">
                <div className="text-foreground">{e.id}</div>
                <div className="text-[10.5px] text-muted">{e.time}</div>
              </td>
              <td className="px-3 py-2">{e.user}<span className="text-muted"> · {e.ip}</span></td>
              <td className="px-3 py-2">{e.browser}</td>
              <td className="px-3 py-2">{e.os}</td>
              <td className="px-3 py-2">{e.country}</td>
              <td className="px-3 py-2 text-right">
                <button className="inline-flex items-center gap-1 text-primary hover:underline text-[11.5px]">
                  <Compass className="size-3" /> watch
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* ============================ Bits ============================ */

function Segment<T extends string>({ value, onChange, options }: {
  value: T;
  onChange: (v: T) => void;
  options: { id: T; label: string; dot?: string }[];
}) {
  return (
    <div className="inline-flex items-center rounded-md border border-white/10 bg-white/[0.025] p-0.5">
      {options.map((o) => (
        <button
          key={o.id}
          onClick={() => onChange(o.id)}
          className={
            "px-2.5 py-1 text-[11.5px] rounded inline-flex items-center gap-1.5 transition-colors " +
            (value === o.id
              ? "bg-white/[0.08] text-foreground"
              : "text-muted hover:text-foreground")
          }
        >
          {o.dot && <span className={`size-1.5 rounded-full ${o.dot}`} />}
          {o.label}
        </button>
      ))}
    </div>
  );
}

function ActionBtn({ icon: Icon, label, primary }: { icon: typeof Users; label: string; primary?: boolean }) {
  return (
    <button className={
      "inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-[12px] border transition-colors " +
      (primary
        ? "border-primary/40 bg-primary/15 text-primary hover:bg-primary/20"
        : "border-white/10 bg-white/[0.025] text-foreground/85 hover:bg-white/[0.05]")
    }>
      <Icon className="size-3.5" />
      {label}
    </button>
  );
}

function BulkBtn({ icon: Icon, label }: { icon: typeof Users; label: string }) {
  return (
    <button className="inline-flex items-center gap-1.5 px-2 py-1 rounded-md text-[11.5px] border border-white/10 bg-white/[0.04] hover:bg-white/[0.08] text-foreground/90">
      <Icon className="size-3.5" />
      {label}
    </button>
  );
}
