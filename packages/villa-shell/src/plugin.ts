import type { DocumentPort } from "../../plan-editor/src/document.ts";
import type { VillaCapabilities } from "./capabilities.ts";
import type { BuiltScene } from "./viewer-shell.ts";

export type VillaSchemeMeta = {
  id: string;
  title: string;
  /** 短名，用于顶栏方案切换 */
  shortTitle: string;
  /** 开发／静态入口相对仓库根的路径（合并过渡期） */
  entryPath: string;
  /** 原始资料浏览根（URL 或相对路径） */
  originalsPath?: string;
};

/**
 * 别墅插件：产品壳只认此接口。
 * 尺寸／户型 schema、场地与房屋生成均留在插件内。
 */
export type VillaPlugin = {
  meta: VillaSchemeMeta;
  capabilities: VillaCapabilities;
  /** 户型编辑 DocumentPort；宿主在分层户型页绑定 PlanSession。 */
  createDocumentPort(host: {
    getFloor(): number;
    redraw(): void;
    toast(message: string): void;
  }): DocumentPort;
  /** 由当前尺寸＋户型稿生成场地三维。 */
  buildSite(): BuiltScene | Promise<BuiltScene>;
  /** 由当前稿生成房屋／分层户型三维（可选；无则壳只显示场地）。 */
  buildHouse?(level?: number): BuiltScene | Promise<BuiltScene>;
  /** 2D 平面 SVG 字符串（当前层）；可选，插件也可自管平面 DOM。 */
  renderFloorPlan?(level: number): string;
  /** 尺寸抽屉扩展字段 HTML（插入统一抽屉）。 */
  dimensionsPanelHtml?(): string;
  /**
   * 挂到宿主内容区。返回句柄：尺寸面板、切页、卸载。
   * 资源前缀由宿主传入（如 /villa-3bay/），避免相对路径指到壳根。
   * preferHostPages=true 时：场地／户型／资料／实景由宿主页渲染；
   * 日照／设计沟通等仍可调用 mount 作回退。
   */
  mount?(
    root: HTMLElement,
    options?: { tab?: string; assetBase?: string },
  ): VillaMountHandle | Promise<VillaMountHandle>;
  /** 优先走宿主场地／户型页；完整能力页可仍保留 mount 回退。 */
  preferHostPages?: boolean;
};

export type VillaMountHandle = {
  openDimensions: () => void;
  setTab: (tab: string) => void;
  unmount: () => void;
  /** 户型页 DocumentPort；壳可据此自绑 PlanSession（插件仍可自管画布）。 */
  getDocumentPort?: () => DocumentPort | null;
};

export type VillaPluginModule = {
  plugin: VillaPlugin;
};
