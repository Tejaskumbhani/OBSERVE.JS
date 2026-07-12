"use client";

import { useEffect, useRef, useState } from "react";
import { Observe } from "@observejs/browser";
import type { ObserveConfig, Plugin } from "@observejs/browser";
import { usePageView } from "./use-page-view";

export interface ObserveProviderProps extends Omit<ObserveConfig, "apiKey"> {
  /** Your Observe.js tracking key (use NEXT_PUBLIC_OBSERVE_API_KEY). */
  apiKey: string;
  /** Disable the SDK (e.g. in development). Defaults to false. */
  disabled?: boolean;
  /** Disable automatic page-view tracking on route changes. Defaults to false. */
  disablePageViews?: boolean;
  /** Extra plugins to register alongside the defaults. */
  plugins?: Plugin[];
  children?: React.ReactNode;
}

/**
 * Initializes the Observe.js browser SDK once on mount and automatically
 * tracks page views on Next.js App Router navigation.
 */
export function ObserveProvider({
  apiKey,
  apiUrl = "https://observejs.lovable.app/api/public",
  disabled,
  disablePageViews,
  plugins,
  children,
  ...rest
}: ObserveProviderProps) {
  const initialized = useRef(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setReady(false);
    if (disabled || initialized.current || !apiKey) return;
    initialized.current = true;

    let cancelled = false;

    (async () => {
      const extras: Plugin[] = [];
      try {
        const mod: { autoTrackPlugin?: () => Plugin } = await import(
          /* webpackIgnore: false */ "@observejs/plugin-auto-track"
        ).catch(() => ({}) as { autoTrackPlugin?: () => Plugin });
        if (mod.autoTrackPlugin) extras.push(mod.autoTrackPlugin());
      } catch {
        /* optional dep not installed */
      }

      if (cancelled) return;

      Observe.init({
        apiKey,
        apiUrl,
        plugins: [...extras, ...(plugins ?? [])],
        ...rest,
      });
      setReady(true);
    })();

    return () => {
      cancelled = true;
      try {
        Observe.shutdown?.();
      } catch {
        /* noop */
      }
      initialized.current = false;
      setReady(false);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [apiKey, apiUrl, disabled]);

  return (
    <>
      {ready && !disabled && !disablePageViews ? <PageViewTracker /> : null}
      {children}
    </>
  );
}

function PageViewTracker() {
  usePageView();
  return null;
}
