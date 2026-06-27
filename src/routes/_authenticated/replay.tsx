import { createFileRoute, Link } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AdminShell } from "@/components/dashboard/admin-shell";
import {
  AlertTriangle,
  Bookmark,
  ChevronLeft,
  ChevronRight,
  Code2,
  Download,
  Filter,
  Gauge,
  MessageSquare,
  MousePointer2,
  Network,
  Pause,
  Play,
  Plus,
  Rewind,
  Search,
  Share2,
  SkipForward,
  Terminal,
  TimerReset,
  Trash2,
  Volume2,
} from "lucide-react";

export const Route = createFileRoute("/_authenticated/replay")({
  head: () => ({
    meta: [
      { title: "Session replay — Observe.js" },
      {
        name: "description",
        content:
          "Replay real user sessions with synchronized DOM events, network, console, errors, and performance.",
      },
    ],
  }),
  component: ReplayPage,
});

/* ============================== Fake session data ============================== */

type Marker =
  | { t: number; kind: "click"; label: string; x: number; y: number }
  | { t: number; kind: "nav"; label: string }
  | { t: number; kind: "error"; label: string }
  | { t: number; kind: "network"; label: string; status: number; duration: number }
  | { t: number; kind: "console"; label: string; level: "log" | "warn" | "error" }
  | { t: number; kind: "rage"; label: string; x: number; y: number };

const DURATION = 184; // seconds

const MARKERS: Marker[] = [
  { t: 2, kind: "nav", label: "/" },
  { t: 4, kind: "click", label: "header › a.signup", x: 0.86, y: 0.08 },
  { t: 6, kind: "nav", label: "/signup" },
  { t: 9, kind: "console", label: "Form mounted", level: "log" },
  { t: 11, kind: "network", label: "GET /api/plans", status: 200, duration: 142 },
  { t: 14, kind: "click", label: "input[name=email]", x: 0.5, y: 0.42 },
  { t: 22, kind: "click", label: "input[name=password]", x: 0.5, y: 0.5 },
  { t: 28, kind: "network", label: "POST /api/auth/signup", status: 201, duration: 412 },
  { t: 31, kind: "nav", label: "/dashboard" },
  { t: 34, kind: "console", label: "Hydration warning: <a> in <a>", level: "warn" },
  { t: 41, kind: "click", label: "button.primary.cta", x: 0.62, y: 0.34 },
  { t: 44, kind: "network", label: "GET /api/dashboard", status: 200, duration: 218 },
  { t: 52, kind: "click", label: "tab[products]", x: 0.18, y: 0.22 },
  { t: 58, kind: "network", label: "GET /api/products?limit=20", status: 200, duration: 311 },
  { t: 66, kind: "rage", label: "Rage click on .add-to-cart", x: 0.71, y: 0.62 },
  { t: 71, kind: "error", label: "TypeError: cannot read 'price' of undefined" },
  { t: 72, kind: "console", label: "Uncaught TypeError at Cart.tsx:88", level: "error" },
  { t: 78, kind: "network", label: "POST /api/cart", status: 500, duration: 1843 },
  { t: 86, kind: "click", label: "button.retry", x: 0.5, y: 0.72 },
  { t: 92, kind: "network", label: "POST /api/cart", status: 200, duration: 422 },
  { t: 101, kind: "nav", label: "/checkout" },
  { t: 109, kind: "click", label: "input[card]", x: 0.5, y: 0.52 },
  { t: 121, kind: "network", label: "POST /api/checkout", status: 200, duration: 612 },
  { t: 128, kind: "console", label: "Conversion fired", level: "log" },
  { t: 133, kind: "nav", label: "/checkout/success" },
  { t: 148, kind: "click", label: "a.dashboard-link", x: 0.42, y: 0.18 },
  { t: 152, kind: "network", label: "GET /api/dashboard", status: 200, duration: 174 },
  { t: 168, kind: "console", label: "Session idle", level: "log" },
  { t: 178, kind: "click", label: "button.sign-out", x: 0.94, y: 0.06 },
];

// Mouse path samples (relative coordinates 0..1)
const MOUSE_PATH: Array<{ t: number; x: number; y: number }> = (() => {
  const pts: Array<{ t: number; x: number; y: number }> = [];
  let x = 0.4,
    y = 0.5;
  for (let t = 0; t <= DURATION; t += 1) {
    const target = MARKERS.find((m) => Math.abs(m.t - t) < 2 && "x" in m);
    if (target && "x" in target) {
      x = x * 0.6 + target.x * 0.4;
      y = y * 0.6 + target.y * 0.4;
    } else {
      x += (Math.sin(t / 4) + Math.cos(t / 9)) * 0.012;
      y += (Math.cos(t / 5) + Math.sin(t / 7)) * 0.012;
    }
    x = Math.max(0.02, Math.min(0.98, x));
    y = Math.max(0.04, Math.min(0.96, y));
    pts.push({ t, x, y });
  }
  return pts;
})();

const SCROLL_PATH: number[] = Array.from({ length: DURATION + 1 }, (_, t) => {
  // a few visited pages with scroll arcs
  const phase = (t % 60) / 60;
  return Math.round(60 + Math.sin(phase * Math.PI) * 800 + (t * 3) % 600);
});

const PERF_LCP = 1240;
const PERF_FCP = 612;
const PERF_TTI = 1980;
const PERF_INP = 188;
const PERF_CLS = 0.04;

const SESSION = {
  id: "sess_8a1f3b9c2e44",
  user: { id: "u_4827", email: "alex@acme.dev", country: "US", city: "San Francisco" },
  device: "Chrome 127 · macOS · 1440×900",
  ip: "184.22.•.•",
  started: "2 hours ago",
  duration: DURATION,
};

