import { existsSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import path from "node:path";

export function readFileSafe(p: string): string | null {
  try {
    return readFileSync(p, "utf8");
  } catch {
    return null;
  }
}

export function writeFile(p: string, contents: string) {
  mkdirSync(path.dirname(p), { recursive: true });
  writeFileSync(p, contents);
}

export function upsertEnvVar(filePath: string, key: string, value: string): "added" | "updated" | "unchanged" {
  const existing = existsSync(filePath) ? readFileSync(filePath, "utf8") : "";
  const lines = existing.split(/\r?\n/);
  const re = new RegExp(`^${key}=(.*)$`);
  let updated = false;
  let unchanged = false;
  const out = lines.map((line) => {
    const m = line.match(re);
    if (!m) return line;
    if (m[1] === value) {
      unchanged = true;
      return line;
    }
    updated = true;
    return `${key}=${value}`;
  });
  if (!updated && !unchanged) {
    if (out.length && out[out.length - 1] !== "") out.push("");
    out.push(`${key}=${value}`);
    writeFile(filePath, out.join("\n"));
    return "added";
  }
  writeFile(filePath, out.join("\n"));
  return unchanged ? "unchanged" : "updated";
}
