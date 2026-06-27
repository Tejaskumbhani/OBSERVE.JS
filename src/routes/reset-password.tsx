import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { CheckCircle2, Loader2, ShieldAlert, ShieldCheck } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { AuthShell } from "@/components/auth/auth-shell";
import { Field, PrimaryButton, Alert } from "@/components/auth/primitives";

export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [
      { title: "Set a new password — Observe.js" },
      { name: "description", content: "Choose a new password for your Observe.js account." },
    ],
  }),
  ssr: false,
  component: ResetPasswordPage,
});

function ResetPasswordPage() {
  const navigate = useNavigate();
  const [ready, setReady] = useState(false);
  const [validRecovery, setValidRecovery] = useState(false);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const { data: sub } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "PASSWORD_RECOVERY" || (event === "SIGNED_IN" && session)) {
        setValidRecovery(true);
        setReady(true);
      }
    });

    supabase.auth.getSession().then(({ data }) => {
      if (data.session) setValidRecovery(true);
      setReady(true);
    });

    return () => sub.subscription.unsubscribe();
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    if (password !== confirm) {
      setError("Passwords don't match.");
      return;
    }
    setLoading(true);
    const { error: updateError } = await supabase.auth.updateUser({ password });
    if (updateError) {
      setError(updateError.message);
      setLoading(false);
      return;
    }
    setDone(true);
    setLoading(false);
    setTimeout(() => navigate({ to: "/dashboard" }), 1200);
  }

  // Strength meter
  const strength = useMemo(() => scorePassword(password), [password]);

  const stateTitle = !ready
    ? "Verifying your link…"
    : !validRecovery
    ? "Link expired"
    : done
    ? "Password updated"
    : "Set a new password";

  const stateSubtitle = !ready
    ? "Hang tight while we confirm the recovery token."
    : !validRecovery
    ? "This reset link is invalid or has already been used."
    : done
    ? "Redirecting you to your dashboard…"
    : "Choose a strong password you'll remember. Minimum 8 characters.";

  return (
    <AuthShell
      eyebrow="Account recovery"
      title={stateTitle}
      subtitle={stateSubtitle}
      footer={
        !validRecovery && ready ? (
          <div className="text-center">
            <Link
              to="/forgot-password"
              className="text-[13px] text-muted hover:text-foreground transition-colors"
            >
              Request a new link →
            </Link>
          </div>
        ) : null
      }
    >
      <div className="space-y-3.5">
        {!ready ? (
          <div className="flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.025] py-8 text-[13px] text-muted">
            <Loader2 className="size-4 animate-spin" /> Verifying recovery token…
          </div>
        ) : !validRecovery ? (
          <div className="rounded-xl border border-destructive/30 bg-destructive/[0.08] p-5">
            <div className="flex items-start gap-3">
              <div className="grid place-items-center size-9 rounded-lg bg-destructive/15 text-destructive shrink-0">
                <ShieldAlert className="size-4" />
              </div>
              <p className="text-[13.5px] text-foreground">
                Reset links expire after 60 minutes and can only be used once for your safety.
              </p>
            </div>
          </div>
        ) : done ? (
          <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/[0.08] p-5">
            <div className="flex items-start gap-3">
              <div className="grid place-items-center size-9 rounded-lg bg-emerald-500/15 text-emerald-400 shrink-0">
                <CheckCircle2 className="size-4" />
              </div>
              <div>
                <p className="text-[13.5px] text-foreground font-medium">
                  Password updated successfully
                </p>
                <p className="mt-1 text-[12px] text-muted">
                  Taking you to your dashboard…
                </p>
              </div>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3.5">
            {error && <Alert tone="error">{error}</Alert>}
            <div className="space-y-2">
              <Field
                id="password"
                label="New password"
                type="password"
                required
                minLength={8}
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 8 characters"
                disabled={loading}
              />
              <StrengthMeter score={strength} />
            </div>
            <Field
              id="confirm"
              label="Confirm new password"
              type="password"
              required
              minLength={8}
              autoComplete="new-password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              placeholder="Re-type your password"
              disabled={loading}
            />
            <PrimaryButton type="submit" loading={loading}>
              <ShieldCheck className="size-4" />
              {loading ? "Updating…" : "Update password"}
            </PrimaryButton>
          </form>
        )}
      </div>
    </AuthShell>
  );
}

function scorePassword(pw: string): 0 | 1 | 2 | 3 | 4 {
  if (!pw) return 0;
  let s = 0;
  if (pw.length >= 8) s++;
  if (pw.length >= 12) s++;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) s++;
  if (/\d/.test(pw) && /[^A-Za-z0-9]/.test(pw)) s++;
  return Math.min(s, 4) as 0 | 1 | 2 | 3 | 4;
}

function StrengthMeter({ score }: { score: 0 | 1 | 2 | 3 | 4 }) {
  const labels = ["Too short", "Weak", "Fair", "Good", "Strong"];
  const colors = [
    "bg-white/10",
    "bg-rose-500/70",
    "bg-amber-500/70",
    "bg-emerald-500/70",
    "bg-emerald-400",
  ];
  return (
    <div>
      <div className="flex gap-1">
        {[1, 2, 3, 4].map((i) => (
          <span
            key={i}
            className={`h-1 flex-1 rounded-full transition-colors ${
              i <= score ? colors[score] : "bg-white/8"
            }`}
          />
        ))}
      </div>
      <div className="mt-1.5 text-[11px] text-muted">{labels[score]}</div>
    </div>
  );
}
