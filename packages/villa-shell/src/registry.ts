import type { VillaPlugin } from "./plugin.ts";

const plugins = new Map<string, VillaPlugin>();
let activeId: string | null = null;

export function registerPlugin(plugin: VillaPlugin) {
  plugins.set(plugin.meta.id, plugin);
  if (!activeId) activeId = plugin.meta.id;
}

export function listPlugins(): VillaPlugin[] {
  return [...plugins.values()];
}

export function getPlugin(id: string): VillaPlugin | undefined {
  return plugins.get(id);
}

export function getActivePlugin(): VillaPlugin | null {
  return activeId ? plugins.get(activeId) ?? null : null;
}

export function setActivePlugin(id: string): VillaPlugin {
  const plugin = plugins.get(id);
  if (!plugin) throw new Error(`未知别墅方案：${id}`);
  activeId = id;
  return plugin;
}

export function clearPluginRegistry() {
  plugins.clear();
  activeId = null;
}
