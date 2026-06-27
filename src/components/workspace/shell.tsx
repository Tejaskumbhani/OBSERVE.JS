import { Link, useRouterState, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type ReactNode } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  LayoutDashboard,
  FolderKanban,
  Users,
  KeyRound,
  Globe2,
  Webhook,
  CreditCard,
  Gauge,
  Bell,
  ScrollText,
  Code2,
  ChevronsUpDown,
  Check,
  Plus,
  LogOut,
  ChevronRight,
  LineChart,
} from "lucide-react";
import { getUserTeams } from "@/lib/dashboard.functions";
import { supabase } from "@/integrations/supabase/client";

/* ---------------------------- Active workspace ---------------------------- */

const WORKSPACE_KEY = "observe.activeWorkspaceId";

export function useActiveWorkspaceId(): [string | null, (id: string) => void] {
  const [id, setId] = useState<string | null>(() => {
    if (typeof window === "undefined") return null;
    return window.localStorage.getItem(WORKSPACE_KEY);
  });
  function set(next: string) {
    setId(next);
    if (typeof window !== "undefined")
      window.localStorage.setItem(WORKSPACE_KEY, next);
  }
  return [id, set];
}

/* --------------------------------- Shell --------------------------------- */

export function WorkspaceShell({ children }: { children: ReactNode }) {
  const { data: teams, isLoading } = useQuery({
    queryKey: ["teams"],
    queryFn: () => getUserTeams(),
  });
  const [activeId, setActiveId] = useActiveWorkspaceId();
  const navigate = useNavigate();

  useEffect(() => {
    if (!teams) return;
    if (teams.length === 0) {
      navigate({ to: "/onboarding" });
      return;
    }
    const found = teams.find((t) => t.id === activeId);
    if (!found) setActiveId(teams[0].id);
  }, [teams, activeId, navigate, setActiveId]);

  const active = teams?.find((t) => t.id === activeId) ?? teams?.[0] ?? null;

  return (
    <div className="relative min-h-screen bg-background text-foreground overflow-x-hidden">
      {/* Ambient backdrop */}
      <div aria-hidden className="pointer-events-none fixed inset-0 -z-10">
        <div className="absolute inset-0 grid-lines grid-fade opacity-60" />
        <div className="absolute top-[-15%] left-1/3 h-[55vh] w-[55vh] rounded-full bg-primary/[0.07] blur-[140px]" />
      </div>

      <div className="grid lg:grid-cols-[260px_minmax(0,1fr)] min-h-screen">
        <Sidebar
          teams={teams ?? []}
          loading={isLoading}
          active={active}
          onSelect={(id) => setActiveId(id)}
        />
        <div className="min-w-0 flex flex-col">
          <Topbar workspace={active} />
          <div className="flex-1 px-5 sm:px-8 py-7">{children}</div>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------- Sidebar -------------------------------- */

type Workspace = { id: string; name: string; role: string; plan: string | null };

const NAV: Array<{
  group: string;
  items: Array<{ label: string; to: string; icon: typeof Users; exact?: boolean }>;
}> = [
  {
    group: "Workspace",
    items: [
      { label: "Overview", to: "/workspace", icon: LayoutDashboard, exact: true },
      { label: "Analytics", to: "/dashboard", icon: LineChart },
      { label: "Projects", to: "/workspace/projects", icon: FolderKanban },
      { label: "Members", to: "/workspace/members", icon: Users },
    ],
  },
  {
    group: "Configuration",
    items: [
      { label: "Tracking keys", to: "/workspace/tracking-keys", icon: KeyRound },
      { label: "Domains", to: "/workspace/domains", icon: Globe2 },
      { label: "API keys", to: "/workspace/api-keys", icon: Webhook },
      { label: "SDK install", to: "/workspace/sdk", icon: Code2 },
    ],
  },
  {
    group: "Account",
    items: [
      { label: "Billing", to: "/workspace/billing", icon: CreditCard },
      { label: "Usage", to: "/workspace/usage", icon: Gauge },
      { label: "Notifications", to: "/workspace/notifications", icon: Bell },
      { label: "Audit logs", to: "/workspace/audit-logs", icon: ScrollText },
    ],
  },
];

function Sidebar({
  teams,
  loading,
  active,
  onSelect,
}: {
  teams: Workspace[];
  loading: boolean;
  active: Workspace | null;
  onSelect: (id: string) => void;
}) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  return (
    <aside className="hidden lg:flex flex-col border-r border-white/8 bg-black/40 backdrop-blur-xl">
      <div className="h-14 px-4 flex items-center border-b border-white/8 shrink-0">
        <Link to="/" className="flex items-center gap-2 group">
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
          teams={teams}
          loading={loading}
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
              {group.items.map((item) => {
                const isActive = item.exact
                  ? pathname === item.to
                  : pathname === item.to || pathname.startsWith(item.to + "/");
                const Icon = item.icon;
                return (
                  <li key={item.to}>
                    <Link
                      to={item.to}
                      className={
                        "group flex items-center gap-2.5 rounded-md px-2 py-1.5 text-[13px] transition-colors " +
                        (isActive
                          ? "bg-white/[0.06] text-foreground"
                          : "text-muted hover:text-foreground hover:bg-white/[0.03]")
                      }
                    >
                      <Icon
                        className={
                          "size-3.5 " + (isActive ? "text-primary" : "text-muted group-hover:text-foreground")
                        }
                      />
                      <span className="truncate">{item.label}</span>
                      {isActive && (
                        <span className="ml-auto size-1 rounded-full bg-primary" />
                      )}
                    </Link>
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
  teams,
  loading,
  active,
  onSelect,
}: {
  teams: Workspace[];
  loading: boolean;
  active: Workspace | null;
  onSelect: (id: string) => void;
}) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    function onClick(e: MouseEvent) {
      const t = e.target as HTMLElement;
      if (!t.closest("[data-ws-switch]")) setOpen(false);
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
            {loading ? "Loading…" : active?.name ?? "No workspace"}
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
            {teams.map((t) => (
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
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setEmail(data.user?.email ?? ""));
  }, []);

  async function signOut() {
    await queryClient.cancelQueries();
    queryClient.clear();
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

/* --------------------------------- Topbar -------------------------------- */

function Topbar({ workspace }: { workspace: Workspace | null }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const segments = pathname.split("/").filter(Boolean);

  return (
    <header className="h-14 border-b border-white/8 bg-black/30 backdrop-blur-xl px-5 sm:px-8 flex items-center justify-between gap-3">
      <nav className="flex items-center gap-1.5 text-[12px] font-mono text-muted min-w-0">
        <span className="text-foreground/80 truncate">{workspace?.name ?? "Workspace"}</span>
        {segments.slice(1).map((s, i) => (
          <span key={i} className="flex items-center gap-1.5 min-w-0">
            <ChevronRight className="size-3 text-muted/60 shrink-0" />
            <span className={i === segments.length - 2 ? "text-foreground/80" : ""}>
              {s.replace(/-/g, " ")}
            </span>
          </span>
        ))}
      </nav>
      <div className="flex items-center gap-2 shrink-0">
        <Link
          to="/dashboard"
          className="hidden sm:inline-flex items-center gap-1.5 rounded-md border border-white/10 bg-white/[0.025] hover:bg-white/[0.05] px-2.5 py-1 text-[12px] text-foreground/85"
        >
          <LineChart className="size-3.5 text-primary" /> Analytics
        </Link>
      </div>
    </header>
  );
}

/* --------------------------- Page primitives ---------------------------- */

export function PageHeader({
  title,
  description,
  actions,
}: {
  title: string;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="mb-7 flex flex-col sm:flex-row sm:items-end gap-3 sm:justify-between">
      <div>
        <h1 className="text-[24px] leading-tight font-semibold tracking-tight">{title}</h1>
        {description && (
          <p className="mt-1 text-[13.5px] text-muted max-w-2xl">{description}</p>
        )}
      </div>
      {actions && <div className="flex items-center gap-2">{actions}</div>}
    </div>
  );
}

export function Panel({
  title,
  description,
  actions,
  children,
  className = "",
}: {
  title?: string;
  description?: string;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      className={
        "rounded-xl border border-white/8 bg-white/[0.018] backdrop-blur-sm overflow-hidden " +
        className
      }
    >
      {(title || actions) && (
        <header className="flex items-start justify-between gap-3 px-5 py-4 border-b border-white/8">
          <div>
            {title && (
              <h2 className="text-[14px] font-semibold tracking-tight">{title}</h2>
            )}
            {description && (
              <p className="mt-0.5 text-[12.5px] text-muted">{description}</p>
            )}
          </div>
          {actions && <div className="flex items-center gap-2">{actions}</div>}
        </header>
      )}
      <div className="p-5">{children}</div>
    </section>
  );
}

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="rounded-xl border border-dashed border-white/10 bg-white/[0.015] px-6 py-12 text-center">
      {icon && (
        <div className="mx-auto mb-3 grid place-items-center size-10 rounded-lg bg-primary/10 text-primary">
          {icon}
        </div>
      )}
      <p className="text-[14px] font-medium text-foreground">{title}</p>
      {description && (
        <p className="mt-1 text-[12.5px] text-muted max-w-md mx-auto">{description}</p>
      )}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function ComingSoon({
  title,
  description,
  bullets,
}: {
  title: string;
  description: string;
  bullets?: string[];
}) {
  return (
    <Panel>
      <div className="flex flex-col sm:flex-row items-start gap-5">
        <div className="grid place-items-center size-10 rounded-lg bg-primary/10 text-primary shrink-0">
          <Bell className="size-4" />
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <h3 className="text-[15px] font-semibold">{title}</h3>
            <span className="rounded-full border border-primary/30 bg-primary/10 px-2 py-0.5 text-[10px] uppercase tracking-widest text-primary font-mono">
              Soon
            </span>
          </div>
          <p className="mt-1 text-[13px] text-muted">{description}</p>
          {bullets && (
            <ul className="mt-4 grid sm:grid-cols-2 gap-2">
              {bullets.map((b) => (
                <li
                  key={b}
                  className="flex items-start gap-2 text-[12.5px] text-foreground/80"
                >
                  <span className="mt-1.5 size-1 rounded-full bg-primary shrink-0" /> {b}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </Panel>
  );
}
