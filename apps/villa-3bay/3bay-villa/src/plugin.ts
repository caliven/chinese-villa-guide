/**
 * 三开间别墅 → VillaPlugin 适配。生成器与 LayoutDraft 仍在本包；壳只认插件接口。
 */
import type { VillaCapabilities } from "../../../../packages/villa-shell/src/capabilities.ts";
import type { VillaPlugin, VillaSchemeMeta } from "../../../../packages/villa-shell/src/plugin.ts";
import { markSchemeDirty } from "../../../../packages/villa-shell/src/events.ts";
import { createVillaDocumentPort, type VillaPortHost } from "./villa-adapter.ts";

export const anhuaMainMeta: VillaSchemeMeta = {
  id: "villa-3bay",
  title: "三开间别墅",
  shortTitle: "三开间别墅",
  entryPath: "/villa-3bay/",
  originalsPath: "/villa-3bay/original-materials/",
};

/** 产品壳 capabilities：实景功能超集。 */
export const anhuaMainProductCapabilities: VillaCapabilities = {
  annex: true,
  units: false,
  livingVoid: true,
  portico: true,
  exteriorManaged: true,
  garage: true,
  rearBank: false,
  sun: true,
  realScene: true,
  review: true,
  sources: true,
  originals: true,
  dimensions: true,
};

export type AnhuaMainPluginDeps = VillaPortHost & {
  buildSiteScene?: () => { root: unknown };
  buildHouseScene?: (level?: number) => { root: unknown };
  renderFloorPlan?: (level: number) => string;
  dimensionsPanelHtml?: () => string;
};

export function createAnhuaMainPlugin(deps: AnhuaMainPluginDeps): VillaPlugin {
  const schemeId = anhuaMainMeta.id;
  return {
    meta: anhuaMainMeta,
    capabilities: anhuaMainProductCapabilities,
    createDocumentPort(host) {
      const port = createVillaDocumentPort({
        getDraft: deps.getDraft,
        getFloor: host.getFloor,
        commitDraft: draft => {
          deps.commitDraft(draft);
          markSchemeDirty(schemeId, "layout");
        },
        redraw: () => {
          deps.redraw();
          host.redraw();
        },
        toast: message => {
          deps.toast(message);
          host.toast(message);
        },
        applyEditorFloor: deps.applyEditorFloor,
      });
      return port;
    },
    buildSite() {
      return deps.buildSiteScene?.() ?? { root: null };
    },
    buildHouse(level) {
      return deps.buildHouseScene?.(level) ?? { root: null };
    },
    renderFloorPlan: deps.renderFloorPlan
      ? level => deps.renderFloorPlan!(level)
      : undefined,
    dimensionsPanelHtml: deps.dimensionsPanelHtml,
  };
}

/** 供宿主方案列表使用的轻量描述（无需 Three／草稿）。 */
export function anhuaMainPluginDescriptor(): Pick<VillaPlugin, "meta" | "capabilities"> {
  return { meta: anhuaMainMeta, capabilities: anhuaMainProductCapabilities };
}
