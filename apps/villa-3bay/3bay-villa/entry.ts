/**
 * 三开间别墅插件入口。
 * - 默认整包 mount（场地开关／拆分／尺寸／户型编辑完整）。
 * - ?hostPages=1 精简宿主页（能力未迁完，日常勿用）。
 * - ?mount=1 与默认等价。
 */
import type { VillaMountHandle, VillaPlugin } from "../../../packages/villa-shell/src/plugin.ts";
import {
  anhuaMainMeta,
  anhuaMainProductCapabilities,
  villaParamsPanelHtml,
} from "./geometry.ts";

/** 对外资源前缀 `/villa-3bay/`（旧链 `/villa-3d/` 仍别名）。 */
export const anhuaAssetBase = "/villa-3bay/";

export function createAnhuaHostPlugin(): VillaPlugin {
  return {
    meta: anhuaMainMeta,
    capabilities: anhuaMainProductCapabilities,
    preferHostPages: false,
    createDocumentPort() {
      throw new Error("整包模式 DocumentPort 在 mount 后由 getDocumentPort() 提供");
    },
    async buildSite() {
      const { buildAnhuaShellSite } = await import("./src/shell-scene.ts");
      return buildAnhuaShellSite();
    },
    dimensionsPanelHtml: () => villaParamsPanelHtml(),
    async mount(root, options) {
      (globalThis as { __VILLA_SHELL_HOST__?: boolean }).__VILLA_SHELL_HOST__ = true;
      const { mountAnhuaMain } = await import("./geometry.ts");
      const tab = options?.tab === "review" ? "design" : options?.tab;
      return mountAnhuaMain(root, {
        tab,
        assetBase: options?.assetBase ?? anhuaAssetBase,
      });
    },
  };
}

/** 默认产品路径：宿主页 + 必要时回退 mount。 */
export async function createAnhuaHostPagesPlugin(): Promise<VillaPlugin> {
  const {
    buildAnhuaShellSite,
    renderAnhuaShellFloorPlan,
    createAnhuaShellDocumentPort,
  } = await import("./src/shell-scene.ts");

  return {
    meta: anhuaMainMeta,
    capabilities: anhuaMainProductCapabilities,
    preferHostPages: true,
    createDocumentPort: host => createAnhuaShellDocumentPort(host),
    buildSite: () => buildAnhuaShellSite(),
    buildHouse: () => buildAnhuaShellSite({ withLabels: false }),
    renderFloorPlan: level => renderAnhuaShellFloorPlan(level),
    dimensionsPanelHtml: () => villaParamsPanelHtml(),
    async mount(root, options) {
      (globalThis as { __VILLA_SHELL_HOST__?: boolean }).__VILLA_SHELL_HOST__ = true;
      const { mountAnhuaMain } = await import("./geometry.ts");
      const tab = options?.tab === "review" ? "design" : options?.tab;
      return mountAnhuaMain(root, {
        tab,
        assetBase: options?.assetBase ?? anhuaAssetBase,
      });
    },
  };
}

/**
 * 默认全程整包：场地开关／拆分／尺寸应用／户型编辑都在 mount 内。
 * 精简宿主页仍可用 `?hostPages=1` 验证；`?mount=1` 与默认等价。
 */
export async function createAnhuaDefaultPlugin(): Promise<VillaPlugin> {
  if (new URLSearchParams(location.search).get("hostPages") === "1") {
    return createAnhuaHostPagesPlugin();
  }
  return createAnhuaHostPlugin();
}

export type { VillaMountHandle };
