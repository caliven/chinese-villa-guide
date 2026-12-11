/**
 * 五开间别墅插件入口。
 * - 默认整包 mount（视角／检查器／户型编辑与独立站一致）。
 * - ?hostPages=1 精简宿主页（相机姿态与户型壳未迁完，日常勿用）。
 * - ?mount=1 与默认等价。
 */
import type { VillaMountHandle, VillaPlugin } from "../../packages/villa-shell/src/plugin.ts";
import {
  duplexMeta,
  duplexProductCapabilities,
  dimensionsPanelHtml,
} from "./geometry.ts";

/** 对外资源前缀保持历史 URL，避免打断书签与存盘接口。 */
export const duplexAssetBase = "/villa-5bay/";

export function createDuplexHostPlugin(): VillaPlugin {
  return {
    meta: duplexMeta,
    capabilities: duplexProductCapabilities,
    preferHostPages: false,
    createDocumentPort() {
      throw new Error("整包模式 DocumentPort 在 mount 后由 getDocumentPort() 提供");
    },
    async buildSite() {
      const { buildDuplexShellSite } = await import("./src/shell-scene.ts");
      return buildDuplexShellSite();
    },
    dimensionsPanelHtml,
    async mount(root, options) {
      (globalThis as { __VILLA_SHELL_HOST__?: boolean }).__VILLA_SHELL_HOST__ = true;
      const { mountDuplexApp } = await import("./geometry.ts");
      return mountDuplexApp(root, {
        tab: options?.tab,
        assetBase: options?.assetBase ?? duplexAssetBase,
      });
    },
  };
}

/** 精简宿主页；保留 mount 供切页回退。 */
export async function createDuplexHostPagesPlugin(): Promise<VillaPlugin> {
  const {
    buildDuplexShellSite,
    renderDuplexShellFloorPlan,
    createDuplexShellDocumentPort,
  } = await import("./src/shell-scene.ts");

  return {
    meta: duplexMeta,
    capabilities: duplexProductCapabilities,
    preferHostPages: true,
    createDocumentPort: host => createDuplexShellDocumentPort(host),
    buildSite: () => buildDuplexShellSite(),
    buildHouse: () => buildDuplexShellSite({ context: false }),
    renderFloorPlan: level => renderDuplexShellFloorPlan(level),
    dimensionsPanelHtml,
    async mount(root, options) {
      (globalThis as { __VILLA_SHELL_HOST__?: boolean }).__VILLA_SHELL_HOST__ = true;
      const { mountDuplexApp } = await import("./geometry.ts");
      return mountDuplexApp(root, {
        tab: options?.tab,
        assetBase: options?.assetBase ?? duplexAssetBase,
      });
    },
  };
}

/** 默认全程整包；`?hostPages=1` 才走精简宿主页。 */
export async function createDuplexDefaultPlugin(): Promise<VillaPlugin> {
  if (new URLSearchParams(location.search).get("hostPages") === "1") {
    return createDuplexHostPagesPlugin();
  }
  return createDuplexHostPlugin();
}

export type { VillaMountHandle };
