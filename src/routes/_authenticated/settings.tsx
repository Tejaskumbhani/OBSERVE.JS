import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  AlertOctagon,
  Bell,
  Boxes,
  ChevronRight,
  CreditCard,
  FileText,
  FolderKanban,
  Gauge,
  Globe2,
  KeyRound,
  Lock,
  Package,
  Plug,
  Search,
  Shield,
  ShieldAlert,
  Trash2,
  User,
  UserCog,
  Users,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { TeamSection } from "@/components/team-section";
import { AdminShell } from "@/components/dashboard/admin-shell";

export const Route = createFileRoute("/_authenticated/settings")({
  head: () => ({
    meta: [
      { title: "Settings — Observe.js" },
      { name: "description", content: "Workspace, projects, billing, security and compliance settings." },
    ],
  }),
  component: SettingsPage,
});

/* ============================ Categories ============================ */

type SectionId =
  | "profile"
  | "security"
  | "workspace"
  | "projects"
  | "tracking-keys"
  | "domains"
  | "sdk"
  | "api-keys"
  | "members"
  | "roles"
  | "billing"
  | "usage"
  | "alerts"
  | "integrations"
  | "security-policy"
  | "audit"
  | "danger";

type Item = {
  id: SectionId;
  label: string;
  icon: typeof User;
  hint?: string;
  badge?: string;
};

type Group = { label: string; items: Item[] };

const GROUPS: Group[] = [
  {
    label: "Account",
    items: [
      { id: "profile", label: "Profile", icon: User, hint: "Name, avatar, email" },
      { id: "security", label: "Sign-in & password", icon: Lock, hint: "Email, password, 2FA" },
    ],
  },
  {
    label: "Workspace",
    items: [
      { id: "workspace", label: "General", icon: Boxes, hint: "Name, slug, region" },
      { id: "projects", label: "Projects", icon: FolderKanban },
      { id: "tracking-keys", label: "Tracking keys", icon: KeyRound },
      { id: "domains", label: "Domains", icon: Globe2 },
    ],
  },
  {
    label: "Developer",
    items: [
      { id: "sdk", label: "SDK", icon: Package },
      { id: "api-keys", label: "API keys", icon: KeyRound, badge: "scoped" },
      { id: "integrations", label: "Integrations", icon: Plug },
    ],
  },
  {
    label: "Team",
    items: [
      { id: "members", label: "Members", icon: Users },
      { id: "roles", label: "Roles & permissions", icon: UserCog },
    ],
  },
  {
    label: "Plan",
    items: [
      { id: "billing", label: "Billing", icon: CreditCard },
      { id: "usage", label: "Usage", icon: Gauge },
      { id: "alerts", label: "Alerts", icon: Bell },
    ],
  },
  {
    label: "Compliance",
    items: [
      { id: "security-policy", label: "Security", icon: Shield },
      { id: "audit", label: "Audit logs", icon: FileText },
    ],
  },
  {
    label: "Danger",
    items: [{ id: "danger", label: "Danger zone", icon: AlertOctagon }],
  },
];

const FLAT: Item[] = GROUPS.flatMap((g) => g.items);

/* ============================ Page ============================ */

