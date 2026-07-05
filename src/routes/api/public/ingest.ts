import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

const eventSchema = z.object({
  type: z.enum(["pageview", "click", "form_submit", "error", "network", "custom", "session_start"]),
  site_id: z.string().uuid(),
  external_session_id: z.string().max(128).optional(),
  path: z.string().max(2048).optional(),
  element: z.string().max(512).optional(),
  data: z.record(z.unknown()).default({}),
  metadata: z.record(z.unknown()).default({}),
  timestamp: z.string().datetime().optional(),
});

const payloadSchema = z.object({
  events: z.array(eventSchema).max(100),
});

export const Route = createFileRoute("/api/public/ingest")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const url = new URL(request.url);
        const key = url.searchParams.get("key");

        if (!key) {
          return new Response("Missing tracking key", { status: 400 });
        }

        const { checkRateLimit } = await import("@/lib/rate-limit.server");
        // 600 requests per minute per tracking key
        const allowed = await checkRateLimit(`ingest:${key}`, 600, 60);
        if (!allowed) {
          return new Response("Too Many Requests", {
            status: 429,
            headers: { "retry-after": "60" },
          });
        }

        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

        // Validate site key
        const { data: site, error: siteError } = await supabaseAdmin
          .from("sites")
          .select("id, team_id, settings")
          .eq("tracking_key", key)
          .maybeSingle();

        if (siteError || !site) {
          return new Response("Invalid tracking key", { status: 401 });
        }

        const body = await request.json();
        const parsed = payloadSchema.safeParse(body);
        if (!parsed.success) {
          return new Response(JSON.stringify({ errors: parsed.error.issues }), {
            status: 400,
            headers: { "content-type": "application/json" },
          });
        }

        const events = parsed.data.events;
        const externalSessionId = events.find((e) => e.external_session_id)?.external_session_id;
        const sessionId = externalSessionId || `obs_${crypto.randomUUID()}`;

        // Upsert session
        if (externalSessionId) {
          const pageviewCount = events.filter((e) => e.type === "pageview").length;
          const { error: sessionError } = await supabaseAdmin
            .from("sessions")
            .upsert(
              {
                site_id: site.id,
                session_id: externalSessionId,
                pageviews: pageviewCount,
                ended_at: new Date().toISOString(),
              },
              { onConflict: "site_id, session_id" }
            );
          if (sessionError) {
            console.error("[ingest] session upsert error:", sessionError);
          }
        }

        // Resolve session uuid for events
        const { data: session } = await supabaseAdmin
          .from("sessions")
          .select("id")
          .eq("site_id", site.id)
          .eq("session_id", sessionId)
          .maybeSingle();

        const rows = events.map((event) => ({
          site_id: site.id,
          session_id: session?.id || null,
          external_session_id: event.external_session_id || sessionId,
          type: event.type,
          path: event.path?.slice(0, 2048) || null,
          element: event.element?.slice(0, 512) || null,
          data: event.data as any,
          metadata: event.metadata as any,
          timestamp: event.timestamp || new Date().toISOString(),
        }));

        const { error: insertError } = await supabaseAdmin.from("events").insert(rows as any);
        if (insertError) {
          console.error("[ingest] insert error:", insertError);
          return new Response("Failed to store events", { status: 500 });
        }

        return new Response(null, { status: 204 });
      },
    },
  },
});
