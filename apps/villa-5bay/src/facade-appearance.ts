/**
 * 五开间正立面阶梯／通高柱／飘檐外观参数（设计建议，待用户核对）。
 * 坐标：户型 z=0 为正立面外墙皮，−Z 向前院。
 *
 * 默认凸字：中开间外伸 2000；次开间／边柱相对中开间内退 500（外伸 1500）；
 * 二层中三开间飘檐出挑 800（三眼皮＋梁托，无小瓦顶）。
 */
export type FacadeAppearance = {
  /** 启用阶梯正立面与四柱门厅 */
  steppedFront: boolean;
  /** 中开间门厅外伸 mm（凸字另计，不含在主体进深内；中两柱前皮与此前皮齐平）。默认 2000。 */
  columnProjection: number;
  /**
   * 次开间／左右边柱相对中开间前皮内退 mm。
   * 边柱前皮 Z = −(columnProjection − recessSide)；默认 500 → 边柱外伸 1500。
   */
  recessSide: number;
  /** 尽端开间（1／5）相对中开间前皮内退 mm（≥ recessSide；贴齐外墙皮时取 = columnProjection） */
  recessOuter: number;
  /** 通高柱截面宽 mm */
  columnWidth: number;
  /** 通高柱截面进深 mm */
  columnDepth: number;
  /** 二层中三开间飘檐出挑 mm（凸字连贯三眼皮＋梁托，无小瓦顶）。默认 800。 */
  midEave: number;
};

/** 设计建议默认值（非测绘）。 */
export const defaultFacadeAppearance: FacadeAppearance = {
  steppedFront: true,
  columnProjection: 2000,
  recessSide: 500,
  recessOuter: 2000,
  columnWidth: 520,
  columnDepth: 520,
  midEave: 800,
};

export function parseFacadeAppearance(value: unknown): FacadeAppearance {
  if (!value || typeof value !== "object" || Array.isArray(value)) return { ...defaultFacadeAppearance };
  const v = value as Record<string, unknown>;
  const num = (key: keyof FacadeAppearance, min: number, max: number, fallback: number) => {
    const n = v[key];
    return typeof n === "number" && Number.isSafeInteger(n) && n >= min && n <= max ? n : fallback;
  };
  const steppedFront = v.steppedFront === false ? false : true;
  const columnProjection = num("columnProjection", 500, 4000, defaultFacadeAppearance.columnProjection);
  const recessSide = num("recessSide", 0, 2400, defaultFacadeAppearance.recessSide);
  let recessOuter = num("recessOuter", 0, 4000, defaultFacadeAppearance.recessOuter);
  if (recessOuter < recessSide) recessOuter = recessSide;
  if (recessOuter > columnProjection) recessOuter = columnProjection;
  // 边柱内退不得超过中开间外伸，否则边柱落到墙皮之后。
  const sideInset = Math.min(recessSide, columnProjection);
  return {
    steppedFront,
    columnProjection,
    recessSide: sideInset,
    recessOuter,
    columnWidth: num("columnWidth", 280, 800, defaultFacadeAppearance.columnWidth),
    columnDepth: num("columnDepth", 280, 900, defaultFacadeAppearance.columnDepth),
    midEave: num("midEave", 200, 1500, defaultFacadeAppearance.midEave),
  };
}

/** 中开间／中两柱前皮世界 Z（相对户型 z=0）。 */
export function centerFrontZ(facade: FacadeAppearance) {
  return facade.steppedFront ? -facade.columnProjection : 0;
}

/** 次开间／左右边柱前皮 Z（相对中开间内退 recessSide）。 */
export function sideFrontZ(facade: FacadeAppearance) {
  return facade.steppedFront ? -facade.columnProjection + facade.recessSide : 0;
}

/** 尽端开间前皮 Z。 */
export function outerFrontZ(facade: FacadeAppearance) {
  return facade.steppedFront ? -facade.columnProjection + facade.recessOuter : 0;
}

/** 边柱外伸进深（中开间外伸 − 内退）。 */
export function sideColumnProjection(facade: FacadeAppearance) {
  return Math.max(0, facade.columnProjection - facade.recessSide);
}
