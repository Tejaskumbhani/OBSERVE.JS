import type { Logger } from "../types";

const PREFIX = "[observe]";

export function createLogger(debug: boolean): Logger {
  const noop = () => {};
  if (!debug) {
    return {
      debug: noop,
      info: noop,
      // warnings/errors still surface so customers can diagnose misuse
      warn: (...a) => console.warn(PREFIX, ...a),
      error: (...a) => console.error(PREFIX, ...a),
    };
  }
  return {
    debug: (...a) => console.debug(PREFIX, ...a),
    info: (...a) => console.info(PREFIX, ...a),
    warn: (...a) => console.warn(PREFIX, ...a),
    error: (...a) => console.error(PREFIX, ...a),
  };
}

/** Wrap a function so any thrown error is logged but never escapes. */
export function safe<T extends (...args: any[]) => any>(fn: T, logger: Logger, label: string): T {
  return ((...args: unknown[]) => {
    try {
      const r = fn(...args);
      if (r && typeof (r as Promise<unknown>).then === "function") {
        return (r as Promise<unknown>).catch((e) => logger.error(`${label} failed:`, e));
      }
      return r;
    } catch (e) {
      logger.error(`${label} threw:`, e);
      return undefined;
    }
  }) as T;
}
