import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { useEffect, useState, type ReactNode } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  Activity,
  AlertTriangle,
  Bell,
  Boxes,
  Check,
  ChevronsUpDown,
  Command,
  Compass,
  FolderKanban,
  Gauge,
  Layers,
  LayoutDashboard,
  LineChart,
  LogOut,
  MousePointerClick,
  Network,
  Plus,
  Search,
  Settings,
  Sparkles,
  Users,
  Zap,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

/* ============================== Types ============================== */

export type Workspace = {
  id: string;
  name: string;
  role: string;
  plan: string | null;
};

export type Project = {
  id: string;
  name: string;
  domain: string;
  tracking_key?: string | null;
};

export type Range = "24h" | "7d" | "30d";
export type Env = "production" | "staging" | "development";

/* ============================== Shell ============================== */

export function DashboardChrome({
  workspaces,
  activeWorkspace,
  onSelectWorkspace,
  projects,
  activeProject,
  onSelectProject,
  onCreateProject,
  env,
  onEnvChange,
  range,
  onRangeChange,
  children,
}: {
  workspaces: Workspace[];
  activeWorkspace: Workspace | null;
  onSelectWorkspace: (id: string) => void;
  projects: Project[];
  activeProject: Project | null;
  onSelectProject: (id: string) => void;
  onCreateProject?: () => void;
  env: Env;
  onEnvChange: (e: Env) => void;
  range: Range;
  onRangeChange: (r: Range) => void;
  children: ReactNode;
}) {
  return (
    <div className="relative min-h-screen bg-background text-foreground overflow-x-hidden">
      <div aria-hidden className="pointer-events-none fixed inset-0 -z-10">
        <div className="absolute inset-0 grid-lines grid-fade opacity-60" />
        <div className="absolute top-[-15%] left-1/3 h-[55vh] w-[55vh] rounded-full bg-primary/[0.07] blur-[140px]" />
      </div>

      <div className="grid lg:grid-cols-[248px_minmax(0,1fr)] min-h-screen">
        <DashSidebar
          workspaces={workspaces}
          active={activeWorkspace}
          onSelect={onSelectWorkspace}
        />
        <div className="min-w-0 flex flex-col">
          <DashTopbar
            workspace={activeWorkspace}
            projects={projects}
            activeProject={activeProject}
            onSelectProject={onSelectProject}
            onCreateProject={onCreateProject}
            env={env}
            onEnvChange={onEnvChange}
            range={range}
            onRangeChange={onRangeChange}
          />
          <main className="flex-1 px-5 sm:px-8 py-7">
            <div className="max-w-[1400px] mx-auto">{children}</div>
          </main>
        </div>
      </div>
    </div>
  );
}

/* ============================ Sidebar ============================ */

const NAV: Array<{
  group: string;
  items: Array<{ label: string; to?: string; icon: typeof Users; exact?: boolean; soon?: boolean }>;
}> = [
  {
    group: "Product",
    items: [
      { label: "Dashboard", to: "/dashboard", icon: LayoutDashboard, exact: true },
      { label: "Realtime", to: "/realtime", icon: Activity },
      { label: "Sessions", to: "/sessions", icon: Compass },
      { label: "Funnels", to: "/funnels", icon: LineChart },
      { label: "Heatmaps", to: "/heatmaps", icon: MousePointerClick },
      { label: "Errors", to: "/errors", icon: AlertTriangle },
      { label: "Feature Usage", to: "/feature-usage", icon: Zap },
      { label: "User Journey", to: "/journey", icon: Compass },
      { label: "SDK", to: "/sdk", icon: Layers },
    ],
  },
  {
    group: "Coming soon",
    items: [
      { label: "Network", to: "/network", icon: Network, soon: true },
      { label: "Performance", to: "/performance", icon: Gauge, soon: true },
      { label: "AI Insights", to: "/ai-insights", icon: Sparkles, soon: true },
    ],
  },
  {
    group: "Workspace",
    items: [
      { label: "Members", to: "/workspace/members", icon: Users },
      { label: "Usage", to: "/workspace/usage", icon: Gauge },
      { label: "Settings", to: "/settings", icon: Settings },
    ],
  },
];