/* ============================== Page ============================== */

function ReplayPage() {
  const [t, setT] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState(1);
  const [tab, setTab] = useState<TabId>("events");
  const [filters, setFilters] = useState<Record<Marker["kind"], boolean>>({
    click: true,
    nav: true,
    error: true,
    network: true,
    console: true,
    rage: true,
  });
  const [bookmarks, setBookmarks] = useState<Array<{ t: number; label: string }>>([
    { t: 71, label: "TypeError in Cart" },
    { t: 121, label: "Successful checkout" },
  ]);
  const [notes, setNotes] = useState<Array<{ t: number; text: string; author: string }>>([
    { t: 71, text: "Reproduce in staging; missing null-check at Cart.tsx:88", author: "you" },
  ]);
  const [search, setSearch] = useState("");

  const rafRef = useRef<number | null>(null);
  const lastTick = useRef<number>(performance.now());

  useEffect(() => {
    if (!playing) return;
    function tick(now: number) {
      const dt = (now - lastTick.current) / 1000;
      lastTick.current = now;
      setT((prev) => {
        const next = prev + dt * speed;
        if (next >= DURATION) {
          setPlaying(false);
          return DURATION;
        }
        return next;
      });
      rafRef.current = requestAnimationFrame(tick);
    }
    lastTick.current = performance.now();
    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [playing, speed]);

  // keyboard
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.target as HTMLElement)?.tagName === "INPUT") return;
      if (e.code === "Space") {
        e.preventDefault();
        setPlaying((v) => !v);
      } else if (e.key === "ArrowRight") setT((v) => Math.min(DURATION, v + 5));
      else if (e.key === "ArrowLeft") setT((v) => Math.max(0, v - 5));
      else if (e.key === "j") setT((v) => Math.max(0, v - 10));
      else if (e.key === "l") setT((v) => Math.min(DURATION, v + 10));
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const visibleMarkers = useMemo(
    () =>
      MARKERS.filter(
        (m) =>
          filters[m.kind] &&
          (!search || m.label.toLowerCase().includes(search.toLowerCase()))
      ),
    [filters, search]
  );

  const currentMarker = useMemo(() => {
    const passed = MARKERS.filter((m) => m.t <= t);
    return passed[passed.length - 1] ?? null;
  }, [t]);

  const currentMousePoint = MOUSE_PATH[Math.min(MOUSE_PATH.length - 1, Math.floor(t))];
  const currentScroll = SCROLL_PATH[Math.min(SCROLL_PATH.length - 1, Math.floor(t))];

  function addBookmark() {
    setBookmarks((b) =>
      [...b, { t: Math.round(t), label: `Bookmark @ ${formatT(t)}` }].sort((a, b) => a.t - b.t)
    );
  }
  function addNote(text: string) {
    setNotes((n) => [...n, { t: Math.round(t), text, author: "you" }]);
  }

  return (
    <AdminShell>
      <div className="relative h-[calc(100vh-7rem)] w-full overflow-hidden rounded-xl border border-white/8 bg-black/40 text-foreground flex flex-col">


      <TopBar
        session={SESSION}
        onBookmark={addBookmark}
      />

      <div className="flex-1 grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_360px] min-h-0">
        {/* LEFT: player + bottom devtools */}
        <div className="flex flex-col min-h-0 border-r border-white/8">
          <div className="flex-1 min-h-0 flex flex-col">
            <Player
              t={t}
              mouse={currentMousePoint}
              scroll={currentScroll}
              marker={currentMarker}
            />
            <Transport
              t={t}
              setT={setT}
              playing={playing}
              setPlaying={setPlaying}
              speed={speed}
              setSpeed={setSpeed}
              markers={visibleMarkers}
              bookmarks={bookmarks}
            />
          </div>
          <DevTools
            tab={tab}
            setTab={setTab}
            t={t}
            setT={setT}
            filters={filters}
            setFilters={setFilters}
            search={search}
            setSearch={setSearch}
            visibleMarkers={visibleMarkers}
          />
        </div>

        {/* RIGHT: sidebar */}
        <Sidebar
          session={SESSION}
          notes={notes}
          bookmarks={bookmarks}
          onJump={setT}
          onAddNote={addNote}
          onRemoveBookmark={(idx) =>
            setBookmarks((bs) => bs.filter((_, i) => i !== idx))
          }
        />
      </div>
    </div>
    </AdminShell>
  );
}

/* ============================== Top bar ============================== */

