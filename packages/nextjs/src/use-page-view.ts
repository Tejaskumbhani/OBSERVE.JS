"use client";

import { useEffect } from "react";
import { Observe } from "@observejs/browser";
import { usePathname, useSearchParams } from "next/navigation";

/**
 * Fires an Observe.js `page_view` event whenever the App Router path or
 * search parameters change. Safe to use in any client component.
 */
export function usePageView(): void {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  useEffect(() => {
    if (!pathname) return;
    const search = searchParams?.toString();
    const path = search ? `${pathname}?${search}` : pathname;
    try {
      const api = Observe as unknown as {
        page?: (path: string) => void;
        track?: (name: string, props?: Record<string, unknown>) => void;
      };
      if (typeof api.page === "function") {
        api.page(path);
      } else if (typeof api.track === "function") {
        api.track("page_view", { path });
      }
    } catch {
      /* swallow — analytics must never break the host app */
    }
  }, [pathname, searchParams]);
}