function SettingsPage() {
  const [active, setActive] = useState<SectionId>(() => {
    if (typeof window !== "undefined") {
      const stored = window.localStorage.getItem("observe.settingsTab") as SectionId | null;
      if (stored && FLAT.some((i) => i.id === stored)) return stored;
    }
    return "profile";
  });
  const [query, setQuery] = useState("");

  useEffect(() => {
    if (typeof window !== "undefined")
      window.localStorage.setItem("observe.settingsTab", active);
  }, [active]);

  const filteredGroups = useMemo(() => {
    if (!query) return GROUPS;
    const q = query.toLowerCase();
    return GROUPS.map((g) => ({
      ...g,
      items: g.items.filter((i) => i.label.toLowerCase().includes(q) || (i.hint ?? "").toLowerCase().includes(q)),
    })).filter((g) => g.items.length > 0);
  }, [query]);

  const current = FLAT.find((i) => i.id === active)!;

  return (
    <AdminShell>
      <div className="space-y-6">
        <SettingsHeader current={current} />

        <div className="grid grid-cols-12 gap-6">
          {/* Left: categorized nav */}
          <aside className="col-span-12 lg:col-span-3 xl:col-span-3">
            <div className="rounded-xl border border-white/8 bg-black/40 backdrop-blur-xl overflow-hidden sticky top-[72px]">
              <div className="p-2 border-b border-white/8">
                <div className="relative">
                  <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 size-3.5 text-muted" />
                  <input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search settings"
                    className="w-full pl-8 pr-3 py-1.5 rounded-md bg-white/[0.03] border border-white/10 text-[12.5px] placeholder:text-muted/70 focus:outline-none focus:border-primary/40"
                  />
                </div>
              </div>
              <nav className="py-2 max-h-[calc(100vh-180px)] overflow-y-auto">
                {filteredGroups.map((g) => (
                  <div key={g.label} className="mb-2">
                    <div className="px-3 py-1 text-[10px] uppercase tracking-[0.18em] text-muted font-mono">
                      {g.label}
                    </div>
                    <ul>
                      {g.items.map((it) => {
                        const Icon = it.icon;
                        const isActive = active === it.id;
                        const isDanger = it.id === "danger";
                        return (
                          <li key={it.id}>
                            <button
                              onClick={() => setActive(it.id)}
                              className={
                                "group w-full flex items-center gap-2.5 px-3 py-1.5 text-[12.5px] transition-colors relative " +
                                (isActive
                                  ? isDanger
                                    ? "bg-rose-500/[0.08] text-rose-200"
                                    : "bg-primary/[0.07] text-foreground"
                                  : isDanger
                                  ? "text-rose-300/80 hover:text-rose-200 hover:bg-rose-500/[0.04]"
                                  : "text-muted hover:text-foreground hover:bg-white/[0.03]")
                              }
                            >
                              {isActive && (
                                <span className={"absolute left-0 top-0 bottom-0 w-[2px] " + (isDanger ? "bg-rose-400" : "bg-primary")} />
                              )}
                              <Icon
                                className={
                                  "size-3.5 shrink-0 " +
                                  (isActive
                                    ? isDanger ? "text-rose-300" : "text-primary"
                                    : "text-muted group-hover:text-foreground")
                                }
                              />
                              <span className="truncate">{it.label}</span>
                              {it.badge && (
                                <span className="ml-auto text-[9px] font-mono uppercase tracking-widest text-muted/80 border border-white/10 rounded px-1 py-[1px]">
                                  {it.badge}
                                </span>
                              )}
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                ))}
              </nav>
            </div>
          </aside>

          {/* Right: section content */}
          <section className="col-span-12 lg:col-span-9 xl:col-span-9 min-w-0">
            <SectionTitle item={current} />
            <div className="mt-5">
              {active === "profile" && <ProfileSection />}
              {active === "security" && <SecuritySection />}
              {active === "workspace" && <WorkspaceSection />}
              {active === "projects" && <LinkedSection to="/workspace/projects" label="Open projects manager" desc="Create, rename and remove projects in this workspace." />}
              {active === "tracking-keys" && <LinkedSection to="/workspace/tracking-keys" label="Manage tracking keys" desc="Rotate per-project tracking keys used by the browser SDK." />}
              {active === "domains" && <LinkedSection to="/workspace/domains" label="Manage domains" desc="Authorize the origins allowed to send telemetry." />}
              {active === "sdk" && <LinkedSection to="/workspace/sdk" label="Open SDK install guide" desc="Installation snippets, framework adapters and config." />}
              {active === "api-keys" && <ApiKeysSection />}
              {active === "members" && <MembersSection />}
              {active === "roles" && <RolesSection />}
              {active === "billing" && <LinkedSection to="/workspace/billing" label="Open billing" desc="Plans, invoices and payment methods." />}
              {active === "usage" && <LinkedSection to="/workspace/usage" label="Open usage" desc="Events, sessions, retention and per-project breakdown." />}
              {active === "alerts" && <AlertsSection />}
              {active === "integrations" && <IntegrationsSection />}
              {active === "security-policy" && <SecurityPolicySection />}
              {active === "audit" && <LinkedSection to="/workspace/audit-logs" label="Open audit log" desc="Every workspace action with actor, resource and IP." />}
              {active === "danger" && <DangerZoneSection />}
            </div>
          </section>
        </div>
      </div>
    </AdminShell>
  );
}

/* ============================ Header / titles ============================ */

function SettingsHeader({ current }: { current: Item }) {
  return (
    <div className="flex items-end justify-between gap-4 flex-wrap">
      <div>
        <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.18em] text-muted font-mono">
          <Shield className="size-3.5 text-primary" />
          Settings
          <ChevronRight className="size-3 text-muted/60" />
          <span className="text-foreground/80 normal-case tracking-normal font-sans">
            {current.label}
          </span>
        </div>
        <h1 className="mt-1 text-[26px] font-semibold tracking-tight">Workspace settings</h1>
        <p className="text-[13px] text-muted mt-1 max-w-2xl">
          Configure the workspace, billing, security and developer surface for your team.
        </p>
      </div>
    </div>
  );
}

function SectionTitle({ item }: { item: Item }) {
  const Icon = item.icon;
  return (
    <div className="flex items-center gap-3 border-b border-white/8 pb-3">
      <span className="grid place-items-center size-9 rounded-lg border border-white/10 bg-white/[0.03]">
        <Icon className="size-4 text-primary" />
      </span>
      <div className="min-w-0">
        <div className="text-[15px] font-semibold tracking-tight">{item.label}</div>
        {item.hint && <div className="text-[12px] text-muted">{item.hint}</div>}
      </div>
    </div>
  );
}

/* ============================ Building blocks ============================ */

function Card({
  title,
  description,
  footer,
  tone,
  children,
}: {
  title: string;
  description?: string;
  footer?: ReactNode;
  tone?: "default" | "danger";
  children: ReactNode;
}) {
  const danger = tone === "danger";
  return (
    <div
      className={
        "rounded-xl border bg-black/40 backdrop-blur-xl overflow-hidden mb-5 " +
        (danger ? "border-rose-500/30" : "border-white/8")
      }
    >
      <div className="px-5 py-4 border-b border-white/8">
        <h2 className={"text-[14px] font-semibold tracking-tight " + (danger ? "text-rose-200" : "")}>{title}</h2>
        {description && <p className="mt-0.5 text-[12.5px] text-muted">{description}</p>}
      </div>
      <div className="p-5">{children}</div>
      {footer && (
        <div
          className={
            "px-5 py-3 border-t flex items-center justify-end gap-2 " +
            (danger ? "border-rose-500/30 bg-rose-500/[0.04]" : "border-white/8 bg-white/[0.015]")
          }
        >
          {footer}
        </div>
      )}
    </div>
  );
}

function Notice({ kind, children }: { kind: "error" | "success"; children: ReactNode }) {
  const cls =
    kind === "error"
      ? "border-rose-500/40 bg-rose-500/10 text-rose-200"
      : "border-emerald-500/40 bg-emerald-500/10 text-emerald-200";
  return <div className={`rounded-md border px-3 py-2 text-[12.5px] mb-4 ${cls}`}>{children}</div>;
}

function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-[200px_1fr] gap-3 md:gap-6 py-3">
      <div>
        <div className="text-[12.5px] font-medium text-foreground/90">{label}</div>
        {hint && <div className="text-[11.5px] text-muted mt-0.5">{hint}</div>}
      </div>
      <div>{children}</div>
    </div>
  );
}

function Input(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className={
        "w-full rounded-md border border-white/10 bg-black/30 px-3 py-2 text-[13px] outline-none focus:border-primary/50 transition-colors " +
        (props.className ?? "")
      }
    />
  );
}