function TopBar({
  session,
  onBookmark,
}: {
  session: typeof SESSION;
  onBookmark: () => void;
}) {
  return (
    <header className="h-12 px-4 border-b border-white/8 bg-black/60 backdrop-blur-xl flex items-center gap-3 shrink-0 z-10">
      <Link
        to="/dashboard"
        className="grid place-items-center size-7 rounded-md border border-white/10 hover:bg-white/[0.05]"
        aria-label="Back to dashboard"
      >
        <ChevronLeft className="size-4" />
      </Link>
      <div className="flex items-center gap-2 min-w-0">
        <span className="grid place-items-center size-7 rounded-full bg-gradient-to-br from-primary via-fuchsia-500 to-amber-400 text-[11px] font-semibold text-white shrink-0">
          {session.user.email[0].toUpperCase()}
        </span>
        <div className="min-w-0">
          <div className="text-[12.5px] truncate">
            <span className="font-medium">{session.user.email}</span>
            <span className="text-muted"> · {session.user.city}, {session.user.country}</span>
          </div>
          <div className="text-[10.5px] font-mono text-muted truncate">
            {session.id} · {session.device}
          </div>
        </div>
      </div>
      <div className="flex-1" />
      <div className="hidden md:flex items-center gap-2 text-[11px] font-mono text-muted">
        <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded border border-white/10 bg-white/[0.025]">
          <Gauge className="size-3 text-primary" /> LCP {PERF_LCP}ms
        </span>
        <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded border border-white/10 bg-white/[0.025]">
          INP {PERF_INP}ms
        </span>
        <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded border border-white/10 bg-white/[0.025]">
          CLS {PERF_CLS}
        </span>
      </div>
      <button
        onClick={onBookmark}
        className="inline-flex items-center gap-1.5 rounded-md border border-white/10 bg-white/[0.025] hover:bg-white/[0.05] px-2.5 py-1 text-[12px]"
      >
        <Bookmark className="size-3.5 text-primary" /> Bookmark
      </button>
      <button className="inline-flex items-center gap-1.5 rounded-md border border-white/10 bg-white/[0.025] hover:bg-white/[0.05] px-2.5 py-1 text-[12px]">
        <Share2 className="size-3.5" /> Share
      </button>
      <button className="inline-flex items-center gap-1.5 rounded-md border border-white/10 bg-white/[0.025] hover:bg-white/[0.05] px-2.5 py-1 text-[12px]">
        <Download className="size-3.5" /> Export
      </button>
    </header>
  );
}

/* ============================== Player ============================== */

