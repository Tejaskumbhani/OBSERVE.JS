import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { TeamSection } from "@/components/team-section";

export const Route = createFileRoute("/_authenticated/settings")({
  head: () => ({
    meta: [
      { title: "Settings — Observe.js" },
      { name: "description", content: "Manage your Observe.js account." },
    ],
  }),
  component: SettingsPage,
});

type Tab = "profile" | "security" | "team";

function SettingsPage() {
  const [tab, setTab] = useState<Tab>("profile");
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  async function handleSignOut() {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    navigate({ to: "/auth", replace: true });
  }

  return (
    <div className="relative min-h-screen bg-background text-foreground overflow-x-hidden">
      <div className="pointer-events-none fixed inset-0 -z-10">
        <div className="absolute inset-0 grid-lines grid-fade opacity-60" />
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[900px] h-[420px] rounded-full bg-primary/[0.08] blur-[120px]" />
      </div>
      <nav className="border-b border-white/10 bg-black/60 backdrop-blur-xl sticky top-0 z-40">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-3">
          <Link to="/" className="flex items-center gap-2 font-semibold tracking-tight shrink-0">
            <span className="grid place-items-center size-5 rounded-[5px] bg-primary shadow-[0_0_15px_rgba(99,102,241,0.55)]">
              <svg viewBox="0 0 24 24" className="size-3 text-white" fill="none" stroke="currentColor" strokeWidth="3">
                <circle cx="12" cy="12" r="3" />
              </svg>
            </span>
            <span className="text-[14px]">Observe<span className="text-muted">.js</span></span>
          </Link>
          <div className="flex items-center gap-3 sm:gap-4 shrink-0">
            <Link to="/dashboard" className="text-sm font-medium text-muted hover:text-foreground">
              Dashboard
            </Link>
            <button
              onClick={handleSignOut}
              className="text-sm font-medium text-muted hover:text-foreground"
            >
              Sign out
            </button>
          </div>
        </div>
      </nav>


      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-10 sm:py-12">
        <header className="mb-10">
          <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
          <p className="mt-1 text-sm text-muted">Manage your profile and account security.</p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-[180px_1fr] gap-6 md:gap-10">
          <aside>
            <nav className="flex md:flex-col gap-1 overflow-x-auto -mx-1 px-1 pb-1 md:pb-0 md:overflow-visible">
              <TabButton active={tab === "profile"} onClick={() => setTab("profile")}>
                Profile
              </TabButton>
              <TabButton active={tab === "security"} onClick={() => setTab("security")}>
                Security
              </TabButton>
              <TabButton active={tab === "team"} onClick={() => setTab("team")}>
                Team
              </TabButton>
            </nav>
          </aside>

          <section>
            {tab === "profile" && <ProfileSection />}
            {tab === "security" && <SecuritySection />}
            {tab === "team" && <TeamSection />}
          </section>
        </div>
      </main>
    </div>
  );
}

function TabButton({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={`text-left text-sm font-medium px-3 py-2 rounded-md transition-colors ${
        active
          ? "bg-accent text-foreground"
          : "text-muted hover:text-foreground hover:bg-accent/50"
      }`}
    >
      {children}
    </button>
  );
}

function Card({ title, description, children }: { title: string; description?: string; children: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-border bg-card p-6 mb-6">
      <h2 className="text-lg font-semibold">{title}</h2>
      {description && <p className="mt-1 text-sm text-muted">{description}</p>}
      <div className="mt-5">{children}</div>
    </div>
  );
}