function PrimaryButton({ children, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      {...props}
      className={
        "rounded-md bg-primary px-3.5 py-1.5 text-[12.5px] font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50 transition-colors " +
        (props.className ?? "")
      }
    >
      {children}
    </button>
  );
}

function GhostButton({ children, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      {...props}
      className={
        "rounded-md border border-white/10 bg-white/[0.025] hover:bg-white/[0.05] px-3 py-1.5 text-[12.5px] text-foreground/90 transition-colors " +
        (props.className ?? "")
      }
    >
      {children}
    </button>
  );
}

function DangerButton({ children, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      {...props}
      className={
        "rounded-md border border-rose-500/40 bg-rose-500/10 hover:bg-rose-500/20 px-3 py-1.5 text-[12.5px] text-rose-200 transition-colors disabled:opacity-50 " +
        (props.className ?? "")
      }
    >
      {children}
    </button>
  );
}

function LinkedSection({ to, label, desc }: { to: string; label: string; desc: string }) {
  return (
    <Card title={label} description={desc}>
      <Link
        to={to}
        className="inline-flex items-center gap-2 rounded-md border border-white/10 bg-white/[0.025] hover:bg-white/[0.05] px-3 py-1.5 text-[12.5px] text-foreground/90"
      >
        Go to page <ChevronRight className="size-3.5" />
      </Link>
    </Card>
  );
}

