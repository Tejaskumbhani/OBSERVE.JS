# Observe.js — Full User Flow (Phases 1–4 complete)

## Phase status
- ✅ Phase 1 — Navigation & architecture (sidebar groups, route stubs, project enforcement)
- ✅ Phase 2 — Dashboard polish, onboarding wizard, empty states (NoProjectSelected + ComingSoon)
- ✅ Phase 3 — Settings reorganization (GitHub/Vercel-style categories), Sessions, Errors, Replay redesign
- ✅ Phase 4 — SDK page (under /workspace/sdk), Coming Soon pages (network, performance, ai-insights)

---

## End-to-end user flow

### 1. Discovery (public)
`/` → `/features` → `/integrations` → `/pricing` → `/docs` → `/about` → `/contact`
Every CTA ("Start Free", "Get Started") routes to `/auth`.

### 2. Authentication
- Route: `/auth` (Google, GitHub, Email/Password via Lovable Cloud).
- On success, `_authenticated/route.tsx` gate confirms `supabase.auth.getUser()`.
- Redirect target: `sessionStorage.post_auth_redirect` or default `/dashboard`.

### 3. First-time setup (auto-detected by AdminShell)
1. `getUserTeams()` → if 0 workspaces → push to `/onboarding`.
2. `getTeamSites(activeWorkspace)` → if 0 projects → show **NoProjectSelected** empty state with [Select project] · [Create project] · [Install SDK].
3. If ≥1 project → render the requested page.

### 4. Onboarding wizard (`/onboarding`, 6 steps)
Workspace → Invite team → Project → Install SDK → Verify → Live events → `/dashboard`.
Persists `User → Workspace → Project → (Production env)` hierarchy.

### 5. Authenticated shell
- **Topbar**: Workspace / Project / Environment selectors, ⌘K search, notifications, profile menu.
- **Sidebar (Product)**: Dashboard, Realtime, Sessions, Funnels, Heatmaps, Errors, Feature Usage, User Journey, SDK.
- **Sidebar (Coming Soon)**: Network, Performance, AI Insights.
- **Sidebar (Workspace)**: Members, Usage, Settings.
- Workspace + Project + Environment persisted to `localStorage`.

### 6. Hierarchy invariant (enforced by AdminShell)
```
User → Workspace → Project → Environment → Analytics page
```
Any analytics route without an active Project renders `NoProjectSelected` instead of empty charts. Pages that don't need a project (`/workspace/*`, Coming Soon teasers) opt out with `requireProject={false}`.

### 7. Daily usage paths
- `/dashboard` — KPIs, recent events, project switcher panel.
- `/realtime` — live metrics (refresh every 10s).
- `/sessions` → click a row → `/replay` (rrweb player).
- `/errors` — grouped stack traces, severity, affected users.
- `/funnels`, `/heatmaps`, `/feature-usage`, `/journey` — segment-level analytics.
- `/network`, `/performance`, `/ai-insights` — Coming Soon teasers.

### 8. Settings (split by scope)
**Project Settings** (`/settings`): Workspace · Projects · Tracking Keys · Domains · SDK · API Keys · Members · Roles · Billing · Usage · Alerts · Integrations · Security · Audit Logs · Danger Zone (GitHub-org style).
**Workspace pages** (`/workspace/*`): members, projects, tracking-keys, domains, sdk, api-keys, usage, billing, audit-logs, notifications.

### 9. Cross-cutting
- ⌘K global search across projects, sessions, errors.
- Invite link flow: `/invite/$token` → auto-join → `/dashboard`.
- Notifications drawer; profile menu (account, theme, sign out).

### 10. Logout
`supabase.auth.signOut()` → clear `observe.activeWorkspaceId` / project IDs → `/auth`.

---

## Files of record
- `src/routes/_authenticated/route.tsx` — auth gate.
- `src/components/dashboard/admin-shell.tsx` — workspace/project enforcement + `requireProject` opt-out.
- `src/components/dashboard/shell.tsx` — sidebar groups + topbar selectors.
- `src/components/dashboard/empty-project.tsx` — `NoProjectSelected` + `ComingSoon`.
- `src/routes/_authenticated/onboarding.tsx` — 6-step wizard.
- `src/routes/_authenticated/{dashboard,realtime,sessions,replay,errors,funnels,heatmaps,feature-usage,journey,sdk,network,performance,ai-insights,settings}.tsx`
- `src/routes/_authenticated/workspace.*.tsx` — workspace-scoped settings pages.
