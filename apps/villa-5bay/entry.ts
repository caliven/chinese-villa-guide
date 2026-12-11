/**
 * 五开间别墅插件入口。
 * - 默认 preferHostPages：宿主页跑场地／户型／原始资料。
 * - ?mount=1 全程整包（完整检查器／版本存盘）。
 */
import type { VillaMountHandle, VillaPlugin } from "../../packages/villa-shell/src/plugin.ts";
import {
  duplexMeta,
  duplexProductCapabilities,
  dimensionsPanelHtml,
} from "./geometry.ts";

/** 对外资源前缀保持历史 URL，避免打断书签与存盘接口。 */
export const duplexAssetBase = "/villa-5bay/";

function wantFullMount() {
  const q = new URLSearchParams(location.search);
  return q.get("mount") === "1" || q.get("hostPages") === "0";
}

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

/** 默认产品路径：宿主页；保留 mount 供 ?mount=1 与必要时回退。 */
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

/** 按 URL 选择默认宿主页或全程整包。 */
export async function createDuplexDefaultPlugin(): Promise<VillaPlugin> {
  if (wantFullMount()) return createDuplexHostPlugin();
  return createDuplexHostPagesPlugin();
}

export type { VillaMountHandle };
