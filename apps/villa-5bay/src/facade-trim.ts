/**
 * 自 villa-3d facade-details / foundation 精简：梁托、三眼皮、玻璃栏板、壁柱、勒脚。
 * 布局按 duplex bayEdges，不搬门厅／辅楼逻辑。
 */
import * as THREE from "three";
import {
  appearanceBox as box,
  materials,
  PLINTH_VENEER,
  PLINTH_WALL_CLEARANCE,
  type Mats,
} from "./materials.ts";
import {
  eaveTrimDesign,
  eyelidFixed,
  eyelidInset,
  floorSlabThickness,
  roofGutterDesign,
} from "./roof-options.ts";

export type Point = [number, number];

export function eyelidLayerTops(slabBottom: number) {
  const bottomH = floorSlabThickness;
  const midH = roofGutterDesign.clearDepth * eyelidFixed.rises[1] / (eyelidFixed.rises[1] + eyelidFixed.rises[2]);
  const topH = roofGutterDesign.clearDepth - midH;
  const bottomTop = slabBottom + bottomH;
  const midTop = bottomTop + midH;
  const topTop = midTop + topH;
  return [
    { top: topTop, thick: topH, inset: eyelidInset(0) },
    { top: midTop, thick: midH, inset: eyelidInset(1) },
    { top: bottomTop, thick: bottomH, inset: eyelidInset(2) },
  ];
}

function corbelCentersInSpan(lo: number, hi: number) {
  const span = hi - lo, spacing = eaveTrimDesign.corbelSpacing;
  if (span < Math.max(eaveTrimDesign.corbelWidth + 40, spacing / 2)) return [(lo + hi) / 2];
  const lower = Math.max(1, Math.floor(span / spacing)), upper = Math.max(1, Math.ceil(span / spacing));
  const gaps = Math.abs(span / lower - spacing) <= Math.abs(span / upper - spacing) ? lower : upper;
  return Array.from({ length: gaps + 1 }, (_, i) => lo + span * i / gaps);
}

export function corbelCentersOnEdge(
  length: number,
  startInset = eaveTrimDesign.corbelCornerSpacing / 2,
  endInset = startInset,
) {
  if (length <= 50) return [] as number[];
  if (length < eaveTrimDesign.corbelWidth + 40) return [];
  if (length <= startInset + endInset + 20) {
    const corner = eaveTrimDesign.corbelCornerSpacing / 2;
    return startInset > corner || endInset > corner ? [] : [length / 2];
  }
  return corbelCentersInSpan(startInset, length - endInset);
}

/** 款式07侧视轮廓（设计包络 500×200）。 */
export function corbelProfileShape(length: number, height: number) {
  const point = (x: number, y: number): [number, number] => [
    (x - 39) / 335 * length,
    (164 - y) / 148 * height,
  ];
  const shape = new THREE.Shape();
  shape.moveTo(...point(39, 164));
  shape.lineTo(...point(39, 16));
  shape.lineTo(...point(374, 16));
  shape.lineTo(...point(374, 42));
  shape.lineTo(...point(354, 42));
  shape.lineTo(...point(349, 51));
  shape.lineTo(...point(321, 51));
  shape.lineTo(...point(317, 43));
  shape.bezierCurveTo(...point(260, 36.2), ...point(239.4, 75.1), ...point(234, 83));
  shape.bezierCurveTo(...point(200.2, 132.8), ...point(161.9, 120), ...point(138, 111));
  shape.bezierCurveTo(...point(133.4, 123.4), ...point(125, 148.9), ...point(86, 133));
  shape.lineTo(...point(86, 164));
  shape.lineTo(...point(39, 164));
  shape.closePath();
  return shape;
}

function addStyle07Corbel(
  parent: THREE.Object3D,
  along: "x" | "z",
  wallFace: number,
  outSign: number,
  centerAlong: number,
  topY: number,
  length: number,
  mat: THREE.Material,
) {
  const { corbelWidth: W, corbelHeight: H } = eaveTrimDesign;
  const embed = 8;
  const geo = new THREE.ExtrudeGeometry(corbelProfileShape(length, H), {
    depth: W, bevelEnabled: false, steps: 1, curveSegments: 24,
  });
  geo.translate(0, 0, -W / 2);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.name = "梁托";
  mesh.castShadow = mesh.receiveShadow = true;
  mesh.position.y = topY - H;
  if (along === "x") {
    mesh.rotation.y = outSign < 0 ? Math.PI / 2 : -Math.PI / 2;
    mesh.position.x = centerAlong;
    mesh.position.z = wallFace - outSign * embed;
  } else {
    mesh.rotation.y = outSign < 0 ? Math.PI : 0;
    mesh.position.z = centerAlong;
    mesh.position.x = wallFace - outSign * embed;
  }
  parent.add(mesh);
}

