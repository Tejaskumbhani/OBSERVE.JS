import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

export type PackageManager = "pnpm" | "yarn" | "bun" | "npm";

export function detectPackageManager(cwd: string): PackageManager {
  if (existsSync(path.join(cwd, "pnpm-lock.yaml"))) return "pnpm";
  if (existsSync(path.join(cwd, "yarn.lock"))) return "yarn";
  if (existsSync(path.join(cwd, "bun.lockb")) || existsSync(path.join(cwd, "bun.lock"))) return "bun";
  const ua = process.env.npm_config_user_agent ?? "";
  if (ua.startsWith("pnpm")) return "pnpm";
  if (ua.startsWith("yarn")) return "yarn";
  if (ua.startsWith("bun")) return "bun";
  return "npm";
}

export function installCommand(pm: PackageManager, deps: string[]): string {
  const list = deps.join(" ");
  switch (pm) {
    case "pnpm":
      return `pnpm add ${list}`;
    case "yarn":
      return `yarn add ${list}`;
    case "bun":
      return `bun add ${list}`;
    default:
      return `npm install ${list}`;
  }
}

export interface ProjectInfo {
  hasPackageJson: boolean;
  isNext: boolean;
  isAppRouter: boolean;
  appDir: string | null; // "app" | "src/app" | null
  isTypescript: boolean;
}

export function detectProject(cwd: string): ProjectInfo {
  const pkgPath = path.join(cwd, "package.json");
  if (!existsSync(pkgPath)) {
    return { hasPackageJson: false, isNext: false, isAppRouter: false, appDir: null, isTypescript: false };
  }
  const pkg = JSON.parse(readFileSync(pkgPath, "utf8"));
  const deps = { ...(pkg.dependencies ?? {}), ...(pkg.devDependencies ?? {}) };
  const isNext = "next" in deps;
  const appDir = existsSync(path.join(cwd, "app"))
    ? "app"
    : existsSync(path.join(cwd, "src", "app"))
      ? "src/app"
      : null;
  return {
    hasPackageJson: true,
    isNext,
    isAppRouter: Boolean(appDir),
    appDir,
    isTypescript: existsSync(path.join(cwd, "tsconfig.json")),
  };
}
