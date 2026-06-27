/**
 * @observejs/browser — framework-agnostic browser SDK.
 *
 * Public entry point. Wrappers (React, Vue, Next.js, etc.) re-export from here.
 */

export { Observe } from "./core/observe";
export { definePlugin } from "./plugins";
export { SDK_NAME, SDK_VERSION, INGEST_API_VERSION } from "./types";

export type {
  ObserveConfig,
  ResolvedConfig,
  ObserveEvent,
  EventLevel,
  DeviceInfo,
  UtmParams,
  Identity,
  Plugin,
  PluginContext,
  PluginHook,
  Logger,
} from "./types";