/** 正立面檐下梁托（沿 X，出挑向南 −Z）。 */
export function addFrontCorbels(
  parent: THREE.Object3D,
  x0: number, x1: number,
  topY: number, wallZ: number,
  mat: Mats = materials(),
) {
  const length = x1 - x0;
  const centers = corbelCentersOnEdge(length);
  const g = new THREE.Group();
  g.name = "正立面梁托";
  parent.add(g);
  for (const t of centers) {
    addStyle07Corbel(g, "x", wallZ, -1, x0 + t, topY, eaveTrimDesign.corbelLength, mat.carvedStone);
  }
}

/** 正立面三眼皮条带（简化：沿外檐矩形环局部前缘）。 */
export function addFrontEyelidBand(
  parent: THREE.Object3D,
  x0: number, x1: number,
  slabBottom: number,
  outerZ: number,
  depth: number,
  mat: Mats = materials(),
) {
  const g = new THREE.Group();
  g.name = "三眼皮檐口";
  parent.add(g);
  const width = x1 - x0;
  for (const layer of eyelidLayerTops(slabBottom)) {
    const w = width - 2 * layer.inset;
    const d = Math.max(80, depth - 2 * layer.inset);
    box(g, (x0 + x1) / 2, layer.top - layer.thick / 2, outerZ + d / 2 + layer.inset,
      w, layer.thick, d, mat.british);
  }
  return g;
}

/** 下沿线（fascia）。 */
export function addFrontFascia(
  parent: THREE.Object3D,
  x0: number, x1: number,
  fasciaTop: number,
  wallZ: number,
  mat: Mats = materials(),
) {
  const h = eyelidFixed.fasciaHeight;
  const d = eyelidFixed.fasciaProtrusion;
  box(parent, (x0 + x1) / 2, fasciaTop - h / 2, wallZ - d / 2,
    x1 - x0 + 40, h, d, mat.dark);
}

export function glassBalustrade(
  parent: THREE.Object3D,
  a: Point, b: Point, y: number,
  mat: Mats = materials(),
  omitStart = false,
) {
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  if (length < 40) return;
  const g = new THREE.Group();
  g.position.set(a[0], y, a[1]);
  g.rotation.y = -Math.atan2(b[1] - a[1], b[0] - a[0]);
  g.name = "三楼通透玻璃栏板与细金属框";
  parent.add(g);
  const stations = [0];
  const count = Math.max(1, Math.ceil(length / 1400));
  for (let j = 1; j <= count; j++) stations.push(j * length / count);
  const railTop = 680, railH = 50;
  const railY = railTop - railH / 2;
  const glassBottom = 20, glassTop = railY - railH / 2;
  for (let i = 0; i < stations.length - 1; i++) {
    const glassStart = stations[i] + 20.5, glassEnd = stations[i + 1] - 20.5;
    box(g, (glassStart + glassEnd) / 2, (glassBottom + glassTop) / 2, 0,
      Math.max(1, glassEnd - glassStart), glassTop - glassBottom, 12, mat.glass, false)!.name = "露台玻璃分格";
    box(g, (stations[i] + stations[i + 1]) / 2, railY, 0,
      stations[i + 1] - stations[i], railH, 75, mat.dark, false)!.name = "露台扶手";
  }
  for (let i = 0; i < stations.length; i++) {
    if (i === 0 && omitStart) continue;
    box(g, stations[i], railTop / 2, 0, 35, railTop, 45, mat.dark, false)!.name = "露台栏杆立框";
  }
}

/**
 * 通高门厅柱（对齐三开间参考图配色／线脚层次，尺寸按五开间柱截面缩放）。
 * 浅石柱身＋英国棕／深色箍＋正面竖饰＋柱脚团寿示意。
 */
export function bayPilaster(
  parent: THREE.Object3D,
  x: number, z: number, base: number, height: number,
  width: number, depth: number,
  mat: Mats = materials(),
  medallion = false,
) {
  const g = new THREE.Group();
  g.position.set(x, base, z);
  g.name = medallion ? "通高门厅雕花柱" : "开间装饰柱";
  parent.add(g);
  const s = Math.min(1, width / 450, height / 6900);
  const stone = mat.carvedStone;
  const recess = 28;
  const shaftBottom = Math.round(980 * s);
  const shaftTop = Math.round(height - 980 * s);
  const shaftH = Math.max(400, shaftTop - shaftBottom);
  // 柱身三段：上下满截面，中段微收形成浅凹。
  box(g, 0, shaftBottom / 2, 0, width, shaftBottom, depth, stone);
  box(g, 0, (shaftBottom + shaftTop) / 2, 0, width - recess * 2, shaftH, depth - recess * 2, stone);
  box(g, 0, (shaftTop + height) / 2, 0, width, height - shaftTop, depth, stone);
  for (const sign of [-1, 1] as const) {
    box(g, sign * (width / 2 - 22), (shaftBottom + shaftTop) / 2, 0, 44, shaftH, depth, stone);
    box(g, 0, (shaftBottom + shaftTop) / 2, sign * (depth / 2 - 22), width - 88, shaftH, 44, stone);
  }
  // 柱脚／柱头只保留简单箍；正面竖饰／团寿／壁灯等花纹暂不做。
  box(g, 0, 90 * s, 0, width + 100, 180 * s, depth + 100, mat.carvingDark);
  box(g, 0, 210 * s, 0, width + 50, 90 * s, depth + 50, mat.british);
  box(g, 0, height - 70 * s, 0, width + 80, 140 * s, depth + 80, mat.british);
  box(g, 0, height - 180 * s, 0, width + 36, 90 * s, depth + 36, mat.carvingDark);
  void medallion;
  return g;
}

