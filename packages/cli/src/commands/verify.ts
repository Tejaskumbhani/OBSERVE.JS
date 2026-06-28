import path from "node:path";
import { existsSync, readFileSync } from "node:fs";
import { c, fail, heading, log, ok, step, warn } from "../utils/log.js";

interface VerifyOptions {
  cwd: string;
  apiKey?: string;
  apiUrl?: string;
}

const DEFAULT_API_URL = "https://observejs.lovable.app";

export async function runVerify(opts: VerifyOptions): Promise<number> {
  heading("Observe.js verify");

  const apiUrl = (opts.apiUrl ?? process.env.OBSERVEJS_API_URL ?? DEFAULT_API_URL).replace(/\/+$/, "");
  const apiKey = opts.apiKey ?? loadKeyFromEnvFile(opts.cwd) ?? process.env.NEXT_PUBLIC_OBSERVE_API_KEY ?? process.env.OBSERVEJS_API_KEY;

  // 1. API key
  if (!apiKey) {
    fail("API key not found. Looked in .env.local, NEXT_PUBLIC_OBSERVE_API_KEY, OBSERVEJS_API_KEY.");
    return 1;
  }
  ok(`API key found (${mask(apiKey)})`);

  // 2. Health check
  step(`Checking ingest endpoint: ${apiUrl}/api/public/v1/health`);
  let health: Response;
  try {
    health = await fetch(`${apiUrl}/api/public/v1/health`, { method: "GET" });
  } catch (err) {
    fail(`Could not reach ${apiUrl}: ${(err as Error).message}`);
    return 1;
  }
  if (!health.ok) {
    fail(`Health check failed: HTTP ${health.status}`);
    return 1;
  }
  ok("Ingest endpoint reachable");

  // 3. Send a test event
  step("Sending test event…");
  const event = {
    schemaVersion: 1,
    sdk: { name: "@observejs/cli", version: "0.1.0" },
    sentAt: new Date().toISOString(),
    events: [
      {
        type: "cli_verify",
        name: "cli.verify",
        ts: new Date().toISOString(),
        properties: { source: "@observejs/cli", node: process.version, platform: process.platform },
      },
    ],
  };

  let res: Response;
  try {
    res = await fetch(`${apiUrl}/api/public/v1/ingest`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-observe-key": apiKey,
        "x-observe-sdk": "@observejs/cli@0.1.0",
        "x-observe-env": process.env.NODE_ENV ?? "development",
      },
      body: JSON.stringify(event),
    });
  } catch (err) {
    fail(`Network error sending test event: ${(err as Error).message}`);
    return 1;
  }

  if (res.status === 401 || res.status === 403) {
    fail(`Tracking key rejected (HTTP ${res.status}). Double-check the value in .env.local.`);
    return 1;
  }
  if (!res.ok && res.status !== 202) {
    fail(`Ingest returned HTTP ${res.status}`);
    try {
      log(c.dim(`  ${await res.text()}`));
    } catch {
      /* noop */
    }
    return 1;
  }
  ok("Test event accepted");

  heading("Installation verified");
  log(`  Open ${c.cyan("https://observejs.lovable.app")} → Realtime to see the event.`);
  return 0;
}

function loadKeyFromEnvFile(cwd: string): string | null {
  const candidates = [".env.local", ".env.development.local", ".env"];
  for (const f of candidates) {
    const p = path.join(cwd, f);
    if (!existsSync(p)) continue;
    const txt = readFileSync(p, "utf8");
    const m = txt.match(/^\s*(?:NEXT_PUBLIC_)?OBSERVE(?:JS)?_API_KEY\s*=\s*(.+?)\s*$/m);
    if (m) return m[1].replace(/^['"]|['"]$/g, "");
  }
  return null;
}

function mask(key: string): string {
  if (key.length <= 8) return "••••";
  return `${key.slice(0, 4)}…${key.slice(-4)}`;
}

// referenced to suppress unused warnings in strict builds
void warn;
