/**
 * POST /api/public/v1/ingest
 *
 * Versioned event ingestion endpoint. Public — auth is enforced by the
 * pipeline via the `x-observe-key` header (or `?key=` query for sendBeacon).
 * CORS is wide-open so any origin (customer websites, mobile webviews,
 * server-side wrappers) can send events.
 */

import { createFileRoute } from "@tanstack/react-router";
import { runIngestion } from "@/lib/ingestion";

const CORS_HEADERS = {
  "access-control-allow-origin": "*",
  "access-control-allow-methods": "POST, OPTIONS",
  "access-control-allow-headers":
    "content-type, x-observe-key, x-observe-sdk, x-observe-env, x-observe-schema, x-observe-batch-id",
  "access-control-max-age": "86400",
} as const;

function json(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json", ...CORS_HEADERS },
  });
}

export const Route = createFileRoute("/api/public/v1/ingest")({
  server: {
    handlers: {
      OPTIONS: async () => new Response(null, { status: 204, headers: CORS_HEADERS }),

      POST: async ({ request }) => {
        try {
          const url = new URL(request.url);
          const key =
            request.headers.get("x-observe-key") || url.searchParams.get("key") || "";
          const { checkRateLimit, clientIp } = await import("@/lib/rate-limit.server");
          const bucket = key ? `ingestv1:${key}` : `ingestv1:ip:${clientIp(request)}`;
          const allowed = await checkRateLimit(bucket, 600, 60);
          if (!allowed) {
            return new Response(
              JSON.stringify({ error: "rate limited", code: "rate_limited" }),
              {
                status: 429,
                headers: {
                  "content-type": "application/json",
                  "retry-after": "60",
                  ...CORS_HEADERS,
                },
              },
            );
          }
          const result = await runIngestion(request);
          return json(result.status, result.body);
        } catch (err) {
          // Pipeline must never throw, but be defensive.
          console.error("[ingest] unexpected error:", err);
          return json(500, { error: "internal error", code: "internal_error" });
        }
      },
    },
  },
});