function DashSidebar({
  workspaces,
  active,
  onSelect,
}: {
  workspaces: Workspace[];
  active: Workspace | null;
  onSelect: (id: string) => void;
}) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  return (
    <aside className="hidden lg:flex flex-col border-r border-white/8 bg-black/40 backdrop-blur-xl">
      <div className="h-14 px-4 flex items-center border-b border-white/8 shrink-0">
        <Link to="/" className="flex items-center gap-2">
          <span className="grid place-items-center size-6 rounded-md bg-primary shadow-[0_0_18px_rgba(99,102,241,0.55)]">
            <span className="size-1.5 rounded-full bg-white" />
          </span>
          <span className="font-mono text-[13px] font-semibold tracking-tight">
            OBSERVE<span className="text-muted">.JS</span>
          </span>
        </Link>
      </div>

      <div className="px-3 py-3 border-b border-white/8 shrink-0">
        <WorkspaceSwitcher
          workspaces={workspaces}
          active={active}
          onSelect={onSelect}
        />
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
        {NAV.map((group) => (
          <div key={group.group}>
            <div className="px-2 mb-1.5 text-[10px] uppercase tracking-[0.18em] text-muted font-medium">
              {group.group}
            </div>
            <ul className="space-y-0.5">
              {group.items.map((item, idx) => {
                const isActive =
                  item.to &&
                  (item.exact
                    ? pathname === item.to
                    : pathname === item.to || pathname.startsWith(item.to + "/"));
                const Icon = item.icon;
                const inner = (
                  <>
                    <Icon
                      className={
                        "size-3.5 " +
                        (isActive ? "text-primary" : "text-muted group-hover:text-foreground")
                      }
                    />
                    <span className="truncate">{item.label}</span>
                    {item.soon && (
                      <span className="ml-auto text-[9px] font-mono uppercase tracking-widest text-muted/70">
                        soon
                      </span>
                    )}
                    {isActive && !item.soon && (
                      <span className="ml-auto size-1 rounded-full bg-primary" />
                    )}
                  </>
                );
                const cls =
                  "group flex items-center gap-2.5 rounded-md px-2 py-1.5 text-[13px] transition-colors " +
                  (isActive
                    ? "bg-white/[0.06] text-foreground"
                    : item.soon
                    ? "text-muted/70 cursor-default"
                    : "text-muted hover:text-foreground hover:bg-white/[0.03]");
                return (
                  <li key={item.label + idx}>
                    {item.to && !item.soon ? (
                      <Link to={item.to} className={cls}>
                        {inner}
                      </Link>
                    ) : (
                      <div className={cls}>{inner}</div>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="px-3 py-3 border-t border-white/8 shrink-0">
        <UserMenu />
      </div>
    </aside>
  );
}

function WorkspaceSwitcher({
  workspaces,
  active,
  onSelect,
}: {
  workspaces: Workspace[];
  active: Workspace | null;
  onSelect: (id: string) => void;
}) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (!(e.target as HTMLElement).closest("[data-ws-switch]")) setOpen(false);
    }
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  return (
    <div className="relative" data-ws-switch>
      <button
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.025] hover:bg-white/[0.05] transition-colors px-2 py-1.5 text-left"
      >
        <span className="grid place-items-center size-7 rounded-md bg-gradient-to-br from-primary to-fuchsia-500 text-[12px] font-semibold text-white shrink-0">
          {(active?.name?.[0] ?? "W").toUpperCase()}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[13px] font-medium text-foreground">
            {active?.name ?? "No workspace"}
          </span>
          <span className="block text-[10px] uppercase tracking-widest text-muted">
            {active?.plan ?? "free"} plan
          </span>
        </span>
        <ChevronsUpDown className="size-3.5 text-muted shrink-0" />
      </button>

      {open && (
        <div className="absolute z-50 left-0 right-0 top-full mt-1.5 rounded-lg border border-white/10 bg-[#0A0A0A] shadow-elevated overflow-hidden">
          <ul className="max-h-64 overflow-y-auto py-1">
            {workspaces.map((t) => (
              <li key={t.id}>
                <button
                  onClick={() => {
                    onSelect(t.id);
                    setOpen(false);
                  }}
                  className="w-full flex items-center gap-2 px-2.5 py-1.5 text-left hover:bg-white/[0.04]"
                >
                  <span className="grid place-items-center size-6 rounded-md bg-gradient-to-br from-primary to-fuchsia-500 text-[11px] font-semibold text-white shrink-0">
                    {t.name[0]?.toUpperCase()}
                  </span>
                  <span className="flex-1 truncate text-[13px]">{t.name}</span>
                  {active?.id === t.id && <Check className="size-3.5 text-primary" />}
                </button>
              </li>
            ))}
          </ul>
          <Link
            to="/onboarding"
            className="flex items-center gap-2 px-2.5 py-2 border-t border-white/8 text-[13px] text-foreground hover:bg-white/[0.04]"
          >
            <Plus className="size-3.5 text-primary" /> Create workspace
          </Link>
        </div>
      )}
    </div>
  );
}

function UserMenu() {
  const qc = useQueryClient();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setEmail(data.user?.email ?? ""));
  }, []);
  async function signOut() {
    await qc.cancelQueries();
    qc.clear();
    await supabase.auth.signOut();
    navigate({ to: "/auth", replace: true });
  }
  const initial = (email[0] ?? "?").toUpperCase();
  return (
    <div className="flex items-center gap-2">
      <span className="grid place-items-center size-7 rounded-full bg-gradient-to-br from-primary via-fuchsia-500 to-amber-400 text-[12px] font-semibold text-white shrink-0">
        {initial}
      </span>
      <div className="min-w-0 flex-1">
        <div className="truncate text-[12px] text-foreground">{email || "Signed in"}</div>
        <Link to="/settings" className="text-[10px] text-muted hover:text-foreground">
          Account settings
        </Link>
      </div>
      <button
        onClick={signOut}
        className="grid place-items-center size-7 rounded-md text-muted hover:text-foreground hover:bg-white/[0.05]"
        aria-label="Sign out"
      >
        <LogOut className="size-3.5" />
      </button>
    </div>
  );
}

/* ============================ Topbar ============================ */

function DashTopbar({
  workspace,
  projects,
  activeProject,
  onSelectProject,
  onCreateProject,
  env,
  onEnvChange,
  range,
  onRangeChange,
}: {
  workspace: Workspace | null;
  projects: Project[];
  activeProject: Project | null;
  onSelectProject: (id: string) => void;
  onCreateProject?: () => void;
  env: Env;
  onEnvChange: (e: Env) => void;
  range: Range;
  onRangeChange: (r: Range) => void;
}) {
  return (
    <header className="sticky top-0 z-40 border-b border-white/8 bg-black/60 backdrop-blur-xl">
      <div className="h-14 px-5 sm:px-8 flex items-center gap-3">
        {/* Breadcrumb + project switcher */}
        <div className="flex items-center gap-2 min-w-0">
          <span className="text-[12px] font-mono text-muted truncate hidden md:inline">
            {workspace?.name ?? "Workspace"}
          </span>
          <span className="hidden md:inline text-muted/40">/</span>
          <ProjectSwitcher
            projects={projects}
            active={activeProject}
            onSelect={onSelectProject}
            onCreate={onCreateProject}
          />
          <EnvSelector value={env} onChange={onEnvChange} />
        </div>

        <div className="flex-1" />

        <GlobalSearch />
        <RangePicker value={range} onChange={onRangeChange} />
        <QuickActions onCreateProject={onCreateProject} />
        <NotificationsBell />
      </div>
    </header>
  );
}

function ProjectSwitcher({
  projects,
  active,
  onSelect,
  onCreate,
}: {
  projects: Project[];
  active: Project | null;
  onSelect: (id: string) => void;
  onCreate?: () => void;
}) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (!(e.target as HTMLElement).closest("[data-proj-switch]")) setOpen(false);
    }
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);
  return (
    <div className="relative" data-proj-switch>
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-1.5 rounded-md border border-white/10 bg-white/[0.025] hover:bg-white/[0.05] px-2 py-1 text-[12.5px]"
      >
        <Boxes className="size-3.5 text-primary" />
        <span className="font-medium truncate max-w-[160px]">
          {active?.name ?? "Select project"}
        </span>
        <ChevronsUpDown className="size-3 text-muted" />
      </button>
      {open && (
        <div className="absolute z-50 left-0 top-full mt-1.5 w-64 rounded-lg border border-white/10 bg-[#0A0A0A] shadow-elevated overflow-hidden">
          <div className="px-2.5 py-2 border-b border-white/8 text-[10px] uppercase tracking-widest text-muted font-mono">
            Projects
          </div>
          <ul className="max-h-64 overflow-y-auto py-1">
            {projects.length === 0 && (
              <li className="px-2.5 py-3 text-[12px] text-muted">No projects yet.</li>
            )}
            {projects.map((p) => (
              <li key={p.id}>
                <button
                  onClick={() => {
                    onSelect(p.id);
                    setOpen(false);
                  }}
                  className="w-full flex items-center gap-2 px-2.5 py-1.5 text-left hover:bg-white/[0.04]"
                >
                  <span className="grid place-items-center size-6 rounded-md bg-white/[0.05] text-[11px] font-mono text-foreground/80 shrink-0">
                    {p.name[0]?.toUpperCase()}
                  </span>
                  <span className="flex-1 min-w-0">
                    <span className="block truncate text-[13px]">{p.name}</span>
                    <span className="block truncate text-[10.5px] text-muted">{p.domain}</span>
                  </span>
                  {active?.id === p.id && <Check className="size-3.5 text-primary" />}
                </button>
              </li>
            ))}
          </ul>
          {onCreate && (
            <button
              onClick={() => {
                onCreate();
                setOpen(false);
              }}
              className="w-full flex items-center gap-2 px-2.5 py-2 border-t border-white/8 text-[13px] text-foreground hover:bg-white/[0.04]"
            >
              <Plus className="size-3.5 text-primary" /> New project
            </button>
          )}
        </div>
      )}
    </div>
  );
}

