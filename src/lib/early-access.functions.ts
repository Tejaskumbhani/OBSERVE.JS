import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";

export const subscribeEarlyAccess = createServerFn({ method: "POST" })
  .inputValidator((input: { email: string; feature?: string }) => {
    const email = typeof input?.email === "string" ? input.email.trim().toLowerCase() : "";
    const feature =
      typeof input?.feature === "string" && input.feature.trim().length > 0
        ? input.feature.trim().slice(0, 64)
        : null;
    const ok = /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) && email.length <= 254;
    if (!ok) throw new Error("Please enter a valid email address.");
    return { email, feature };
  })
  .handler(async ({ data }) => {
    const { checkRateLimit, clientIp } = await import("@/lib/rate-limit.server");
    let ip = "unknown";
    try {
      ip = clientIp(getRequest());
    } catch {}
    // 5 signups per hour per IP, 3 per hour per email
    const ipOk = await checkRateLimit(`early:ip:${ip}`, 5, 3600);
    const emailOk = await checkRateLimit(`early:email:${data.email}`, 3, 3600);
    if (!ipOk || !emailOk) {
      throw new Error("Too many attempts. Please try again later.");
    }

    const { createClient } = await import("@supabase/supabase-js");
    const url = process.env.SUPABASE_URL;
    const key = process.env.SUPABASE_PUBLISHABLE_KEY;
    if (!url || !key) throw new Error("Server not configured.");
    const supabase = createClient(url, key, {
      auth: { persistSession: false, autoRefreshToken: false, storage: undefined },
    });
    const { error } = await supabase
      .from("early_access_signups")
      .insert({ email: data.email, feature: data.feature });
    if (error) throw new Error("Could not save signup. Please try again.");
    return { ok: true as const };
  });
