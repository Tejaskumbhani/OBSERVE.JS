/**
 * Project-key resolution & authentication for the Ingestion API.
 *
 * Looks up the `tracking_key` -> site row, derives the workspace id and
 * environment, and rejects disabled projects. Designed so future key
 * rotation can be added without touching the route handler.
 */

import type { IngestRejectionCode } from "@observejs/types";

export interface ResolvedProject {
  siteId: string;
  teamId: string;       // = workspaceId
  trackingKey: string;
  settings: Record<string, unknown> | null;
}

export interface AuthResult {
  ok: boolean;
  project?: ResolvedProject;
  code?: IngestRejectionCode;
  message?: string;
}

/**
 * Authenticate an inbound ingestion request.
 *
 * Key sources (in order):
 *   1. `x-observe-key` header (preferred — matches the SDK)
 *   2. `key` query string (legacy / sendBeacon URL convention)
 */
export async function authenticateRequest(request: Request): Promise<AuthResult> {
  const key =
    request.headers.get("x-observe-key") ??
    new URL(request.url).searchParams.get("key");

  if (!key) return { ok: false, code: "missing_key", message: "Missing tracking key" };

  // Load the service-role client lazily inside the handler context.
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

  const { data: site, error } = await supabaseAdmin
    .from("sites")
    .select("id, team_id, tracking_key, settings")
    .eq("tracking_key", key)
    .maybeSingle();

  if (error || !site) {
    return { ok: false, code: "invalid_key", message: "Invalid tracking key" };
  }

  const settings = (site.settings as Record<string, unknown> | null) ?? null;
  if (settings && settings.disabled === true) {
    return { ok: false, code: "project_disabled", message: "Project disabled" };
  }

  return {
    ok: true,
    project: {
      siteId: site.id,
      teamId: site.team_id,
      trackingKey: site.tracking_key,
      settings,
    },
  };
}