/* ============================ Account ============================ */

function ProfileSection() {
  const [fullName, setFullName] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    (async () => {
      const { data: userData } = await supabase.auth.getUser();
      const user = userData.user;
      if (!user) return;
      setEmail(user.email ?? "");
      const { data: profile } = await supabase
        .from("profiles")
        .select("full_name, avatar_url")
        .eq("id", user.id)
        .maybeSingle();
      if (profile) {
        setFullName(profile.full_name ?? "");
        setAvatarUrl(profile.avatar_url ?? "");
      }
      setLoading(false);
    })();
  }, []);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSaved(false);
    const { data: userData } = await supabase.auth.getUser();
    const user = userData.user;
    if (!user) {
      setError("Not signed in.");
      setSaving(false);
      return;
    }
    const { error: upsertError } = await supabase.from("profiles").upsert({
      id: user.id,
      full_name: fullName || null,
      avatar_url: avatarUrl || null,
    });
    if (upsertError) setError(upsertError.message);
    else setSaved(true);
    setSaving(false);
  }

  if (loading) {
    return <Card title="Profile"><p className="text-[12.5px] text-muted">Loading…</p></Card>;
  }

  return (
    <form onSubmit={handleSave}>
      <Card
        title="Profile"
        description="How you appear to your team."
        footer={
          <PrimaryButton type="submit" disabled={saving}>
            {saving ? "Saving…" : "Save changes"}
          </PrimaryButton>
        }
      >
        {error && <Notice kind="error">{error}</Notice>}
        {saved && <Notice kind="success">Profile saved.</Notice>}
        <div className="divide-y divide-white/[0.05]">
          <Field label="Email" hint="Change under Sign-in & password.">
            <Input value={email} disabled className="text-muted" />
          </Field>
          <Field label="Full name">
            <Input
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Ada Lovelace"
            />
          </Field>
          <Field label="Avatar URL" hint="Square image, 256×256 or larger.">
            <Input
              type="url"
              value={avatarUrl}
              onChange={(e) => setAvatarUrl(e.target.value)}
              placeholder="https://…"
            />
          </Field>
        </div>
      </Card>
    </form>
  );
}

function SecuritySection() {
  const [currentEmail, setCurrentEmail] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [emailLoading, setEmailLoading] = useState(false);
  const [emailError, setEmailError] = useState<string | null>(null);
  const [emailMsg, setEmailMsg] = useState<string | null>(null);

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [pwLoading, setPwLoading] = useState(false);
  const [pwError, setPwError] = useState<string | null>(null);
  const [pwMsg, setPwMsg] = useState<string | null>(null);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      setCurrentEmail(data.user?.email ?? "");
    });
  }, []);

  async function handleEmailChange(e: React.FormEvent) {
    e.preventDefault();
    setEmailLoading(true);
    setEmailError(null);
    setEmailMsg(null);
    const { error } = await supabase.auth.updateUser({ email: newEmail });
    if (error) setEmailError(error.message);
    else {
      setEmailMsg("Confirmation links sent. Check both your current and new inbox.");
      setNewEmail("");
    }
    setEmailLoading(false);
  }

  async function handlePasswordChange(e: React.FormEvent) {
    e.preventDefault();
    setPwError(null);
    setPwMsg(null);
    if (password.length < 8) {
      setPwError("Password must be at least 8 characters.");
      return;
    }
    if (password !== confirmPassword) {
      setPwError("Passwords don't match.");
      return;
    }
    setPwLoading(true);
    const { error } = await supabase.auth.updateUser({ password });
    if (error) setPwError(error.message);
    else {
      setPwMsg("Password updated.");
      setPassword("");
      setConfirmPassword("");
    }
    setPwLoading(false);
  }

  return (
    <>
      <form onSubmit={handleEmailChange}>
        <Card
          title="Email"
          description="Used for sign-in and notifications."
          footer={
            <PrimaryButton type="submit" disabled={emailLoading || !newEmail}>
              {emailLoading ? "Sending…" : "Update email"}
            </PrimaryButton>
          }
        >
          {emailError && <Notice kind="error">{emailError}</Notice>}
          {emailMsg && <Notice kind="success">{emailMsg}</Notice>}
          <div className="divide-y divide-white/[0.05]">
            <Field label="Current email">
              <Input value={currentEmail} disabled className="text-muted" />
            </Field>
            <Field label="New email">
              <Input
                type="email"
                required
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                placeholder="new@company.com"
              />
            </Field>
          </div>
        </Card>
      </form>

      <form onSubmit={handlePasswordChange}>
        <Card
          title="Password"
          description="Use at least 8 characters. We check against the HaveIBeenPwned database."
          footer={
            <PrimaryButton type="submit" disabled={pwLoading}>
              {pwLoading ? "Updating…" : "Update password"}
            </PrimaryButton>
          }
        >
          {pwError && <Notice kind="error">{pwError}</Notice>}
          {pwMsg && <Notice kind="success">{pwMsg}</Notice>}
          <div className="divide-y divide-white/[0.05]">
            <Field label="New password">
              <Input
                type="password"
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
              />
            </Field>
            <Field label="Confirm new password">
              <Input
                type="password"
                required
                minLength={8}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="••••••••"
              />
            </Field>
          </div>
        </Card>
      </form>

      <Card title="Two-factor authentication" description="Require a TOTP code in addition to your password.">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-[13px] font-medium">Authenticator app</div>
            <div className="text-[12px] text-muted">Recommended for all workspace admins.</div>
          </div>
          <GhostButton type="button">Configure</GhostButton>
        </div>
      </Card>
    </>
  );
}

