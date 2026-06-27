import type { Plugin } from "../types";

/** Helper that gives plugin authors type inference without boilerplate. */
export function definePlugin(plugin: Plugin): Plugin {
  return plugin;
}

export type { Plugin, PluginContext, PluginHook } from "../types";
