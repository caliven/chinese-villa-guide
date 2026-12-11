/**
 * 五开间别墅 → VillaPlugin 适配。场地／五开间生成仍在本包。
 */
import type { VillaCapabilities } from "../../../packages/villa-shell/src/capabilities.ts";
import type { VillaPlugin, VillaSchemeMeta } from "../../../packages/villa-shell/src/plugin.ts";
import { markSchemeDirty } from "../../../packages/villa-shell/src/events.ts";
import { createDuplexDocumentPort, type DuplexPortHost } from "./duplex-adapter.ts";

export const duplexMeta: VillaSchemeMeta = {
  id: "villa-5bay",
  title: "五开间别墅",
  shortTitle: "五开间别墅",
  entryPath: "/villa-5bay/",
  originalsPath: "/villa-5bay/original-materials/",
};

export const duplexProductCapabilities: VillaCapabilities = {
  annex: false,
  units: true,
  livingVoid: false,
  portico: false,
  exteriorManaged: true,
  garage: false,
  rearBank: true,
  sun: false,
  realScene: false,
  review: false,
  sources: false,
  originals: true,
  dimensions: true,
};

export type DuplexPluginDeps = DuplexPortHost & {
  buildSiteScene?: () => { root: unknown };
  buildHouseScene?: (level?: number) => { root: unknown };
  renderFloorPlan?: (level: number) => string;
  dimensionsPanelHtml?: () => string;
};

export function createDuplexPlugin(deps: DuplexPluginDeps): VillaPlugin {
  const schemeId = duplexMeta.id;
  return {
    meta: duplexMeta,
    capabilities: duplexProductCapabilities,
    createDocumentPort(host) {
      return createDuplexDocumentPort({
        getDraft: deps.getDraft,
        getVilla: deps.getVilla,
        getFloor: host.getFloor,
        getScope: deps.getScope,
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
      });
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

export function duplexPluginDescriptor(): Pick<VillaPlugin, "meta" | "capabilities"> {
  return { meta: duplexMeta, capabilities: duplexProductCapabilities };
}
