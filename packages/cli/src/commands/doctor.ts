import path from "node:path";
import { existsSync, readFileSync } from "node:fs";
import { c, heading, log, ok, warn, fail } from "../utils/log.js";
import { detectPackageManager, detectProject } from "../utils/detect.js";

export async function runDoctor(cwd: string): Promise<number> {
  heading("Observe.js doctor");

  let issues = 0;

  const project = detectProject(cwd);
  if (!project.hasPackageJson) {
    fail("No package.json found.");
    return 1;
  }

  const pkg = JSON.parse(readFileSync(path.join(cwd, "package.json"), "utf8"));
  const deps: Record<string, string> = { ...(pkg.dependencies ?? {}), ...(pkg.devDependencies ?? {}) };

  check("Next.js detected", project.isNext, () => issues++);
  check("App Router detected", project.isAppRouter, () => issues++);
  check(`Package manager: ${detectPackageManager(cwd)}`, true);
  check("@observejs/nextjs installed", "@observejs/nextjs" in deps, () => issues++);
  check("@observejs/browser installed", "@observejs/browser" in deps, () => issues++);
  check("@observejs/plugin-auto-track installed", "@observejs/plugin-auto-track" in deps, () => issues++);

  const envPath = path.join(cwd, ".env.local");
  const envOk = existsSync(envPath) && /NEXT_PUBLIC_OBSERVE_API_KEY=.+/.test(readFileSync(envPath, "utf8"));
  check("NEXT_PUBLIC_OBSERVE_API_KEY set in .env.local", envOk, () => issues++);

  if (project.appDir) {
    const layouts = ["layout.tsx", "layout.jsx", "layout.js", "layout.ts"];
    let layoutHas = false;
    for (const f of layouts) {
      const p = path.join(cwd, project.appDir, f);
      if (existsSync(p) && /ObserveProvider/.test(readFileSync(p, "utf8"))) {
        layoutHas = true;
        break;
      }
    }
    check("<ObserveProvider> present in root layout", layoutHas, () => issues++);
  }

  log("");
  if (issues === 0) {
    ok(c.bold("All checks passed."));
    return 0;
  }
  warn(`${issues} issue${issues === 1 ? "" : "s"} found. Run ${c.bold("npx observejs init")} to fix.`);
  return 1;
}

function check(label: string, pass: boolean, onFail?: () => void) {
  if (pass) {
    ok(label);
  } else {
    log(`${c.red("✖")} ${label}`);
    onFail?.();
  }
}
