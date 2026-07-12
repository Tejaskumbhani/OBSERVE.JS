import path from "node:path";
import { existsSync, readFileSync } from "node:fs";
import { c, fail, heading, log, ok, step, warn, sym } from "../utils/log.js";
import { detectPackageManager, detectProject, installCommand } from "../utils/detect.js";
import { ask, confirm } from "../utils/prompt.js";
import { readFileSafe, upsertEnvVar, writeFile } from "../utils/fs.js";
import { run } from "../utils/run.js";

interface InitOptions {
  cwd: string;
  apiKey?: string;
  yes?: boolean;
  skipInstall?: boolean;
}

export async function runInit(opts: InitOptions): Promise<number> {
  const { cwd } = opts;

  heading("Observe.js init");

  const project = detectProject(cwd);
  if (!project.hasPackageJson) {
    fail("No package.json found in this directory.");
    log(c.dim(`  Run this from the root of your project (cwd: ${cwd}).`));
    return 1;
  }

  // ─── Detection ──────────────────────────────────────────────────────────
  const pm = detectPackageManager(cwd);
  ok(`Detected package manager: ${c.bold(pm)}`);

  if (!project.isNext) {
    warn("Next.js not detected. The init flow is tuned for Next.js right now.");
    if (!opts.yes && !(await confirm("Continue anyway?", false))) return 1;
  } else {
    ok(`Detected ${c.bold("Next.js")}${project.isAppRouter ? ` (${c.bold("App Router")})` : ""}`);
  }
  if (project.appDir) ok(`App directory: ${c.bold(project.appDir)}`);

  // ─── API key ────────────────────────────────────────────────────────────
  let apiKey = opts.apiKey ?? process.env.OBSERVEJS_API_KEY ?? "";
  if (!apiKey) {
    apiKey = await ask(`${sym.info} Paste your Observe.js tracking key:`);
  }
  if (!apiKey) {
    fail("Tracking key is required. Get one at https://observejs.lovable.app");
    return 1;
  }

  // ─── Install ────────────────────────────────────────────────────────────
  const deps = ["@observejs/nextjs", "@observejs/browser", "@observejs/plugin-auto-track"];
  if (opts.skipInstall) {
    warn(`Skipping install. Run: ${c.bold(installCommand(pm, deps))}`);
  } else {
    step(`Installing: ${deps.join(", ")}`);
    const cmd = installCommand(pm, deps).split(" ");
    const code = await run(cmd[0], cmd.slice(1), cwd);
    if (code !== 0) {
      fail("Install failed. Re-run with the package manager directly to inspect output.");
      return code;
    }
    ok("Dependencies installed");
  }

  // ─── .env.local ─────────────────────────────────────────────────────────
  const envPath = path.join(cwd, ".env.local");
  const envResult = upsertEnvVar(envPath, "NEXT_PUBLIC_OBSERVE_API_KEY", apiKey);
  ok(`.env.local ${envResult} (NEXT_PUBLIC_OBSERVE_API_KEY)`);

  // ─── Inject provider ────────────────────────────────────────────────────
  if (project.appDir) {
    const ext = project.isTypescript ? "tsx" : "jsx";
    const providerPath = path.join(cwd, project.appDir, `observe-provider.${ext}`);
    if (!existsSync(providerPath)) {
      writeFile(providerPath, providerSource(project.isTypescript));
      ok(`Created ${path.relative(cwd, providerPath)}`);
    } else {
      log(`  ${c.dim("skip")} ${path.relative(cwd, providerPath)} already exists`);
    }

    const layoutPath = findLayout(cwd, project.appDir, project.isTypescript);
    if (layoutPath) {
      const patched = patchLayout(readFileSync(layoutPath, "utf8"));
      if (patched.changed) {
        writeFile(layoutPath, patched.contents);
        ok(`Wrapped <ObserveProvider> in ${path.relative(cwd, layoutPath)}`);
      } else if (patched.alreadyPresent) {
        log(`  ${c.dim("skip")} ${path.relative(cwd, layoutPath)} already wraps ObserveProvider`);
      } else {
        warn(`Couldn't safely patch ${path.relative(cwd, layoutPath)} — see snippet below.`);
        printManualLayout();
      }
    } else {
      warn("No root layout file found — add <ObserveProvider> manually:");
      printManualLayout();
    }
  } else {
    warn("App Router not detected. Add the provider to your root entry manually:");
    printManualLayout();
  }

  heading("Next steps");
  log(`  1. Start your dev server`);
  log(`  2. ${c.bold("npx observejs verify")} — confirms events reach the dashboard`);
  log(`  3. Open ${c.cyan("https://observejs.lovable.app")} to watch realtime events`);
  log("");
  ok(c.bold("Observe.js installed."));
  return 0;
}

