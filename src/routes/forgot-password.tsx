import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowLeft, MailCheck } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { AuthShell } from "@/components/auth/auth-shell";
import { Field, PrimaryButton, Alert } from "@/components/auth/primitives";

export const Route = createFileRoute("/forgot-password")({
  head: () => ({
    meta: [
      { title: "Forgot password — Observe.js" },
      { name: "description", content: "Reset your Observe.js password." },
    ],
  }),
  ssr: false,
  component: ForgotPasswordPage,
});

function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const { error: resetError } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    if (resetError) setError(resetError.message);
    else setSent(true);
    setLoading(false);
  }

  return (
    <AuthShell
      eyebrow="Account recovery"
      title={sent ? "Check your inbox" : "Reset your password"}
      subtitle={
        sent
          ? "We've sent you a secure link to choose a new password."
          : "Enter the email associated with your account and we'll send you a reset link."
      }
      footer={
        <div className="text-center">
          <Link
            to="/auth"
            className="inline-flex items-center gap-1.5 text-[13px] text-muted hover:text-foreground transition-colors"
          >
            <ArrowLeft className="size-3.5" /> Back to sign in
          </Link>
        </div>
      }
    >
      <div className="space-y-3.5">
        {error && <Alert tone="error">{error}</Alert>}

        {sent ? (
          <div className="rounded-xl border border-white/10 bg-white/[0.025] p-5">
            <div className="flex items-start gap-3">
              <div className="grid place-items-center size-9 rounded-lg bg-primary/15 text-primary shrink-0">
                <MailCheck className="size-4" />
              </div>
              <div className="min-w-0">
                <p className="text-[13.5px] text-foreground">
                  If an account exists for{" "}
                  <span className="font-medium break-all">{email}</span>, a reset link is on its way.
                </p>
                <p className="mt-2 text-[12px] text-muted leading-relaxed">
                  The link is valid for 60 minutes. Don't see it? Check your spam folder
                  or try again in a few minutes.
                </p>
                <button
                  onClick={() => {
                    setSent(false);
                    setEmail("");
                  }}
                  className="mt-3 text-[12px] text-primary hover:underline underline-offset-4"
                >
                  Try a different email →
                </button>
              </div>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3.5">
            <Field
              id="email"
              label="Email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@company.com"
              disabled={loading}
            />
            <PrimaryButton type="submit" loading={loading}>
              {loading ? "Sending link…" : "Send reset link →"}
            </PrimaryButton>
          </form>
        )}
      </div>
    </AuthShell>
  );
}