/**
 * 门厅柱顶雕花横梁（三开间参考图横梁简化）：柱间净跨浅石梁＋中央花板＋下沿回纹示意。
 */
export function addPorticoBeam(
  parent: THREE.Object3D,
  x0: number, x1: number,
  topY: number,
  frontZ: number,
  columnWidth: number,
  mat: Mats = materials(),
) {
  const clear = x1 - x0 - columnWidth;
  if (clear < 1200) return undefined;
  const g = new THREE.Group();
  g.name = "门厅雕花横梁";
  parent.add(g);
  const cx = (x0 + x1) / 2;
  const w = clear + 16;
  const h = 560;
  const d = 280;
  const y = topY - h / 2;
  const z = frontZ + d / 2;
  // 素面横梁（墙面花纹／回纹暂不做）。
  box(g, cx, y, z, w, h, d, mat.carvedStone);
  return g;
}

/** 外角包角柱（L 形；浅石柱身＋柱头英国棕／深色箍，对齐三开间色系）。 */
export function cornerPilaster(
  parent: THREE.Object3D,
  cornerX: number, cornerZ: number, base: number, height: number,
  outwardX: number, outwardZ: number,
  mat: Mats = materials(),
  project = 180, leg = 500,
) {
  const g = new THREE.Group();
  g.position.set(cornerX, base, cornerZ);
  g.name = "包角柱";
  parent.add(g);
  const courses: { y: number; h: number; lip: number; material: keyof Mats }[] = [
    { y: height / 2, h: height, lip: 0, material: "carvedStone" },
    { y: 90, h: 180, lip: 36, material: "british" },
    { y: 200, h: 80, lip: 18, material: "carvingDark" },
    { y: height - 70, h: 140, lip: 32, material: "british" },
    { y: height - 160, h: 80, lip: 16, material: "carvingDark" },
  ];
  for (const { y, h, lip, material } of courses) {
    const outer = outwardX * (project + lip), inner = -outwardX * (leg + lip);
    const zFar = outwardZ * (project + lip), zNear = -outwardZ * 20;
    box(g, (outer + inner) / 2, y, (zFar + zNear) / 2,
      project + leg + lip * 2, h, Math.abs(zFar - zNear), mat[material] as THREE.Material);
    box(g, (outer - outwardX * 20) / 2, y, -outwardZ * (leg + lip) / 2,
      project + lip + 20, h, leg + lip, mat[material] as THREE.Material);
  }
  return g;
}

/** 正立面勒脚英国棕贴面。 */
export function addFrontPlinth(
  parent: THREE.Object3D,
  x0: number, x1: number,
  baseY: number, height: number,
  wallZ: number,
  mat: Mats = materials(),
) {
  const z = wallZ - PLINTH_WALL_CLEARANCE - PLINTH_VENEER / 2;
  box(parent, (x0 + x1) / 2, baseY + height / 2, z,
    x1 - x0 + 40, height, PLINTH_VENEER, mat.british);
}

/** 官帽前脸：浅石层次＋深色压顶／腰线（对齐三开间官帽前脸色系）。 */
export function addCrownFace(
  parent: THREE.Object3D,
  width: number, y: number, z: number, height: number,
  mat: Mats = materials(),
) {
  const g = new THREE.Group();
  g.name = "官帽前脸";
  parent.add(g);
  box(g, 0, y, z, width, height, 400, mat.carvedStone);
  box(g, 0, y - height * 0.12, z - 50, width - 60, height * 0.62, 300, mat.sand);
  box(g, 0, y + height * 0.42, z - 190, width - 120, 48, 42, mat.dark);
  box(g, 0, y + height * 0.22, z - 210, width - 180, 32, 30, mat.british);
  box(g, 0, y + height * 0.02, z - 200, width - 240, 24, 26, mat.carvingDark);
  box(g, 0, y - height * 0.28, z - 160, width - 100, 40, 44, mat.carvingDark);
  box(g, 0, y - height * 0.42, z - 120, width - 40, 28, 36, mat.british);
}