function findLayout(cwd: string, appDir: string, ts: boolean): string | null {
  const candidates = [
    `layout.${ts ? "tsx" : "jsx"}`,
    "layout.tsx",
    "layout.jsx",
    "layout.js",
    "layout.ts",
  ];
  for (const f of candidates) {
    const p = path.join(cwd, appDir, f);
    if (existsSync(p)) return p;
  }
  return null;
}

function providerSource(ts: boolean): string {
  if (ts) {
    return `"use client";

import { ObserveProvider as Base } from "@observejs/nextjs";

export function ObserveProvider({ children }: { children: React.ReactNode }) {
  return (
    <Base
      apiKey={process.env.NEXT_PUBLIC_OBSERVE_API_KEY!}
      apiUrl="https://observejs.lovable.app/api/public"
    >
      {children}
    </Base>
  );
}
`;
  }
  return `"use client";

import { ObserveProvider as Base } from "@observejs/nextjs";

export function ObserveProvider({ children }) {
  return (
    <Base
      apiKey={process.env.NEXT_PUBLIC_OBSERVE_API_KEY}
      apiUrl="https://observejs.lovable.app/api/public"
    >
      {children}
    </Base>
  );
}
`;
}

function patchLayout(src: string): { contents: string; changed: boolean; alreadyPresent: boolean } {
  if (/ObserveProvider/.test(src)) {
    return { contents: src, changed: false, alreadyPresent: true };
  }
  // Add import after the last existing import statement.
  const importRegex = /^import .+;?\s*$/gm;
  let lastImportEnd = 0;
  let m: RegExpExecArray | null;
  while ((m = importRegex.exec(src)) !== null) {
    lastImportEnd = m.index + m[0].length;
  }
  const importLine = `\nimport { ObserveProvider } from "./observe-provider";`;
  let next = lastImportEnd
    ? src.slice(0, lastImportEnd) + importLine + src.slice(lastImportEnd)
    : `${importLine.trimStart()}\n${src}`;

  // Wrap {children} with <ObserveProvider>{children}</ObserveProvider>.
  const childrenRegex = /\{\s*children\s*\}/;
  if (!childrenRegex.test(next)) {
    return { contents: src, changed: false, alreadyPresent: false };
  }
  next = next.replace(childrenRegex, "<ObserveProvider>{children}</ObserveProvider>");
  return { contents: next, changed: true, alreadyPresent: false };
}

function printManualLayout() {
  log("");
  log(c.dim("    // app/layout.tsx"));
  log(c.dim("    import { ObserveProvider } from \"@observejs/nextjs\";"));
  log("");
  log(c.dim("    <ObserveProvider"));
  log(c.dim("      apiKey={process.env.NEXT_PUBLIC_OBSERVE_API_KEY!}"));
  log(c.dim("      apiUrl=\"https://observejs.lovable.app/api/public\""));
  log(c.dim("    >"));
  log(c.dim("      {children}"));
  log(c.dim("    </ObserveProvider>"));
  log("");
}

// (silence unused-import warning in some bundlers)
void readFileSafe;
