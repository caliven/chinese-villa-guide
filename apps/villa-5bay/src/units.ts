/**
 * 方案长度统一为毫米（存储／计算／平面）；Three.js 场景仍用米，经 toM 或根节点 scale 换算。
 * 面积界面仍用㎡：areaM2(wMm, dMm)。
 */

export const MM_PER_M = 1000;
export const LENGTH_UNITS = "mm" as const;
export type LengthUnits = "mm" | "m";

/** 毫米 → 米（三维几何／相机边界）。 */
export function toM(mm: number): number {
  return mm / MM_PER_M;
}

/** 米 → 毫米（仅迁移旧稿）。 */
export function toMm(m: number): number {
  return m * MM_PER_M;
}

/** 长宽均为毫米时的面积（㎡）。 */
export function areaM2(wMm: number, dMm: number): number {
  return (wMm * dMm) / (MM_PER_M * MM_PER_M);
}

/** 默认按 1 mm 吸附；可传 10＝厘米。 */
export function snapMm(value: number, step = 1): number {
  if (!Number.isFinite(value)) return 0;
  const snapped = Math.round(value / step) * step;
  return Math.round(snapped);
}

/** 图面／面板显示用整数毫米（不带单位后缀）。 */
export function formatMm(value: number): string {
  if (!Number.isFinite(value)) return "0";
  return String(Math.round(value));
}

/** VillaParams 中非长度字段（勿 ×1000）。 */
export const VILLA_PARAM_NON_LENGTH = new Set([
  "roofFenShui",
  "annexRoofFenShui",
  "annexGutterBedSlope",
  "annexGutterCopingSlope",
  "gutterBedSlope",
  "gutterCopingSlope",
]);

export function escapeHtml(value: string | number) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[char]!);
}
