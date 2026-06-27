import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable";
import { AuthShell } from "@/components/auth/auth-shell";
import {
  Field,
  PrimaryButton,
  OAuthButton,
  Divider,
  Alert,
  GoogleIcon,
  GithubIcon,
} from "@/components/auth/primitives";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Sign in — Observe.js" },
      { name: "description", content: "Sign in to your Observe.js dashboard." },
      { property: "og:title", content: "Sign in — Observe.js" },
      { property: "og:description", content: "Sign in to your Observe.js dashboard." },
    ],
  }),
  validateSearch: (search: Record<string, unknown>) => ({
    mode: search.mode === "signup" ? ("signup" as const) : ("signin" as const),
  }),
  ssr: false,
  component: AuthPage,
});

function AuthPage() {
  const navigate = useNavigate();
  const search = Route.useSearch();
  const [mode, setMode] = useState<"signin" | "signup">(search.mode);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [oauthLoading, setOauthLoading] = useState<"google" | "github" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  function nextDestination(): string {
    if (typeof window === "undefined") return "/dashboard";
    const stored = window.sessionStorage.getItem("post_auth_redirect");
    if (stored && stored.startsWith("/") && !stored.startsWith("//")) {
      window.sessionStorage.removeItem("post_auth_redirect");
      return stored;
    }
    return "/dashboard";
  }

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (data.user) navigate({ to: nextDestination() as never });
    });
  }, [navigate]);

  async function handleEmailSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setMessage(null);

    if (mode === "signup") {
      const { data, error: signUpError } = await supabase.auth.signUp({
        email,
        password,
        options: { emailRedirectTo: window.location.origin },
      });
      if (signUpError) {
        setError(signUpError.message);
      } else if (data.session) {
        navigate({ to: nextDestination() as never });
      } else {
        const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });
        if (signInError) {
          setMessage("Account created. You can now sign in.");
          setMode("signin");
        } else {
          navigate({ to: nextDestination() as never });
        }
      }
    } else {
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (signInError) {
        setError(signInError.message);
      } else {
        navigate({ to: nextDestination() as never });
      }
    }
    setLoading(false);
  }

  async function handleGoogle() {
    setOauthLoading("google");
    setError(null);
    const result = await lovable.auth.signInWithOAuth("google", {
      redirect_uri: window.location.origin,
    });
    if (result.error) {
      setError(result.error.message || "Google sign in failed");
      setOauthLoading(null);
    }
    if (!result.redirected && !result.error) {
      navigate({ to: nextDestination() as never });
    }
  }

  async function handleGithub() {
    setOauthLoading("github");
    setError(null);
    const { error: ghError } = await supabase.auth.signInWithOAuth({
      provider: "github",
      options: { redirectTo: window.location.origin },
    });
    if (ghError) {
      setError(ghError.message || "GitHub sign in failed");
      setOauthLoading(null);
    }
  }

  const isSignup = mode === "signup";

  return (
    <AuthShell
      eyebrow={isSignup ? "Get started" : "Welcome back"}
      title={isSignup ? "Create your account" : "Sign in to Observe"}
      subtitle={
        isSignup
          ? "Start replaying sessions and catching errors in under 60 seconds."
          : "Pick up where you left off — your dashboards are waiting."
      }
      footer={
        <div className="text-center text-[13px] text-muted">
          {isSignup ? (
            <>
              Already have an account?{" "}
              <button
                onClick={() => {
                  setMode("signin");
                  setError(null);
                  setMessage(null);
                }}
                className="text-foreground font-medium hover:text-primary transition-colors"
              >
                Sign in
              </button>
            </>
          ) : (
            <>
              New to Observe?{" "}
              <button
                onClick={() => {
                  setMode("signup");
                  setError(null);
                  setMessage(null);
                }}
                className="text-foreground font-medium hover:text-primary transition-colors"
              >
                Create an account
              </button>
            </>
          )}
        </div>
      }
    >
      <div className="space-y-3">
        {error && <Alert tone="error">{error}</Alert>}
        {message && <Alert tone="success">{message}</Alert>}

        <div className="grid grid-cols-2 gap-2.5">
          <OAuthButton
            icon={<GoogleIcon />}
            onClick={handleGoogle}
            disabled={loading || oauthLoading !== null}
          >
            {oauthLoading === "google" ? "Connecting…" : "Google"}
          </OAuthButton>
          <OAuthButton
            icon={<GithubIcon />}
            onClick={handleGithub}
            disabled={loading || oauthLoading !== null}
          >
            {oauthLoading === "github" ? "Connecting…" : "GitHub"}
          </OAuthButton>
        </div>

        <Divider label="Or with email" />

        <form onSubmit={handleEmailSubmit} className="space-y-3.5">
          <Field
            id="email"
            label="Email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@company.com"
            disabled={loading || oauthLoading !== null}
          />
          <Field
            id="password"
            label="Password"
            type="password"
            required
            minLength={8}
            autoComplete={isSignup ? "new-password" : "current-password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder={isSignup ? "At least 8 characters" : "••••••••"}
            disabled={loading || oauthLoading !== null}
            hint={
              !isSignup ? (
                <Link
                  to="/forgot-password"
                  className="text-[12px] text-muted hover:text-primary transition-colors"
                >
                  Forgot password?
                </Link>
              ) : undefined
            }
          />
          <PrimaryButton type="submit" loading={loading} disabled={oauthLoading !== null}>
            {loading ? "Please wait…" : isSignup ? "Create account →" : "Continue →"}
          </PrimaryButton>
        </form>

        <p className="pt-2 text-center text-[11px] text-muted leading-relaxed">
          By continuing, you agree to our{" "}
          <Link to="/" className="text-foreground/80 hover:text-foreground underline-offset-4 hover:underline">
            Terms
          </Link>{" "}
          and{" "}
          <Link to="/" className="text-foreground/80 hover:text-foreground underline-offset-4 hover:underline">
            Privacy Policy
          </Link>
          .
        </p>
      </div>
    </AuthShell>
  );
}