/* ============================ Workspace general ============================ */

function WorkspaceSection() {
  return (
    <>
      <Card
        title="Workspace"
        description="Identifiers and presentation for this workspace."
        footer={<PrimaryButton type="button">Save changes</PrimaryButton>}
      >
        <div className="divide-y divide-white/[0.05]">
          <Field label="Workspace name">
            <Input defaultValue="Acme Engineering" />
          </Field>
          <Field label="Slug" hint="Used in URLs and CLI.">
            <div className="flex items-center gap-2">
              <span className="text-[12.5px] text-muted font-mono">observe.dev/</span>
              <Input defaultValue="acme-eng" />
            </div>
          </Field>
          <Field label="Default region" hint="Where event data is processed and stored.">
            <select className="w-full rounded-md border border-white/10 bg-black/30 px-3 py-2 text-[13px] outline-none focus:border-primary/50">
              <option>EU — Frankfurt</option>
              <option>US — Iowa</option>
              <option>APAC — Tokyo</option>
            </select>
          </Field>
        </div>
      </Card>

      <Card title="Team workspace" description="People in this workspace.">
        <TeamSection />
      </Card>
    </>
  );
}

/* ============================ API keys ============================ */

const FAKE_KEYS = [
  { id: "obs_live_8f12…", name: "Production CI", scope: "deploy:write", created: "Jun 02", last: "3m ago" },
  { id: "obs_live_a019…", name: "Grafana exporter", scope: "metrics:read", created: "May 14", last: "1h ago" },
  { id: "obs_test_4421…", name: "Local dev", scope: "events:write", created: "Apr 20", last: "8d ago" },
];