function Notice({ kind, children }: { kind: "error" | "success"; children: React.ReactNode }) {
  const cls =
    kind === "error"
      ? "border-destructive/50 bg-destructive/10 text-destructive"
      : "border-primary/30 bg-primary/10 text-primary";
  return <div className={`rounded-md border px-4 py-3 text-sm mb-4 ${cls}`}>{children}</div>;
}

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
    return <Card title="Profile"><p className="text-sm text-muted">Loading…</p></Card>;
  }

  return (
    <Card title="Profile" description="How you appear to your team.">
      {error && <Notice kind="error">{error}</Notice>}
      {saved && <Notice kind="success">Profile saved.</Notice>}
      <form onSubmit={handleSave} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-muted mb-1">Email</label>
          <input
            value={email}
            disabled
            className="w-full rounded-lg border border-input bg-background/50 px-4 py-3 text-sm text-muted"
          />
          <p className="mt-1 text-xs text-muted">Change your email under Security.</p>
        </div>
        <div>
          <label htmlFor="full_name" className="block text-sm font-medium text-muted mb-1">
            Full name
          </label>
          <input
            id="full_name"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="w-full rounded-lg border border-input bg-background px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
            placeholder="Ada Lovelace"
          />
        </div>
        <div>
          <label htmlFor="avatar_url" className="block text-sm font-medium text-muted mb-1">
            Avatar URL
          </label>
          <input
            id="avatar_url"
            type="url"
            value={avatarUrl}
            onChange={(e) => setAvatarUrl(e.target.value)}
            className="w-full rounded-lg border border-input bg-background px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
            placeholder="https://…"
          />
        </div>
        <button
          type="submit"
          disabled={saving}
          className="rounded-lg bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground hover:bg-primary/90 transition-colors disabled:opacity-50"
        >
          {saving ? "Saving…" : "Save changes"}
        </button>
      </form>
    </Card>
  );
}

function SecuritySection() {
  // Email
  const [currentEmail, setCurrentEmail] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [emailLoading, setEmailLoading] = useState(false);
  const [emailError, setEmailError] = useState<string | null>(null);
  const [emailMsg, setEmailMsg] = useState<string | null>(null);

  // Password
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
      setEmailMsg(
        "Confirmation links sent. Check both your current and new inbox to complete the change.",
      );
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
      <Card title="Email" description="Used for sign-in and notifications.">
        {emailError && <Notice kind="error">{emailError}</Notice>}
        {emailMsg && <Notice kind="success">{emailMsg}</Notice>}
        <form onSubmit={handleEmailChange} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-muted mb-1">Current email</label>
            <input
              value={currentEmail}
              disabled
              className="w-full rounded-lg border border-input bg-background/50 px-4 py-3 text-sm text-muted"
            />
          </div>
          <div>
            <label htmlFor="new_email" className="block text-sm font-medium text-muted mb-1">
              New email
            </label>
            <input
              id="new_email"
              type="email"
              required
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
              className="w-full rounded-lg border border-input bg-background px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              placeholder="new@company.com"
            />
          </div>
          <button
            type="submit"
            disabled={emailLoading || !newEmail}
            className="rounded-lg bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground hover:bg-primary/90 transition-colors disabled:opacity-50"
          >
            {emailLoading ? "Sending…" : "Update email"}
          </button>
        </form>
      </Card>

      <Card title="Password" description="Use at least 8 characters.">
        {pwError && <Notice kind="error">{pwError}</Notice>}
        {pwMsg && <Notice kind="success">{pwMsg}</Notice>}
        <form onSubmit={handlePasswordChange} className="space-y-4">
          <div>
            <label htmlFor="new_password" className="block text-sm font-medium text-muted mb-1">
              New password
            </label>
            <input
              id="new_password"
              type="password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-lg border border-input bg-background px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              placeholder="••••••••"
            />
          </div>
          <div>
            <label htmlFor="confirm_password" className="block text-sm font-medium text-muted mb-1">
              Confirm new password
            </label>
            <input
              id="confirm_password"
              type="password"
              required
              minLength={8}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full rounded-lg border border-input bg-background px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              placeholder="••••••••"
            />
          </div>
          <button
            type="submit"
            disabled={pwLoading}
            className="rounded-lg bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground hover:bg-primary/90 transition-colors disabled:opacity-50"
          >
            {pwLoading ? "Updating…" : "Update password"}
          </button>
        </form>
      </Card>
    </>
  );
}
