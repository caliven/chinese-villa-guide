/**
 * 自 villa-3d-src/src/roof-options.ts 精简复制（去掉辅楼／悬浮官帽专用项）。
 */

export const floorSlabThickness = 120;
export const roofTileThickness = 50;

export const roofGutterDesign = {
  clearWidth: 600,
  clearDepth: 200,
  innerDepth: 280,
  outerTopWidth: 300,
  innerWallThickness: 55,
  tileGap: 50,
  tileOverhang: 200,
  bedSlope: Math.tan((1 * Math.PI) / 180),
  copingSlopeDegrees: 4,
};

export const eyelidFixed = {
  stepExtra: 100,
  rises: [floorSlabThickness, 100, 150] as const,
  copingOverhang: 20,
  fasciaProtrusion: 100,
  fasciaHeight: 100,
};

export const eaveTrimDesign = {
  corbelLength: 500,
  corbelSpacing: 700,
  corbelCornerSpacing: 600,
  eyelidToFascia: 300,
  corbelWidth: 160,
  corbelHeight: 200,
};

export function eyelidInset(i: number) {
  return Math.min(eyelidFixed.stepExtra, roofGutterDesign.outerTopWidth / 3) * i;
}

export function eyelidStackHeight() {
  return eyelidFixed.rises[0] + eyelidFixed.rises[1] + eyelidFixed.rises[2];
}

/** duplex 无独立天沟内挡参数时，瓦边内收取 0，由屋面外轮廓直接表达出檐。 */
export const roofTileInset = 0;