function ApiKeysSection() {
  return (
    <Card
      title="API keys"
      description="Scoped tokens for the REST API and CLI."
      footer={<PrimaryButton type="button">Generate new key</PrimaryButton>}
    >
      <div className="rounded-lg border border-white/8 overflow-hidden">
        <table className="w-full text-[12.5px]">
          <thead className="text-[10px] uppercase tracking-widest text-muted font-mono">
            <tr className="border-b border-white/8 bg-white/[0.02]">
              <th className="text-left font-normal px-3 py-2">Key</th>
              <th className="text-left font-normal px-3 py-2">Name</th>
              <th className="text-left font-normal px-3 py-2">Scope</th>
              <th className="text-left font-normal px-3 py-2">Created</th>
              <th className="text-left font-normal px-3 py-2">Last used</th>
              <th className="px-3 py-2" />
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.05] font-mono">
            {FAKE_KEYS.map((k) => (
              <tr key={k.id} className="hover:bg-white/[0.02]">
                <td className="px-3 py-2 text-foreground">{k.id}</td>
                <td className="px-3 py-2 font-sans">{k.name}</td>
                <td className="px-3 py-2">
                  <span className="text-[10px] uppercase tracking-widest border border-white/10 rounded px-1.5 py-0.5 text-muted">
                    {k.scope}
                  </span>
                </td>
                <td className="px-3 py-2 text-muted">{k.created}</td>
                <td className="px-3 py-2 text-muted">{k.last}</td>
                <td className="px-3 py-2 text-right">
                  <button className="text-muted hover:text-rose-300">
                    <Trash2 className="size-3.5" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}

/* ============================ Members ============================ */

function MembersSection() {
  return (
    <>
      <Card title="Members" description="People with access to this workspace.">
        <TeamSection />
      </Card>
      <LinkedSection
        to="/workspace/members"
        label="Full members manager"
        desc="Invite, suspend and audit member sessions."
      />
    </>
  );
}

/* ============================ Roles ============================ */

const ROLES = [
  { name: "Owner", desc: "Full access including billing and workspace deletion.", count: 1, badge: "bg-rose-500/10 text-rose-200 border-rose-500/30" },
  { name: "Admin", desc: "Manage members, projects, integrations.", count: 3, badge: "bg-violet-500/10 text-violet-200 border-violet-500/30" },
  { name: "Engineer", desc: "Read/write telemetry, deploy, manage SDK keys.", count: 12, badge: "bg-primary/10 text-primary border-primary/30" },
  { name: "Viewer", desc: "Read-only access to dashboards and replays.", count: 24, badge: "bg-white/[0.04] text-muted border-white/10" },
];

function RolesSection() {
  return (
    <Card title="Roles & permissions" description="Built-in roles and seat counts.">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {ROLES.map((r) => (
          <div key={r.name} className="rounded-lg border border-white/8 bg-white/[0.02] p-3.5">
            <div className="flex items-center justify-between">
              <span className={"text-[10px] uppercase tracking-widest font-mono px-1.5 py-0.5 rounded border " + r.badge}>
                {r.name}
              </span>
              <span className="text-[11px] font-mono text-muted">{r.count} seats</span>
            </div>
            <p className="mt-2 text-[12.5px] text-muted">{r.desc}</p>
          </div>
        ))}
      </div>
      <div className="mt-4 flex items-center justify-between rounded-md border border-dashed border-white/12 bg-white/[0.015] p-3">
        <div>
          <div className="text-[13px] font-medium">Custom roles</div>
          <div className="text-[12px] text-muted">Available on the Enterprise plan.</div>
        </div>
        <GhostButton type="button">Contact sales</GhostButton>
      </div>
    </Card>
  );
}

/* ============================ Alerts ============================ */

function AlertsSection() {
  const items = [
    { label: "Error spike", desc: "More than 100 errors / 5 min on production.", channel: "Slack #obs-alerts" },
    { label: "Crash-free drop", desc: "Crash-free sessions below 98% over 1h.", channel: "Email · engineering@" },
    { label: "Usage threshold", desc: "Monthly events at 80% of plan.", channel: "Email · billing@" },
  ];
  return (
    <>
      <Card
        title="Alert rules"
        description="Trigger Slack, email or webhook when something is wrong."
        footer={<PrimaryButton type="button">New alert</PrimaryButton>}
      >
        <ul className="divide-y divide-white/[0.05]">
          {items.map((a) => (
            <li key={a.label} className="py-3 flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="text-[13px] font-medium">{a.label}</div>
                <div className="text-[12px] text-muted">{a.desc}</div>
                <div className="text-[11px] text-muted font-mono mt-1">→ {a.channel}</div>
              </div>
              <Toggle defaultOn />
            </li>
          ))}
        </ul>
      </Card>

      <LinkedSection
        to="/workspace/notifications"
        label="Notification channels"
        desc="Configure Slack, email and webhook destinations used by alert rules."
      />
    </>
  );
}

function Toggle({ defaultOn }: { defaultOn?: boolean }) {
  const [on, setOn] = useState(!!defaultOn);
  return (
    <button
      onClick={() => setOn((v) => !v)}
      className={
        "relative w-9 h-5 rounded-full border transition-colors shrink-0 " +
        (on ? "bg-primary/40 border-primary/60" : "bg-white/[0.04] border-white/10")
      }
    >
      <span
        className={
          "absolute top-0.5 size-4 rounded-full bg-white transition-all " +
          (on ? "left-[18px]" : "left-0.5")
        }
      />
    </button>
  );
}

/* ============================ Integrations ============================ */

const INTEGRATIONS = [
  { name: "Slack", desc: "Send alerts and digests to channels.", connected: true },
  { name: "Linear", desc: "Open issues directly from errors and replays.", connected: true },
  { name: "GitHub", desc: "Link releases to commits and PRs.", connected: false },
  { name: "PagerDuty", desc: "Page on-call for fatal incidents.", connected: false },
  { name: "Datadog", desc: "Forward metrics and traces.", connected: false },
  { name: "Webhook", desc: "Generic outbound webhook for events.", connected: true },
];

function IntegrationsSection() {
  return (
    <Card title="Integrations" description="Connect Observe to the rest of your stack.">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {INTEGRATIONS.map((i) => (
          <div key={i.name} className="rounded-lg border border-white/8 bg-white/[0.02] p-3.5 flex items-start gap-3">
            <span className="grid place-items-center size-8 rounded-md bg-white/[0.05] border border-white/8 shrink-0">
              <Plug className="size-3.5 text-primary" />
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <span className="text-[13px] font-medium">{i.name}</span>
                {i.connected && (
                  <span className="text-[9.5px] font-mono uppercase tracking-widest text-emerald-300 bg-emerald-500/10 border border-emerald-500/30 rounded px-1.5 py-0.5">
                    connected
                  </span>
                )}
              </div>
              <p className="text-[12px] text-muted mt-0.5">{i.desc}</p>
            </div>
            <GhostButton type="button">{i.connected ? "Manage" : "Connect"}</GhostButton>
          </div>
        ))}
      </div>
    </Card>
  );
}

/* ============================ Security policy ============================ */

function SecurityPolicySection() {
  const rules = [
    { label: "Require SSO for all members", on: false, hint: "SAML/OIDC providers on Enterprise." },
    { label: "Enforce 2FA workspace-wide", on: true, hint: "TOTP required on next sign-in." },
    { label: "IP allowlist for API tokens", on: false, hint: "Restrict tokens to specific CIDR ranges." },
    { label: "Strip PII from replays", on: true, hint: "Mask inputs and email fields automatically." },
    { label: "Audit log export", on: true, hint: "Stream events to your SIEM via webhook." },
  ];
  return (
    <>
      <Card title="Security policies" description="Workspace-wide rules enforced for every member.">
        <ul className="divide-y divide-white/[0.05]">
          {rules.map((r) => (
            <li key={r.label} className="py-3 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="text-[13px] font-medium">{r.label}</div>
                <div className="text-[12px] text-muted">{r.hint}</div>
              </div>
              <Toggle defaultOn={r.on} />
            </li>
          ))}
        </ul>
      </Card>
      <Card title="Data residency" description="Where customer data is stored at rest.">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-[13px] font-medium">EU — Frankfurt</div>
            <div className="text-[12px] text-muted">GDPR · SOC 2 Type II · ISO 27001</div>
          </div>
          <GhostButton type="button">Request migration</GhostButton>
        </div>
      </Card>
    </>
  );
}

/* ============================ Danger zone ============================ */

function DangerZoneSection() {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [confirm, setConfirm] = useState("");

  async function signOut() {
    await qc.cancelQueries();
    qc.clear();
    await supabase.auth.signOut();
    navigate({ to: "/auth", replace: true });
  }

  return (
    <>
      <Card
        title="Transfer ownership"
        description="Move workspace ownership to another admin. They will gain billing access immediately."
        tone="danger"
        footer={<DangerButton type="button">Transfer ownership</DangerButton>}
      >
        <div className="text-[12.5px] text-muted">
          You will remain in the workspace as an admin until removed.
        </div>
      </Card>

      <Card
        title="Sign out everywhere"
        description="Revoke all active sessions for your account across all devices."
        tone="danger"
        footer={
          <DangerButton type="button" onClick={signOut}>
            Sign out everywhere
          </DangerButton>
        }
      >
        <div className="text-[12.5px] text-muted">
          You will need to sign in again. API tokens are unaffected.
        </div>
      </Card>

      <Card
        title="Delete workspace"
        description="Permanently delete this workspace, all projects, events and replays. This cannot be undone."
        tone="danger"
        footer={
          <DangerButton type="button" disabled={confirm !== "DELETE"}>
            <ShieldAlert className="inline size-3.5 mr-1 -mt-px" />
            Delete workspace
          </DangerButton>
        }
      >
        <p className="text-[12.5px] text-muted mb-3">
          Type <span className="font-mono text-foreground">DELETE</span> to confirm.
        </p>
        <Input
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          placeholder="DELETE"
        />
      </Card>
    </>
  );
}
