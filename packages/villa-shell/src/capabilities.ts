/** 产品壳按能力显隐标签与工具；各别墅插件声明自己有什么。 */

export type ProductTabId =
  | "model"
  | "floor"
  | "sun"
  | "real"
  | "review"
  | "sources"
  | "originals";

/** 所有别墅默认具备的页签骨架。 */
export const CORE_TABS: readonly ProductTabId[] = ["model", "floor", "originals"];

export type VillaCapabilities = {
  /** 辅楼（实景） */
  annex: boolean;
  /** 左右户分套（双排） */
  units: boolean;
  /** 挑空客厅 */
  livingVoid: boolean;
  /** 外伸门厅 */
  portico: boolean;
  /** 外墙洞口受管 */
  exteriorManaged: boolean;
  /** 地库示意／机位 */
  garage: boolean;
  /** 岩坎／测绘落位（双排场地） */
  rearBank: boolean;
  /** 日照分析页 */
  sun: boolean;
  /** 合成实景页 */
  realScene: boolean;
  /** 设计沟通 */
  review: boolean;
  /** 资料与校核 */
  sources: boolean;
  /** 原始资料 */
  originals: boolean;
  /** 尺寸设置抽屉 */
  dimensions: boolean;
};

export const defaultCapabilities = (): VillaCapabilities => ({
  annex: false,
  units: false,
  livingVoid: false,
  portico: false,
  exteriorManaged: false,
  garage: false,
  rearBank: false,
  sun: false,
  realScene: false,
  review: false,
  sources: false,
  originals: true,
  dimensions: true,
});

export const PRODUCT_TAB_LABELS: Record<ProductTabId, string> = {
  model: "场地模型",
  floor: "分层户型",
  sun: "日照分析",
  real: "实景",
  review: "设计沟通",
  sources: "资料与校核",
  originals: "原始资料",
};

/** 由 capabilities 决定顶栏可见标签（顺序固定）。 */
export function visibleTabs(caps: VillaCapabilities): ProductTabId[] {
  const tabs: ProductTabId[] = ["model", "floor"];
  if (caps.sun) tabs.push("sun");
  if (caps.realScene) tabs.push("real");
  if (caps.review) tabs.push("review");
  if (caps.sources) tabs.push("sources");
  if (caps.originals) tabs.push("originals");
  return tabs;
}
