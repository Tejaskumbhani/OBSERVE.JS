// Ambient module shims so the package builds standalone without pulling
// `next` or `@observejs/plugin-auto-track` into the workspace install.
// Real types are provided by those packages at consumer install time.

declare module "next/navigation" {
  export function usePathname(): string | null;
  export function useSearchParams(): URLSearchParams | null;
}

declare module "@observejs/plugin-auto-track" {
  import type { Plugin } from "@observejs/browser";
  export function autoTrackPlugin(): Plugin;
}
