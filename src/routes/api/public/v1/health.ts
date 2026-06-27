/**
 * GET /api/public/v1/health
 *
 * Liveness probe for the ingestion platform. Returns 200 with a small JSON
 * payload describing the deployed schema/API version. Safe to poll.
 */

import { createFileRoute } from "@tanstack/react-router";
import { API_VERSION, SCHEMA_VERSION } from "@observejs/types";

const CORS_HEADERS = {
  "access-control-allow-origin": "*",
  "access-control-allow-methods": "GET, OPTIONS",
  "access-control-allow-headers": "content-type",
} as const;

export const Route = createFileRoute("/api/public/v1/health")({
  server: {
    handlers: {
      OPTIONS: async () => new Response(null, { status: 204, headers: CORS_HEADERS }),
      GET: async () =>
        new Response(
          JSON.stringify({
            status: "ok",
            apiVersion: API_VERSION,
            schemaVersion: SCHEMA_VERSION,
            time: new Date().toISOString(),
          }),
          { status: 200, headers: { "content-type": "application/json", ...CORS_HEADERS } },
        ),
    },
  },
});