function Player({
  t,
  mouse,
  scroll,
  marker,
}: {
  t: number;
  mouse: { x: number; y: number };
  scroll: number;
  marker: Marker | null;
}) {
  return (
    <div className="relative flex-1 min-h-0 grid place-items-center p-4">
      <div className="relative w-auto h-full max-h-full aspect-[16/10] max-w-full rounded-xl border border-white/10 bg-[#0B0B10] overflow-hidden shadow-elevated">

        {/* fake browser chrome */}
        <div className="absolute inset-x-0 top-0 h-8 border-b border-white/8 bg-black/60 flex items-center gap-2 px-3 z-20">
          <span className="size-2 rounded-full bg-rose-500/70" />
          <span className="size-2 rounded-full bg-amber-400/70" />
          <span className="size-2 rounded-full bg-emerald-400/70" />
          <div className="ml-2 flex-1">
            <div className="mx-auto max-w-[420px] rounded-md bg-white/[0.04] border border-white/10 px-2.5 py-0.5 text-[10.5px] font-mono text-muted truncate">
              acme.dev{getCurrentPath(t)}
            </div>
          </div>
          <span className="text-[10px] font-mono text-muted">scroll {scroll}px</span>
        </div>

        {/* simulated page surface */}
        <div className="absolute inset-0 pt-8">
          <div
            className="absolute inset-0 transition-transform duration-200"
            style={{ transform: `translateY(-${(scroll % 600) / 6}px)` }}
          >
            <SimulatedPage path={getCurrentPath(t)} />
          </div>

          {/* mouse trail */}
          <MouseTrail t={t} />

          {/* cursor */}
          <div
            className="absolute pointer-events-none transition-[left,top] duration-150"
            style={{
              left: `${mouse.x * 100}%`,
              top: `${mouse.y * 100}%`,
              transform: "translate(-4px,-4px)",
            }}
          >
            <MousePointer2 className="size-4 text-white drop-shadow-[0_0_6px_rgba(99,102,241,0.9)]" />
            {marker?.kind === "click" && Math.abs(marker.t - t) < 0.4 && (
              <span className="absolute -inset-3 rounded-full border border-primary animate-ping" />
            )}
            {marker?.kind === "rage" && Math.abs(marker.t - t) < 0.8 && (
              <>
                <span className="absolute -inset-4 rounded-full border-2 border-rose-500 animate-ping" />
                <span className="absolute -inset-2 rounded-full border-2 border-rose-500 animate-ping" />
              </>
            )}
          </div>

          {/* event toast */}
          {marker && Math.abs(marker.t - t) < 1.5 && (
            <div className="absolute left-3 bottom-3 z-30 rounded-md border border-white/10 bg-black/80 backdrop-blur px-2.5 py-1.5 text-[11px] font-mono">
              <span className={"mr-1.5 " + badgeColor(marker.kind)}>
                [{marker.kind}]
              </span>
              <span className="text-foreground/90">{marker.label}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function MouseTrail({ t }: { t: number }) {
  const recent = MOUSE_PATH.filter((p) => p.t <= t && p.t > t - 6);
  if (recent.length < 2) return null;
  const pts = recent
    .map((p, i) => `${i === 0 ? "M" : "L"}${p.x * 100} ${p.y * 100}`)
    .join(" ");
  return (
    <svg
      className="absolute inset-0 w-full h-full pointer-events-none"
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
    >
      <path
        d={pts}
        fill="none"
        stroke="var(--primary)"
        strokeWidth="0.35"
        strokeLinecap="round"
        opacity="0.7"
      />
    </svg>
  );
}

function SimulatedPage({ path }: { path: string }) {
  return (
    <div className="absolute inset-0 p-6 space-y-4 text-white/80">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="grid place-items-center size-6 rounded bg-primary text-[10px] font-bold text-white">
            A
          </span>
          <span className="text-[12px] font-semibold">Acme</span>
        </div>
        <div className="flex items-center gap-3 text-[10.5px] text-white/60">
          <span>Products</span>
          <span>Pricing</span>
          <span>Docs</span>
          <span className="rounded bg-white/10 px-1.5 py-0.5">Account</span>
        </div>
      </div>

      {path === "/signup" ? (
        <div className="mx-auto max-w-[280px] mt-8 space-y-3">
          <div className="text-[13px] font-semibold text-center">Create your account</div>
          <div className="h-8 rounded border border-white/15 bg-white/[0.04] flex items-center px-2 text-[10.5px] text-white/50">
            alex@acme.dev
          </div>
          <div className="h-8 rounded border border-white/15 bg-white/[0.04] flex items-center px-2 text-[10.5px] text-white/50">
            ••••••••••
          </div>
          <div className="h-8 rounded bg-primary text-white text-[11px] grid place-items-center">
            Continue
          </div>
        </div>
      ) : path === "/checkout" || path === "/checkout/success" ? (
        <div className="grid grid-cols-2 gap-3 mt-6">
          <div className="rounded border border-white/10 p-3 space-y-2">
            <div className="text-[11px] text-white/60">Card details</div>
            <div className="h-7 rounded bg-white/[0.05] border border-white/10" />
            <div className="grid grid-cols-2 gap-2">
              <div className="h-7 rounded bg-white/[0.05] border border-white/10" />
              <div className="h-7 rounded bg-white/[0.05] border border-white/10" />
            </div>
            <div className="h-7 rounded bg-primary text-white text-[10.5px] grid place-items-center">
              {path === "/checkout/success" ? "Paid ✓" : "Pay $29"}
            </div>
          </div>
          <div className="rounded border border-white/10 p-3 space-y-1.5">
            <div className="text-[11px] text-white/60">Order summary</div>
            <Row k="Pro plan" v="$29.00" />
            <Row k="Tax" v="$0.00" />
            <div className="h-px bg-white/10 my-1" />
            <Row k="Total" v="$29.00" bold />
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-3 gap-3 mt-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="rounded border border-white/10 p-3">
              <div className="h-12 rounded bg-white/[0.06] mb-2" />
              <div className="h-2 w-3/4 rounded bg-white/15 mb-1" />
              <div className="h-2 w-1/2 rounded bg-white/10" />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function Row({ k, v, bold }: { k: string; v: string; bold?: boolean }) {
  return (
    <div className="flex items-center justify-between text-[10.5px]">
      <span className="text-white/60">{k}</span>
      <span className={bold ? "text-white font-semibold" : "text-white/85"}>{v}</span>
    </div>
  );
}

function getCurrentPath(t: number): string {
  const nav = [...MARKERS].reverse().find((m) => m.kind === "nav" && m.t <= t) as
    | (Marker & { kind: "nav" })
    | undefined;
  return nav?.label ?? "/";
}

/* ============================== Transport / Timeline ============================== */

function Transport({
  t,
  setT,
  playing,
  setPlaying,
  speed,
  setSpeed,
  markers,
  bookmarks,
}: {
  t: number;
  setT: (n: number) => void;
  playing: boolean;
  setPlaying: (b: boolean) => void;
  speed: number;
  setSpeed: (n: number) => void;
  markers: Marker[];
  bookmarks: Array<{ t: number; label: string }>;
}) {
  return (
    <div className="border-t border-white/8 bg-black/40 px-4 py-3 shrink-0">
      <Timeline t={t} setT={setT} markers={markers} bookmarks={bookmarks} />
      <div className="mt-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-1.5">
          <IconBtn onClick={() => setT(Math.max(0, t - 10))} label="Back 10s">
            <Rewind className="size-3.5" />
          </IconBtn>
          <button
            onClick={() => setPlaying(!playing)}
            className="grid place-items-center size-9 rounded-full bg-primary text-primary-foreground hover:opacity-90 shadow-[0_0_24px_rgba(99,102,241,0.45)]"
            aria-label={playing ? "Pause" : "Play"}
          >
            {playing ? <Pause className="size-4" /> : <Play className="size-4 ml-0.5" />}
          </button>
          <IconBtn onClick={() => setT(Math.min(DURATION, t + 10))} label="Forward 10s">
            <SkipForward className="size-3.5" />
          </IconBtn>
          <span className="ml-2 text-[12px] font-mono tabular-nums text-muted">
            <span className="text-foreground">{formatT(t)}</span> / {formatT(DURATION)}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <IconBtn onClick={() => setT(0)} label="Restart">
            <TimerReset className="size-3.5" />
          </IconBtn>
          <div className="flex items-center rounded-md border border-white/10 bg-white/[0.025] p-0.5">
            {[0.5, 1, 1.5, 2, 4].map((s) => (
              <button
                key={s}
                onClick={() => setSpeed(s)}
                className={
                  "px-1.5 py-0.5 text-[10.5px] font-mono rounded " +
                  (speed === s
                    ? "bg-white/[0.08] text-foreground"
                    : "text-muted hover:text-foreground")
                }
              >
                {s}×
              </button>
            ))}
          </div>
          <IconBtn label="Volume">
            <Volume2 className="size-3.5" />
          </IconBtn>
        </div>
      </div>
    </div>
  );
}

function Timeline({
  t,
  setT,
  markers,
  bookmarks,
}: {
  t: number;
  setT: (n: number) => void;
  markers: Marker[];
  bookmarks: Array<{ t: number; label: string }>;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const onClick = useCallback(
    (e: React.MouseEvent) => {
      const r = ref.current?.getBoundingClientRect();
      if (!r) return;
      const ratio = (e.clientX - r.left) / r.width;
      setT(Math.max(0, Math.min(DURATION, ratio * DURATION)));
    },
    [setT]
  );
  const pct = (t / DURATION) * 100;

  // Activity heat: count markers per 2s bin
  const bins = 92;
  const counts = useMemo(() => {
    const arr = new Array(bins).fill(0);
    for (const m of markers) {
      const idx = Math.min(bins - 1, Math.floor((m.t / DURATION) * bins));
      arr[idx] += m.kind === "error" ? 3 : m.kind === "rage" ? 4 : 1;
    }
    return arr;
  }, [markers]);
  const maxBin = Math.max(1, ...counts);

  return (
    <div className="relative">
      {/* activity heat */}
      <div className="flex items-end gap-[2px] h-8 mb-1">
        {counts.map((c, i) => (
          <div
            key={i}
            className="flex-1 rounded-sm bg-primary/40"
            style={{
              height: `${Math.max(8, (c / maxBin) * 100)}%`,
              opacity: 0.25 + (c / maxBin) * 0.75,
            }}
          />
        ))}
      </div>
      {/* track */}
      <div
        ref={ref}
        onClick={onClick}
        className="relative h-2 rounded-full bg-white/[0.06] cursor-pointer"
      >
        <div
          className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-primary to-fuchsia-500"
          style={{ width: `${pct}%` }}
        />
        {/* markers */}
        {markers.map((m, i) => (
          <span
            key={i}
            title={`${m.kind}: ${m.label}`}
            onClick={(e) => {
              e.stopPropagation();
              setT(m.t);
            }}
            className={
              "absolute top-1/2 -translate-y-1/2 size-2 rounded-full ring-2 ring-black cursor-pointer " +
              dotColor(m.kind)
            }
            style={{ left: `${(m.t / DURATION) * 100}%`, transform: "translate(-50%,-50%)" }}
          />
        ))}
        {/* bookmarks */}
        {bookmarks.map((b, i) => (
          <span
            key={i}
            title={b.label}
            onClick={(e) => {
              e.stopPropagation();
              setT(b.t);
            }}
            className="absolute -top-1.5 cursor-pointer text-amber-300"
            style={{ left: `${(b.t / DURATION) * 100}%`, transform: "translateX(-50%)" }}
          >
            <Bookmark className="size-3 fill-amber-300" />
          </span>
        ))}
        {/* playhead */}
        <div
          className="absolute -top-1 -bottom-1 w-px bg-white"
          style={{ left: `${pct}%` }}
        >
          <span className="absolute -top-1 -translate-x-1/2 size-2 rounded-full bg-white shadow-[0_0_8px_rgba(255,255,255,0.8)]" />
        </div>
      </div>
    </div>
  );
}

/* ============================== DevTools ============================== */

type TabId = "events" | "network" | "console" | "errors" | "performance";

function DevTools({
  tab,
  setTab,
  t,
  setT,
  filters,
  setFilters,
  search,
  setSearch,
  visibleMarkers,
}: {
  tab: TabId;
  setTab: (id: TabId) => void;
  t: number;
  setT: (n: number) => void;
  filters: Record<Marker["kind"], boolean>;
  setFilters: React.Dispatch<React.SetStateAction<Record<Marker["kind"], boolean>>>;
  search: string;
  setSearch: (s: string) => void;
  visibleMarkers: Marker[];
}) {
  const tabs: Array<{ id: TabId; label: string; icon: typeof Code2; count?: number }> = [
    { id: "events", label: "DOM events", icon: MousePointer2, count: visibleMarkers.filter((m) => m.kind === "click" || m.kind === "nav" || m.kind === "rage").length },
    { id: "network", label: "Network", icon: Network, count: visibleMarkers.filter((m) => m.kind === "network").length },
    { id: "console", label: "Console", icon: Terminal, count: visibleMarkers.filter((m) => m.kind === "console").length },
    { id: "errors", label: "Errors", icon: AlertTriangle, count: visibleMarkers.filter((m) => m.kind === "error").length },
    { id: "performance", label: "Performance", icon: Gauge },
  ];

  return (
    <div className="border-t border-white/8 bg-black/50 backdrop-blur-xl h-[280px] shrink-0 flex flex-col">
      <div className="h-9 px-3 border-b border-white/8 flex items-center gap-1">
        <div className="flex items-center gap-1">
          {tabs.map((tb) => (
            <button
              key={tb.id}
              onClick={() => setTab(tb.id)}
              className={
                "inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-[11.5px] font-mono " +
                (tab === tb.id
                  ? "bg-white/[0.06] text-foreground"
                  : "text-muted hover:text-foreground hover:bg-white/[0.03]")
              }
            >
              <tb.icon className="size-3.5" /> {tb.label}
              {tb.count != null && (
                <span className="rounded bg-white/[0.06] px-1 text-[10px] text-muted">
                  {tb.count}
                </span>
              )}
            </button>
          ))}
        </div>
        <div className="flex-1" />
        <div className="flex items-center gap-1.5">
          <FilterPopover filters={filters} setFilters={setFilters} />
          <div className="flex items-center gap-1.5 rounded-md border border-white/10 bg-white/[0.025] px-2 h-7">
            <Search className="size-3.5 text-muted" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter…"
              className="bg-transparent text-[11.5px] outline-none w-32 placeholder:text-muted/60"
            />
          </div>
        </div>
      </div>

      <div className="flex-1 min-h-0 overflow-auto">
        {tab === "events" && <EventsList markers={visibleMarkers} t={t} setT={setT} />}
        {tab === "network" && <NetworkList markers={visibleMarkers} t={t} setT={setT} />}
        {tab === "console" && <ConsoleList markers={visibleMarkers} t={t} setT={setT} />}
        {tab === "errors" && <ErrorsList markers={visibleMarkers} t={t} setT={setT} />}
        {tab === "performance" && <PerformanceTimeline t={t} />}
      </div>
    </div>
  );
}

function FilterPopover({
  filters,
  setFilters,
}: {
  filters: Record<Marker["kind"], boolean>;
  setFilters: React.Dispatch<React.SetStateAction<Record<Marker["kind"], boolean>>>;
}) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (!(e.target as HTMLElement).closest("[data-filt]")) setOpen(false);
    }
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);
  return (
    <div className="relative" data-filt>
      <button
        onClick={() => setOpen((v) => !v)}
        className="inline-flex items-center gap-1.5 rounded-md border border-white/10 bg-white/[0.025] hover:bg-white/[0.05] px-2 h-7 text-[11.5px]"
      >
        <Filter className="size-3.5" /> Filters
      </button>
      {open && (
        <div className="absolute right-0 top-full mt-1.5 w-44 rounded-lg border border-white/10 bg-[#0A0A0A] shadow-elevated py-1 z-30">
          {(Object.keys(filters) as Marker["kind"][]).map((k) => (
            <label
              key={k}
              className="flex items-center justify-between gap-2 px-2.5 py-1.5 text-[12px] hover:bg-white/[0.04] cursor-pointer"
            >
              <span className="inline-flex items-center gap-1.5">
                <span className={"size-1.5 rounded-full " + dotColor(k)} />
                {labelFor(k)}
              </span>
              <input
                type="checkbox"
                checked={filters[k]}
                onChange={(e) =>
                  setFilters((f) => ({ ...f, [k]: e.target.checked }))
                }
                className="accent-primary"
              />
            </label>
          ))}
        </div>
      )}
    </div>
  );
}

function EventsList({
  markers,
  t,
  setT,
}: {
  markers: Marker[];
  t: number;
  setT: (n: number) => void;
}) {
  const rows = markers.filter((m) => m.kind !== "network" && m.kind !== "console");
  return (
    <table className="w-full text-[12px] font-mono">
      <thead className="sticky top-0 bg-black/70 backdrop-blur z-10">
        <tr className="text-[10px] uppercase tracking-widest text-muted text-left">
          <th className="px-3 py-1.5 font-medium w-16">t</th>
          <th className="px-3 py-1.5 font-medium w-24">type</th>
          <th className="px-3 py-1.5 font-medium">selector / message</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((m, i) => (
          <tr
            key={i}
            onClick={() => setT(m.t)}
            className={
              "border-t border-white/5 cursor-pointer hover:bg-white/[0.03] " +
              (Math.abs(m.t - t) < 0.6 ? "bg-primary/[0.08]" : "")
            }
          >
            <td className="px-3 py-1.5 text-muted tabular-nums">{formatT(m.t)}</td>
            <td className={"px-3 py-1.5 " + textColor(m.kind)}>{m.kind}</td>
            <td className="px-3 py-1.5 truncate text-foreground/85">{m.label}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function NetworkList({
  markers,
  t,
  setT,
}: {
  markers: Marker[];
  t: number;
  setT: (n: number) => void;
}) {
  const rows = markers.filter((m) => m.kind === "network") as Array<
    Marker & { kind: "network" }
  >;
  const max = Math.max(1, ...rows.map((r) => r.duration));
  return (
    <table className="w-full text-[12px] font-mono">
      <thead className="sticky top-0 bg-black/70 backdrop-blur z-10">
        <tr className="text-[10px] uppercase tracking-widest text-muted text-left">
          <th className="px-3 py-1.5 font-medium w-16">t</th>
          <th className="px-3 py-1.5 font-medium w-16">status</th>
          <th className="px-3 py-1.5 font-medium">request</th>
          <th className="px-3 py-1.5 font-medium w-44">duration</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((m, i) => (
          <tr
            key={i}
            onClick={() => setT(m.t)}
            className={
              "border-t border-white/5 cursor-pointer hover:bg-white/[0.03] " +
              (Math.abs(m.t - t) < 0.6 ? "bg-primary/[0.08]" : "")
            }
          >
            <td className="px-3 py-1.5 text-muted tabular-nums">{formatT(m.t)}</td>
            <td
              className={
                "px-3 py-1.5 " +
                (m.status >= 500
                  ? "text-rose-300"
                  : m.status >= 400
                  ? "text-amber-300"
                  : "text-emerald-300")
              }
            >
              {m.status}
            </td>
            <td className="px-3 py-1.5 text-foreground/85 truncate">{m.label}</td>
            <td className="px-3 py-1.5">
              <div className="flex items-center gap-2">
                <div className="flex-1 h-1 rounded bg-white/[0.05] overflow-hidden">
                  <div
                    className={
                      "h-full " +
                      (m.duration > 1000
                        ? "bg-rose-400"
                        : m.duration > 500
                        ? "bg-amber-400"
                        : "bg-emerald-400")
                    }
                    style={{ width: `${(m.duration / max) * 100}%` }}
                  />
                </div>
                <span className="text-muted tabular-nums w-14 text-right">
                  {m.duration}ms
                </span>
              </div>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function ConsoleList({
  markers,
  t,
  setT,
}: {
  markers: Marker[];
  t: number;
  setT: (n: number) => void;
}) {
  const rows = markers.filter((m) => m.kind === "console") as Array<
    Marker & { kind: "console" }
  >;
  return (
    <ul className="text-[12px] font-mono">
      {rows.map((m, i) => (
        <li
          key={i}
          onClick={() => setT(m.t)}
          className={
            "px-3 py-1.5 border-b border-white/5 cursor-pointer hover:bg-white/[0.03] flex items-center gap-3 " +
            (Math.abs(m.t - t) < 0.6 ? "bg-primary/[0.08]" : "")
          }
        >
          <span className="text-muted tabular-nums w-12 shrink-0">{formatT(m.t)}</span>
          <span
            className={
              "uppercase text-[10px] w-12 shrink-0 " +
              (m.level === "error"
                ? "text-rose-300"
                : m.level === "warn"
                ? "text-amber-300"
                : "text-sky-300")
            }
          >
            {m.level}
          </span>
          <span className="text-foreground/85 truncate">{m.label}</span>
        </li>
      ))}
    </ul>
  );
}

function ErrorsList({
  markers,
  t,
  setT,
}: {
  markers: Marker[];
  t: number;
  setT: (n: number) => void;
}) {
  const rows = markers.filter((m) => m.kind === "error");
  if (rows.length === 0)
    return (
      <div className="p-6 text-[12.5px] text-muted text-center">No errors in this session.</div>
    );
  return (
    <ul className="p-3 space-y-2">
      {rows.map((m, i) => (
        <li
          key={i}
          onClick={() => setT(m.t)}
          className="rounded-md border border-rose-500/20 bg-rose-500/[0.04] p-3 cursor-pointer hover:bg-rose-500/[0.08]"
        >
          <div className="flex items-center justify-between">
            <span className="text-[13px] font-medium text-rose-200">{m.label}</span>
            <span className="text-[10.5px] font-mono text-muted">@ {formatT(m.t)}</span>
          </div>
          <pre className="mt-2 text-[10.5px] font-mono text-muted whitespace-pre-wrap leading-relaxed">
{`  at CartLine.tsx:88
  at renderRow (List.tsx:42)
  at Suspense.boundary
  at Cart.tsx:14`}
          </pre>
        </li>
      ))}
    </ul>
  );
}

function PerformanceTimeline({ t }: { t: number }) {
  const tracks: Array<{ name: string; color: string; segs: Array<[number, number, string]> }> = [
    {
      name: "Long tasks",
      color: "bg-amber-400/60",
      segs: [
        [3, 4, "Hydrate"],
        [12, 13, "Parse JSON"],
        [44, 45, "Reflow"],
        [78, 80, "Slow response"],
      ],
    },
    {
      name: "Network",
      color: "bg-sky-400/60",
      segs: [
        [11, 12, "/api/plans"],
        [28, 29, "/auth/signup"],
        [44, 45, "/dashboard"],
        [78, 80, "/cart 500"],
        [92, 93, "/cart"],
        [121, 122, "/checkout"],
      ],
    },
    {
      name: "JS heap",
      color: "bg-fuchsia-500/60",
      segs: [
        [0, 30, "12 MB"],
        [30, 70, "22 MB"],
        [70, 130, "28 MB"],
        [130, 184, "24 MB"],
      ],
    },
    {
      name: "Frames",
      color: "bg-emerald-400/60",
      segs: [
        [0, 60, "60 fps"],
        [60, 90, "28 fps"],
        [90, 184, "58 fps"],
      ],
    },
  ];
  return (
    <div className="p-3 space-y-2 font-mono text-[11px]">
      {tracks.map((tr) => (
        <div key={tr.name} className="grid grid-cols-[80px_1fr] items-center gap-2">
          <div className="text-muted truncate">{tr.name}</div>
          <div className="relative h-4 rounded bg-white/[0.04] overflow-hidden">
            {tr.segs.map(([s, e, label], i) => (
              <span
                key={i}
                title={`${label} (${formatT(s)} – ${formatT(e)})`}
                className={"absolute inset-y-0 " + tr.color}
                style={{
                  left: `${(s / DURATION) * 100}%`,
                  width: `${((e - s) / DURATION) * 100}%`,
                }}
              />
            ))}
            <div
              className="absolute inset-y-0 w-px bg-white"
              style={{ left: `${(t / DURATION) * 100}%` }}
            />
          </div>
        </div>
      ))}
      <div className="grid grid-cols-5 gap-2 pt-2 text-[10.5px]">
        <Stat k="LCP" v={`${PERF_LCP}ms`} good={PERF_LCP < 2500} />
        <Stat k="FCP" v={`${PERF_FCP}ms`} good={PERF_FCP < 1800} />
        <Stat k="TTI" v={`${PERF_TTI}ms`} good={PERF_TTI < 3500} />
        <Stat k="INP" v={`${PERF_INP}ms`} good={PERF_INP < 200} />
        <Stat k="CLS" v={`${PERF_CLS}`} good={PERF_CLS < 0.1} />
      </div>
    </div>
  );
}

function Stat({ k, v, good }: { k: string; v: string; good: boolean }) {
  return (
    <div className="rounded border border-white/8 bg-white/[0.02] px-2 py-1">
      <div className="text-muted">{k}</div>
      <div className={good ? "text-emerald-300" : "text-amber-300"}>{v}</div>
    </div>
  );
}

/* ============================== Right Sidebar ============================== */

function Sidebar({
  session,
  notes,
  bookmarks,
  onJump,
  onAddNote,
  onRemoveBookmark,
}: {
  session: typeof SESSION;
  notes: Array<{ t: number; text: string; author: string }>;
  bookmarks: Array<{ t: number; label: string }>;
  onJump: (t: number) => void;
  onAddNote: (s: string) => void;
  onRemoveBookmark: (idx: number) => void;
}) {
  const [draft, setDraft] = useState("");
  return (
    <aside className="hidden lg:flex flex-col bg-black/40 backdrop-blur-xl min-h-0">
      <div className="p-4 border-b border-white/8 shrink-0">
        <div className="text-[10.5px] font-mono uppercase tracking-widest text-muted mb-2">
          Session
        </div>
        <KV k="ID" v={session.id} mono />
        <KV k="User" v={session.user.email} />
        <KV k="Location" v={`${session.user.city}, ${session.user.country}`} />
        <KV k="Device" v={session.device} mono />
        <KV k="IP" v={session.ip} mono />
        <KV k="Started" v={session.started} />
        <KV k="Duration" v={formatT(session.duration)} />
      </div>

      <Section title="Bookmarks" icon={Bookmark}>
        {bookmarks.length === 0 ? (
          <Empty text="No bookmarks yet. Press B to add." />
        ) : (
          <ul className="space-y-1">
            {bookmarks.map((b, i) => (
              <li key={i} className="flex items-center gap-2 group">
                <button
                  onClick={() => onJump(b.t)}
                  className="flex-1 min-w-0 flex items-center gap-2 rounded px-1.5 py-1 hover:bg-white/[0.04] text-left"
                >
                  <Bookmark className="size-3 text-amber-300 shrink-0" />
                  <span className="text-[11.5px] truncate">{b.label}</span>
                  <span className="ml-auto text-[10px] font-mono text-muted">
                    {formatT(b.t)}
                  </span>
                </button>
                <button
                  onClick={() => onRemoveBookmark(i)}
                  className="size-5 grid place-items-center rounded text-muted hover:text-rose-400 opacity-0 group-hover:opacity-100"
                  aria-label="Remove bookmark"
                >
                  <Trash2 className="size-3" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </Section>

      <Section title="Notes" icon={MessageSquare}>
        <ul className="space-y-2">
          {notes.map((n, i) => (
            <li
              key={i}
              className="rounded-md border border-white/10 bg-white/[0.02] p-2"
            >
              <button
                onClick={() => onJump(n.t)}
                className="text-[10.5px] font-mono text-primary hover:underline"
              >
                @ {formatT(n.t)}
              </button>
              <p className="mt-1 text-[12px] text-foreground/90 leading-relaxed">
                {n.text}
              </p>
              <p className="mt-1 text-[10px] text-muted">{n.author}</p>
            </li>
          ))}
        </ul>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!draft.trim()) return;
            onAddNote(draft.trim());
            setDraft("");
          }}
          className="mt-2 flex items-center gap-1.5"
        >
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Leave a note at current time…"
            className="flex-1 h-7 rounded border border-white/10 bg-black/30 px-2 text-[11.5px] outline-none focus:border-primary/40"
          />
          <button
            type="submit"
            className="grid place-items-center size-7 rounded bg-primary text-primary-foreground"
            aria-label="Add note"
          >
            <Plus className="size-3.5" />
          </button>
        </form>
      </Section>

      <Section title="Shortcuts" icon={Code2}>
        <ul className="text-[11.5px] text-muted space-y-1 font-mono">
          <li><kbd className="kbd">Space</kbd> play / pause</li>
          <li><kbd className="kbd">←</kbd> / <kbd className="kbd">→</kbd> ±5s</li>
          <li><kbd className="kbd">J</kbd> / <kbd className="kbd">L</kbd> ±10s</li>
        </ul>
      </Section>
    </aside>
  );
}

function Section({
  title,
  icon: Icon,
  children,
}: {
  title: string;
  icon: typeof Code2;
  children: React.ReactNode;
}) {
  return (
    <div className="p-4 border-b border-white/8 overflow-y-auto">
      <div className="flex items-center gap-1.5 text-[10.5px] font-mono uppercase tracking-widest text-muted mb-2">
        <Icon className="size-3 text-primary" /> {title}
      </div>
      {children}
    </div>
  );
}

function KV({ k, v, mono }: { k: string; v: string; mono?: boolean }) {
  return (
    <div className="flex items-center justify-between gap-2 py-0.5 text-[11.5px]">
      <span className="text-muted shrink-0">{k}</span>
      <span className={"truncate text-foreground/90 " + (mono ? "font-mono text-[11px]" : "")}>
        {v}
      </span>
    </div>
  );
}

function Empty({ text }: { text: string }) {
  return <p className="text-[11.5px] text-muted">{text}</p>;
}

/* ============================== Primitives ============================== */

function IconBtn({
  children,
  onClick,
  label,
}: {
  children: React.ReactNode;
  onClick?: () => void;
  label: string;
}) {
  return (
    <button
      onClick={onClick}
      aria-label={label}
      title={label}
      className="grid place-items-center size-8 rounded-md border border-white/10 bg-white/[0.025] hover:bg-white/[0.05] text-foreground"
    >
      {children}
    </button>
  );
}

function BackdropFx() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10">
      <div className="absolute inset-0 grid-lines grid-fade opacity-50" />
      <div className="absolute -top-1/3 left-1/2 -translate-x-1/2 w-[900px] h-[420px] rounded-full bg-primary/[0.08] blur-[120px]" />
    </div>
  );
}

/* ============================== Helpers ============================== */

function formatT(s: number): string {
  const m = Math.floor(s / 60);
  const r = Math.floor(s % 60);
  return `${m}:${r.toString().padStart(2, "0")}`;
}

function labelFor(k: Marker["kind"]) {
  return {
    click: "Clicks",
    nav: "Navigations",
    error: "Errors",
    network: "Network",
    console: "Console",
    rage: "Rage clicks",
  }[k];
}

function dotColor(k: Marker["kind"]) {
  return {
    click: "bg-primary",
    nav: "bg-fuchsia-500",
    error: "bg-rose-500",
    network: "bg-sky-400",
    console: "bg-amber-300",
    rage: "bg-rose-400 ring-rose-500",
  }[k];
}

function textColor(k: Marker["kind"]) {
  return {
    click: "text-primary",
    nav: "text-fuchsia-300",
    error: "text-rose-300",
    network: "text-sky-300",
    console: "text-amber-300",
    rage: "text-rose-300",
  }[k];
}

function badgeColor(k: Marker["kind"]) {
  return textColor(k);
}
