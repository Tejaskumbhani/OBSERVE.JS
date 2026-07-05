/**
 * Ad-hoc Postgres token-bucket rate limiter. Server-only.
 * Fails open on DB errors — we prefer availability over strict limits.
 */
export async function checkRateLimit(
  key: string,
  max: number,
  windowSeconds: number,
): Promise<boolean> {
  try {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data, error } = await supabaseAdmin.rpc("check_rate_limit", {
      _key: key.slice(0, 200),
      _max: max,
      _window_seconds: windowSeconds,
    });
    if (error) {
      console.error("[rate-limit] rpc error:", error);
      return true; // fail open
    }
    return data !== false;
  } catch (err) {
    console.error("[rate-limit] exception:", err);
    return true;
  }
}

export function clientIp(request: Request): string {
  const h = request.headers;
  return (
    h.get("cf-connecting-ip") ||
    h.get("x-real-ip") ||
    h.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    "unknown"
  );
}
