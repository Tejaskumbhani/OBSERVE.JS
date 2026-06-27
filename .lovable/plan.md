# Observe.js — Next Phases

Six small phases, shippable in order. Each phase ends in a working, testable state.

---

## Phase 1 — Forgot password flow

- "Forgot password?" link on the sign-in form.
- New public route `/forgot-password` — email input, calls password reset, shows "check your email" confirmation.
- New public route `/reset-password` — detects the recovery token in the URL, lets the user set a new password, then redirects to the dashboard.
- Email branding stays on the Lovable default sender for now (custom domain comes in Phase 5).

## Phase 2 — Account settings page

New protected route `/settings` with three sections:
- **Profile** — display name, avatar URL.
- **Security** — change email, change password.
- **Session** — sign out from this device.

Add a user menu (avatar + dropdown) in the dashboard header linking to Settings and Sign out, replacing the bare "Sign out" button.

## Phase 3 — First-run onboarding ✅

When a brand-new user lands on `/dashboard` with no sites yet, show a 3-step wizard instead of the empty state:
1. Name your site → creates the site row, surfaces the tracking key.
2. Copy & paste the snippet (with one-click copy).
3. "Waiting for your first event…" — polls the events table and auto-advances to the live dashboard the moment the first pageview arrives.

## Phase 4 — Team invites ✅

- Settings → Team tab: list members, roles, pending invites.
- "Invite by email" form — creates an `invitations` row with a token, sends an invite email.
- Public `/invite/:token` route — if signed out, prompts sign-in/sign-up; on accept, adds the user to `team_members` with the invited role.
- Owner/admin can revoke invites and remove members.

## Phase 5 — Custom email branding

- Set up a sender domain (e.g. `notify.yourdomain.com`) via the email setup dialog.
- Once DNS verifies, scaffold branded auth email templates (signup confirm, password reset, magic link, invite) styled to match Observe.js.
- Invite emails from Phase 4 automatically pick up the branded sender.

## Phase 6 — Publish

Final website-metadata pass (titles, OG tags, favicon), then publish to the live URL.

---

## Technical notes

- **Phase 1**: `supabase.auth.resetPasswordForEmail(email, { redirectTo: \`${origin}/reset-password\` })` and `supabase.auth.updateUser({ password })`. Both routes are public (top-level, not under `_authenticated/`), `ssr: false` to match `/auth`.
- **Phase 2**: Protected routes under `src/routes/_authenticated/settings.*.tsx`. Profile updates go through a `createServerFn` with `requireSupabaseAuth` writing to `profiles`.
- **Phase 3**: Reuses the existing `sites` table and `/api/public/ingest` endpoint. Polling uses TanStack Query with a short `refetchInterval` until the first event arrives, then stops.
- **Phase 4**: New `invitations` table (team_id, email, role, token, expires_at, accepted_at) with RLS — only team admins/owners can read/insert; invitee reads via token only. Accept flow runs in a `requireSupabaseAuth` server fn that validates token + adds to `team_members`.
- **Phase 5**: `email_domain--setup_email_infra` + `scaffold_auth_email_templates` after the user completes the setup dialog.

---

## Recommended start

Phase 1 is the smallest and unblocks real users who forget their password. Reply "go" to start there, or name a different phase to jump to.
