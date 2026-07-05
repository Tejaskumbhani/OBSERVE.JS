import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import observeLogo from "@/assets/observejs-logo.png.asset.json";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useQueryClient } from "@tanstack/react-query";
import { getInvitationByToken, acceptInvitation } from "@/lib/team.functions";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/invite/$token")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Team invite — Observe.js" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: InvitePage,
});

function InvitePage() {
  const { token } = Route.useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const fetchInvite = useServerFn(getInvitationByToken);
  const accept = useServerFn(acceptInvitation);

  const [loading, setLoading] = useState(true);
  const [invite, setInvite] = useState<any>(null);
  const [authed, setAuthed] = useState<boolean | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [accepting, setAccepting] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const [inv, { data: userData }] = await Promise.all([
          fetchInvite({ data: { token } }),
          supabase.auth.getUser(),
        ]);
        setInvite(inv);
        setAuthed(!!userData.user);
      } catch (err: any) {
        setError(err.message ?? "Could not load invitation.");
      } finally {
        setLoading(false);
      }
    })();
  }, [token, fetchInvite]);

  async function handleAccept() {
    setAccepting(true);
    setError(null);
    try {
      await accept({ data: { token } });
      await queryClient.invalidateQueries({ queryKey: ["teams"] });
      navigate({ to: "/dashboard" });
    } catch (err: any) {
      setError(err.message ?? "Could not accept invitation.");
      setAccepting(false);
    }
  }

  return (
    <div className="min-h-screen bg-background text-foreground flex items-center justify-center px-6">
      <div className="w-full max-w-md rounded-2xl border border-border bg-card p-8">
        <Link to="/" className="inline-flex items-center mb-6" aria-label="Observe.js home">
          <img src={observeLogo.url} alt="Observe.js" className="h-8 w-auto drop-shadow-[0_0_12px_rgba(139,92,246,0.35)]" />
        </Link>

        {loading && <p className="text-sm text-muted">Loading invitation…</p>}

        {!loading && !invite && (
          <div>
            <h1 className="text-2xl font-bold">Invitation not found</h1>
            <p className="mt-2 text-sm text-muted">
              This invite link is invalid or has been revoked.
            </p>
            <Link
              to="/"
              className="mt-6 inline-block text-sm text-primary hover:underline"
            >
              Go home
            </Link>
          </div>
        )}

        {!loading && invite && invite.acceptedAt && (
          <div>
            <h1 className="text-2xl font-bold">Already accepted</h1>
            <p className="mt-2 text-sm text-muted">
              This invitation has already been used.
            </p>
            <Link to="/dashboard" className="mt-6 inline-block text-sm text-primary hover:underline">
              Go to dashboard
            </Link>
          </div>
        )}

        {!loading && invite && !invite.acceptedAt && new Date(invite.expiresAt) < new Date() && (
          <div>
            <h1 className="text-2xl font-bold">Invitation expired</h1>
            <p className="mt-2 text-sm text-muted">
              Ask your team admin to send a new one.
            </p>
          </div>
        )}

        {!loading &&
          invite &&
          !invite.acceptedAt &&
          new Date(invite.expiresAt) >= new Date() && (
            <div>
              <h1 className="text-2xl font-bold">Join {invite.teamName ?? "the team"}</h1>
              <p className="mt-2 text-sm text-muted">
                You've been invited as <span className="text-foreground font-medium">{invite.role}</span>.
                Sent to <span className="text-foreground">{invite.email}</span>.
              </p>

              {error && (
                <div className="mt-4 rounded-md border border-destructive/50 bg-destructive/10 px-4 py-3 text-sm text-destructive">
                  {error}
                </div>
              )}

              {authed ? (
                <button
                  onClick={handleAccept}
                  disabled={accepting}
                  className="mt-6 w-full rounded-lg bg-primary px-5 py-3 text-sm font-bold text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
                >
                  {accepting ? "Joining…" : "Accept invitation"}
                </button>
              ) : (
                <div className="mt-6 space-y-3">
                  <p className="text-xs text-muted">
                    Sign in or create an account to accept this invitation.
                  </p>
                  <Link
                    to="/auth"
                    onClick={() => {
                      window.sessionStorage.setItem(
                        "post_auth_redirect",
                        `/invite/${token}`,
                      );
                    }}
                    className="block w-full text-center rounded-lg bg-primary px-5 py-3 text-sm font-bold text-primary-foreground hover:bg-primary/90"
                  >
                    Sign in to accept
                  </Link>
                  <Link
                    to="/auth"
                    search={{ mode: "signup" }}
                    onClick={() => {
                      window.sessionStorage.setItem(
                        "post_auth_redirect",
                        `/invite/${token}`,
                      );
                    }}
                    className="block w-full text-center text-xs text-muted hover:text-foreground"
                  >
                    Or create a new account
                  </Link>
                </div>
              )}
            </div>
          )}
      </div>
    </div>
  );
}