function EnvSelector({ value, onChange }: { value: Env; onChange: (e: Env) => void }) {
  const opts: Array<{ id: Env; label: string; dot: string }> = [
    { id: "production", label: "prod", dot: "bg-emerald-400" },
    { id: "staging", label: "staging", dot: "bg-amber-400" },
    { id: "development", label: "dev", dot: "bg-sky-400" },
  ];
  const [open, setOpen] = useState(false);
  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (!(e.target as HTMLElement).closest("[data-env]")) setOpen(false);
    }
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);
  const current = opts.find((o) => o.id === value)!;
  return (
    <div className="relative hidden md:block" data-env>
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-1.5 rounded-md border border-white/10 bg-white/[0.025] hover:bg-white/[0.05] px-2 py-1 text-[12px]"
      >
        <span className={"size-1.5 rounded-full " + current.dot} />
        <span className="font-mono">{current.label}</span>
        <ChevronsUpDown className="size-3 text-muted" />
      </button>
      {open && (
        <div className="absolute z-50 left-0 top-full mt-1.5 w-40 rounded-lg border border-white/10 bg-[#0A0A0A] shadow-elevated overflow-hidden py-1">
          {opts.map((o) => (
            <button
              key={o.id}
              onClick={() => {
                onChange(o.id);
                setOpen(false);
              }}
              className="w-full flex items-center gap-2 px-2.5 py-1.5 text-left hover:bg-white/[0.04] text-[12.5px]"
            >
              <span className={"size-1.5 rounded-full " + o.dot} />
              <span className="font-mono flex-1">{o.label}</span>
              {value === o.id && <Check className="size-3.5 text-primary" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function GlobalSearch() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((v) => !v);
      }
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);
  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="hidden md:flex items-center gap-2 rounded-md border border-white/10 bg-white/[0.025] hover:bg-white/[0.05] px-2.5 py-1 text-[12px] text-muted w-[200px]"
      >
        <Search className="size-3.5" />
        <span className="flex-1 text-left">Search…</span>
        <kbd className="font-mono text-[10px] rounded border border-white/10 px-1 py-px text-muted">
          ⌘K
        </kbd>
      </button>
      {open && (
        <div
          className="fixed inset-0 z-[60] bg-black/60 backdrop-blur-sm grid place-items-start pt-[14vh] px-4"
          onClick={() => setOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl rounded-xl border border-white/10 bg-[#0A0A0A] shadow-elevated overflow-hidden"
          >
            <div className="flex items-center gap-2 px-3.5 py-3 border-b border-white/8">
              <Search className="size-4 text-muted" />
              <input
                autoFocus
                placeholder="Search events, projects, errors, sessions…"
                className="flex-1 bg-transparent text-[14px] outline-none placeholder:text-muted/60"
              />
              <kbd className="font-mono text-[10px] rounded border border-white/10 px-1 py-px text-muted">
                ESC
              </kbd>
            </div>
            <div className="px-2 py-2">
              <div className="px-2 py-1.5 text-[10px] uppercase tracking-widest text-muted font-mono">
                Suggestions
              </div>
              {[
                { icon: Activity, label: "Recent events" },
                { icon: AlertTriangle, label: "Top errors" },
                { icon: Compass, label: "Active sessions" },
                { icon: Layers, label: "All projects" },
              ].map(({ icon: Icon, label }) => (
                <div
                  key={label}
                  className="flex items-center gap-2.5 px-2.5 py-2 rounded-md text-[13px] hover:bg-white/[0.04] cursor-pointer"
                >
                  <Icon className="size-3.5 text-primary" />
                  {label}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function RangePicker({ value, onChange }: { value: Range; onChange: (r: Range) => void }) {
  return (
    <div className="hidden sm:flex p-0.5 rounded-md border border-white/10 bg-white/[0.025]">
      {(["24h", "7d", "30d"] as const).map((r) => (
        <button
          key={r}
          onClick={() => onChange(r)}
          className={
            "px-2.5 py-1 text-[11.5px] font-mono rounded transition-colors " +
            (value === r
              ? "bg-white/[0.08] text-foreground"
              : "text-muted hover:text-foreground")
          }
        >
          {r}
        </button>
      ))}
    </div>
  );
}

function QuickActions({ onCreateProject }: { onCreateProject?: () => void }) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (!(e.target as HTMLElement).closest("[data-qa]")) setOpen(false);
    }
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);
  return (
    <div className="relative" data-qa>
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-1.5 rounded-md bg-gradient-to-b from-primary to-primary/80 text-primary-foreground px-2.5 py-1 text-[12px] font-medium shadow-[0_0_18px_rgba(99,102,241,0.35)]"
      >
        <Zap className="size-3.5" />
        <span className="hidden sm:inline">Quick</span>
        <ChevronsUpDown className="size-3 opacity-80" />
      </button>
      {open && (
        <div className="absolute right-0 z-50 top-full mt-1.5 w-56 rounded-lg border border-white/10 bg-[#0A0A0A] shadow-elevated overflow-hidden py-1">
          {[
            { icon: Plus, label: "New project", onClick: onCreateProject, to: undefined },
            { icon: Users, label: "Invite member", to: "/workspace/members" },
            { icon: Command, label: "Install SDK", to: "/workspace/sdk" },
            { icon: Bell, label: "Notification rules", to: "/workspace/notifications" },
          ].map(({ icon: Icon, label, onClick, to }) =>
            to ? (
              <Link
                key={label}
                to={to}
                onClick={() => setOpen(false)}
                className="flex items-center gap-2 px-2.5 py-2 text-[13px] hover:bg-white/[0.04]"
              >
                <Icon className="size-3.5 text-primary" /> {label}
              </Link>
            ) : (
              <button
                key={label}
                onClick={() => {
                  onClick?.();
                  setOpen(false);
                }}
                className="w-full flex items-center gap-2 px-2.5 py-2 text-left text-[13px] hover:bg-white/[0.04]"
              >
                <Icon className="size-3.5 text-primary" /> {label}
              </button>
            )
          )}
        </div>
      )}
    </div>
  );
}

function NotificationsBell() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (!(e.target as HTMLElement).closest("[data-bell]")) setOpen(false);
    }
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);
  return (
    <div className="relative" data-bell>
      <button
        onClick={() => setOpen((v) => !v)}
        className="relative grid place-items-center size-8 rounded-md border border-white/10 bg-white/[0.025] hover:bg-white/[0.05] text-foreground"
        aria-label="Notifications"
      >
        <Bell className="size-3.5" />
        <span className="absolute top-1 right-1 size-1.5 rounded-full bg-primary shadow-[0_0_8px_rgba(99,102,241,0.9)]" />
      </button>
      {open && (
        <div className="absolute right-0 z-50 top-full mt-1.5 w-80 rounded-lg border border-white/10 bg-[#0A0A0A] shadow-elevated overflow-hidden">
          <div className="px-3.5 py-2.5 border-b border-white/8 flex items-center justify-between">
            <span className="text-[12.5px] font-semibold">Notifications</span>
            <Link to="/workspace/notifications" className="text-[11px] text-muted hover:text-foreground">
              Configure
            </Link>
          </div>
          <ul className="max-h-80 overflow-y-auto">
            {[
              { dot: "bg-emerald-400", text: "SDK verified for example.com", time: "2m" },
              { dot: "bg-amber-400", text: "Error rate up 18% on /checkout", time: "21m" },
              { dot: "bg-sky-400", text: "New session replay available", time: "1h" },
            ].map((n, i) => (
              <li
                key={i}
                className="flex items-start gap-2.5 px-3.5 py-2.5 border-b border-white/5 last:border-0 hover:bg-white/[0.03]"
              >
                <span className={"mt-1.5 size-1.5 rounded-full shrink-0 " + n.dot} />
                <div className="flex-1 min-w-0">
                  <p className="text-[12.5px] text-foreground">{n.text}</p>
                  <p className="text-[10.5px] text-muted mt-0.5">{n.time} ago</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
