import { defineConfig } from "tsup";

export default defineConfig({
  entry: { index: "src/index.ts" },
  format: ["esm", "cjs"],
  dts: true,
  sourcemap: true,
  clean: true,
  target: "es2020",
  external: [
    "react",
    "next",
    "next/navigation",
    "@observejs/browser",
    "@observejs/plugin-auto-track",
  ],
});
