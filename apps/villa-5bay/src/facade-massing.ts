/**
 * 五开间阶梯正立面：三阶内退、四根通高柱、包角、二层中三开间飘檐、三层通长檐口。
 * 户型外墙仍在 z=0；外观体块向前（−Z）叠加，参数见 facade-appearance。
 */
import * as THREE from "three";
import { bayEdges, type Villa } from "./layout.ts";
import {
  centerFrontZ,
  outerFrontZ,
  sideFrontZ,
} from "./facade-appearance.ts";
import {
  addFrontCorbels,
  addFrontEyelidBand,
  addFrontFascia,
  addPorticoBeam,
  bayPilaster,
  cornerPilaster,
  glassBalustrade,
} from "./facade-trim.ts";
import { materials, type Mats } from "./materials.ts";
import { eaveTrimDesign } from "./roof-options.ts";

function box(
  parent: THREE.Object3D,
  material: THREE.Material,
  w: number, h: number, d: number,
  x: number, y: number, z: number,
) {
  if (w <= 1 || h <= 1 || d <= 1) return;
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
  mesh.position.set(x, y, z);
  mesh.castShadow = mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

/** 退阶侧壁（不封正立面，避免挡住原外墙门窗）。 */
function stepCheek(
  parent: THREE.Object3D,
  x: number,
  frontZ: number, backZ: number,
  y0: number, y1: number,
  outwardX: number,
  mat: Mats,
) {
  const depth = backZ - frontZ;
  if (depth <= 20) return;
  box(parent, mat.sand, 140, y1 - y0, depth,
    x + outwardX * 70, (y0 + y1) / 2, (frontZ + backZ) / 2);
}

/** 四根通高柱 X：次开间外侧边 + 中开间两侧边（edges[1..4]）。 */
export function porticoColumnXs(edges: number[]) {
  return [edges[1], edges[2], edges[3], edges[4]];
}

/**
 * 站在北侧面对房子：左＝东＝+X。
 * 拆分模式各自独立拉开（与三开门厅柱同口径）。
 */
export const PORTICO_COLUMN_NAMES = [
  "门厅柱（左外）",
  "门厅柱（左中）",
  "门厅柱（右中）",
  "门厅柱（右外）",
] as const;

export const MID_BAY_EAVE_NAME = "二层中三开间飘檐";
/** @deprecated 五开间中三开间飘檐不再做小瓦顶；保留名供旧拆分稿忽略。 */
export const MID_BAY_EAVE_TILES_NAME = "二层中三开间飘檐瓦面";
export const ROOF_FASCIA_NAME = "三层檐口与梁托";
export const PORTICO_BEAM_NAME = "门厅雕花横梁";
/** 门厅入口踏面进深（mm）。 */
export const ENTRANCE_TREAD = 300;
export const PORTICO_APPROACH_NAME = "门厅三开间台阶";
export const PORTICO_STEPS_NAME = "三面阶梯";

/** 左→右（东→西）柱心 X，与 PORTICO_COLUMN_NAMES 对齐。 */
export function porticoColumnsLeftToRight(edges: number[]) {
  return [
    { name: PORTICO_COLUMN_NAMES[0], x: edges[4] },
    { name: PORTICO_COLUMN_NAMES[1], x: edges[3] },
    { name: PORTICO_COLUMN_NAMES[2], x: edges[2] },
    { name: PORTICO_COLUMN_NAMES[3], x: edges[1] },
  ];
}

export type SteppedFacadeExtras = {
  /** 门厅四柱挂接于此（与外立面平级，便于独立拆分）。 */
  portico: THREE.Group;
};

/**
 * 门厅台阶：中三开间宽 × 门厅外伸深（默认 2000）× entryRise（默认 450）。
 * 台面外扩盖住柱脚箍，四柱落在垫高上不悬空；南／东／西各两级踏步＋台面＝三步。
 * 挂在地基组，拆分时随地基留在院坪。
 */
export function addPorticoEntranceSteps(
  parent: THREE.Object3D,
  villa: Villa,
  mat: Mats = materials(),
) {
  const rise = villa.dimensions.entryRise;
  const appearance = villa.dimensions.facade;
  if (!appearance.steppedFront || rise < 90) return;
  const edges = bayEdges(villa.dimensions);
  const { columnWidth: cw, columnProjection } = appearance;
  // 柱脚深色箍比柱身大约外扩 50；台面再留 30，保证柱底落在石面上。
  const lip = Math.round(cw * 0.12) + 80;
  const xWest = edges[1] - cw / 2 - lip;
  const xEast = edges[4] + cw / 2 + lip;
  if (xEast - xWest < 1200 || columnProjection < 600) return;

  // 台面前皮越过中开间柱前皮，把中柱脚也托住。
  const zFront = -columnProjection - lip;
  const zBack = 20;
  const stone = mat.dressedStone;
  const groove = mat.dark;
  const tread = ENTRANCE_TREAD;
  const riser = rise / 3;

  const g = new THREE.Group();
  g.name = PORTICO_APPROACH_NAME;
  parent.add(g);

  // 整块垫高（第三步／完成面）：托住四柱。
  box(g, stone, xEast - xWest, rise, zBack - zFront,
    (xWest + xEast) / 2, rise / 2, (zFront + zBack) / 2);

  const steps = new THREE.Group();
  steps.name = PORTICO_STEPS_NAME;
  g.add(steps);

  // 南面两级踏步（＋台面＝三步）；最外级最低，不伸进台面以免掏空柱底。
  for (const [level, i] of [[1, 0], [2, 1]] as [number, number][]) {
    const h = level * riser;
    const z1 = zFront - i * tread;
    const z0 = z1 - tread;
    box(steps, stone, xEast - xWest + tread * 2, h, tread + 6,
      (xWest + xEast) / 2, h / 2, (z0 + z1) / 2);
    addTreadLinesX(steps, xWest - tread, xEast + tread, h, z0, groove);
  }
  addTreadLinesX(g, xWest, xEast, rise, zFront, groove);

  // 东／西面两级踏步：贴台侧皮向外，Z 向覆盖门厅外伸并与南步转角相接。
  for (const side of [-1, 1] as const) {
    const wallX = side > 0 ? xEast : xWest;
    for (const [level, i] of [[1, 0], [2, 1]] as [number, number][]) {
      const h = level * riser;
      const innerX = wallX + side * i * tread;
      const outerX = wallX + side * (i + 1) * tread;
      const x0 = Math.min(innerX, outerX);
      const x1 = Math.max(innerX, outerX);
      box(steps, stone, x1 - x0 + 6, h, (zBack - zFront) + tread,
        (x0 + x1) / 2, h / 2, (zFront - tread + zBack) / 2);
    }
  }
}

function addTreadLinesX(
  parent: THREE.Object3D,
  x0: number, x1: number, y: number, zFront: number,
  material: THREE.Material,
) {
  const lines = new THREE.Group();
  lines.name = "台阶防滑线";
  parent.add(lines);
  const cx = (x0 + x1) / 2;
  const w = Math.max(200, x1 - x0 - 60);
  for (const back of [40, 70]) {
    box(lines, material, w, 6, 8, cx, y + 3, zFront + back);
  }
}

export function addSteppedFacadeMassing(
  facade: THREE.Group,
  villa: Villa,
  mat: Mats = materials(),
  extras?: SteppedFacadeExtras,
) {
  const appearance = villa.dimensions.facade;
  const edges = bayEdges(villa.dimensions);
  const first = villa.floors[0].base;
  const third = villa.floors[2].base;
  const top = third + villa.floors[2].height;
  const outer = villa.width / 2;
  const depth = villa.dimensions.depth;
  const zCenter = centerFrontZ(appearance);
  const zSide = sideFrontZ(appearance);
  const zOuter = outerFrontZ(appearance);

  if (!appearance.steppedFront) {
    addFlatFacadeChrome(facade, villa, mat);
    return;
  }

  const mass = new THREE.Group();
  mass.name = "阶梯正立面";
  facade.add(mass);

  // 中开间凸段侧壁回包到次开间前皮（边柱平面）；尽端仍在 z=0。
  for (const side of [-1, 1] as const) {
    const midX = side < 0 ? edges[2] : edges[3];
    stepCheek(mass, midX, zCenter, zSide, first, top, side, mat);
  }

  const second = villa.floors[1].base;
  // 层间腰线／壁灯等墙面花纹暂不做（用户要求先拿掉）。

  // 二层次开间浅阳台：自两翼墙皮外挑到边柱附近。
  const balconyDepth = Math.max(560, Math.min(appearance.columnProjection - appearance.recessSide - 200, 1100));
  addSideBayBalconies(mass, edges, second, balconyDepth, mat);

  // 四柱均通高一～三层：中两柱贴中开间前皮；左右边柱内退 recessSide。
  // 柱底嵌入垫高面约 20，避免柱脚箍悬在台沿外。
  const colH = third - first + 20;
  const colBase = first - 20;
  const { columnWidth: cw, columnDepth: cd } = appearance;
  const porticoParent = extras?.portico ?? mass;
  const cols = porticoColumnsLeftToRight(edges);
  const colFrontZs = [zSide, zCenter, zCenter, zSide];
  cols.forEach(({ name, x }, i) => {
    const frontZ = colFrontZs[i];
    // medallion=false：不做柱面团寿／壁灯花纹。
    const col = bayPilaster(porticoParent, x, frontZ + cd / 2, colBase, colH, cw, cd, mat, false);
    col.name = name;
    col.userData.assemblyPart = true;
  });

  // 门厅横梁凸字：中跨贴中开间前皮；两翼跨贴边柱前皮；顶在二楼板底。x 须西→东递增。
  const beamRoot = new THREE.Group();
  beamRoot.name = PORTICO_BEAM_NAME;
  beamRoot.userData.assemblyPart = true;
  porticoParent.add(beamRoot);
  const beamSpan = (a: number, b: number, frontZ: number, label: string) => {
    const x0 = Math.min(a, b), x1 = Math.max(a, b);
    const part = addPorticoBeam(beamRoot, x0, x1, second - 40, frontZ, cw, mat);
    if (part) part.name = label;
  };
  beamSpan(cols[1].x, cols[2].x, zCenter, "门厅横梁·中");
  beamSpan(cols[0].x, cols[1].x, zSide, "门厅横梁·左翼");
  beamSpan(cols[2].x, cols[3].x, zSide, "门厅横梁·右翼");

  // 一层门廊天花：中三开间 × 门厅外伸，凸字分层（中段更深）。
  addPorticoSoffitConvex(mass, edges, cw, second, zCenter, zSide, zOuter, mat);

  // 包角柱：前两角跟尽端前皮；后两角跟后墙。
  for (const side of [-1, 1] as const) {
    cornerPilaster(mass, side * outer, zOuter, first, top - first, side, -1, mat);
    cornerPilaster(mass, side * outer, depth, first, top - first, side, 1, mat);
  }
  for (const side of [-1, 1] as const) {
    const x = side < 0 ? edges[2] : edges[3];
    cornerPilaster(mass, x, zCenter, first, top - first, side, -1, mat, 140, 380);
  }

  // 二／三层交界中三开间凸字飘檐：出挑 midEave（默认 800），三眼皮＋梁托，无小瓦顶。
  addConvexMidBayEave(facade, edges, third, zCenter, zSide, appearance.midEave, mat);

  // 三层五开间檐口：中开间／次开间／尽端随各阶前皮。
  const roofFascia = new THREE.Group();
  roofFascia.name = ROOF_FASCIA_NAME;
  roofFascia.userData.assemblyPart = true;
  facade.add(roofFascia);
  const fasciaTop = top - eaveTrimDesign.eyelidToFascia;
  const eaveDepth = Math.max(420, appearance.midEave * 0.72);
  const roofBands: [number, number, number][] = [
    [edges[2] + 40, edges[3] - 40, zCenter],
    [edges[1] + 40, edges[2] - 40, zSide],
    [edges[3] + 40, edges[4] - 40, zSide],
    [-outer + 60, edges[1] - 40, zOuter],
    [edges[4] + 40, outer - 60, zOuter],
  ];
  for (const [x0, x1, wallZ] of roofBands) {
    addFrontEyelidBand(roofFascia, x0, x1, top - 40, wallZ - eaveDepth, eaveDepth, mat);
    addFrontFascia(roofFascia, x0 + 20, x1 - 20, fasciaTop, wallZ, mat);
    addFrontCorbels(roofFascia, x0 + 40, x1 - 40, fasciaTop, wallZ, mat);
  }
}

/** 一层门廊天花：中三开间 × 门厅外伸，中段跟中开间前皮、两翼跟边柱前皮（凸字）。 */
function addPorticoSoffitConvex(
  parent: THREE.Object3D,
  edges: number[],
  columnWidth: number,
  secondFloorY: number,
  zCenter: number,
  zSide: number,
  zBack: number,
  mat: Mats,
) {
  const g = new THREE.Group();
  g.name = "门厅廊天花";
  parent.add(g);
  const thick = 160;
  const y = secondFloorY - thick / 2 - 24;
  const half = columnWidth / 2;
  const bands: [number, number, number][] = [
    [edges[2] - half, edges[3] + half, zCenter],
    [edges[1] - half, edges[2] + half, zSide],
    [edges[3] - half, edges[4] + half, zSide],
  ];
  for (const [x0, x1, frontZ] of bands) {
    const depth = zBack - frontZ;
    if (x1 - x0 < 400 || depth < 200) continue;
    // 只做素面天花板，不加下沿压条花纹。
    box(g, mat.sand, x1 - x0, thick, depth - 20, (x0 + x1) / 2, y, (frontZ + zBack) / 2);
  }
}

/** 二层次开间浅阳台板＋前缘玻璃栏（贴 z=0 两翼墙外皮外挑）。 */
function addSideBayBalconies(
  parent: THREE.Object3D,
  edges: number[],
  floorY: number,
  depth: number,
  mat: Mats,
) {
  if (depth < 200) return;
  const g = new THREE.Group();
  g.name = "二层次开间阳台";
  parent.add(g);
  const zMid = -depth / 2 + 20;
  for (const [x0, x1] of [[edges[1] + 100, edges[2] - 100], [edges[3] + 100, edges[4] - 100]] as [number, number][]) {
    if (x1 - x0 < 800) continue;
    for (const x of [x0, x1]) {
      box(g, mat.sand, 70, 420, depth - 40, x, floorY + 160, zMid);
    }
    box(g, mat.dark, x1 - x0, 48, 60, (x0 + x1) / 2, floorY - 20, -depth + 40);
    glassBalustrade(g, [x0 + 40, -depth + 30], [x1 - 40, -depth + 30], floorY, mat);
  }
}

/**
 * 二／三层交界中三开间凸字飘檐：连贯三段（中突两翼退），出挑 depth，
 * 三眼皮＋下沿线＋梁托；不做小瓦顶（与三开间不同）。
 */
function addConvexMidBayEave(
  parent: THREE.Object3D,
  edges: number[],
  slabBottom: number,
  zCenter: number,
  zSide: number,
  depth: number,
  mat: Mats,
) {
  if (depth < 200) return;
  const g = new THREE.Group();
  g.name = MID_BAY_EAVE_NAME;
  g.userData.assemblyPart = true;
  parent.add(g);

  const fasciaTop = slabBottom - eaveTrimDesign.eyelidToFascia;
  const bands: [number, number, number][] = [
    [edges[2] + 10, edges[3] - 10, zCenter],
    [edges[1] + 40, edges[2] + 10, zSide],
    [edges[3] - 10, edges[4] - 40, zSide],
  ];
  for (const [x0, x1, wallZ] of bands) {
    if (x1 - x0 < 400) continue;
    addFrontEyelidBand(g, x0 + 20, x1 - 20, slabBottom - 20, wallZ - depth, depth, mat);
    addFrontFascia(g, x0 + 40, x1 - 40, fasciaTop, wallZ, mat);
    addFrontCorbels(g, x0 + 80, x1 - 80, fasciaTop, wallZ, mat);
  }
  // 凸字阳角回包：中段比两翼多出的侧缘也做三眼皮短段，保证轮廓连贯。
  const step = zSide - zCenter;
  if (step > 40) {
    for (const side of [-1, 1] as const) {
      const x = side < 0 ? edges[2] : edges[3];
      // 沿 X 薄、沿 Z 覆盖中／次前皮差 + 出挑差。
      addFrontEyelidBand(g, x - 60, x + 60, slabBottom - 20, zCenter - depth, depth + step, mat);
    }
  }
  return g;
}

/** 关闭阶梯时的扁平立面（与旧行为接近）。 */
function addFlatFacadeChrome(facade: THREE.Group, villa: Villa, mat: Mats) {
  const edges = bayEdges(villa.dimensions);
  const first = villa.floors[0].base;
  const third = villa.floors[2].base;
  const top = third + villa.floors[2].height;
  const outer = villa.width / 2;
  const depth = villa.dimensions.depth;
  for (const side of [-1, 1] as const) {
    cornerPilaster(facade, side * outer, 0, first, top - first, side, -1, mat);
    cornerPilaster(facade, side * outer, depth, first, top - first, side, 1, mat);
  }
  const fasciaTop = top - eaveTrimDesign.eyelidToFascia;
  addFrontFascia(facade, -outer + 80, outer - 80, fasciaTop, -8, mat);
  addFrontCorbels(facade, edges[1] + 200, edges[4] - 200, fasciaTop, -8, mat);
}
