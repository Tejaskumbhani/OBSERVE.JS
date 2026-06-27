import type { DeviceInfo } from "../types";
import { parseUserAgent } from "./ua";
import { timezone } from "./time";

export function collectDeviceInfo(): DeviceInfo {
  const isBrowser = typeof window !== "undefined" && typeof navigator !== "undefined";
  const userAgent = isBrowser ? navigator.userAgent : "";
  const parsed = parseUserAgent(userAgent);
  const screen = isBrowser
    ? {
        width: window.screen?.width ?? 0,
        height: window.screen?.height ?? 0,
        dpr: window.devicePixelRatio ?? 1,
      }
    : { width: 0, height: 0, dpr: 1 };
  const language = isBrowser ? navigator.language || "en" : "en";

  return {
    ...parsed,
    screen,
    language,
    timezone: timezone(),
    userAgent,
  };
}
