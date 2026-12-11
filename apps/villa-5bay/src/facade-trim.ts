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

/** 开间壁柱（通高装饰柱精简）。 */
export function bayPilaster(
  parent: THREE.Object3D,
  x: number, z: number, base: number, height: number,
  width: number, depth: number,
  mat: Mats = materials(),
  medallion = false,
) {
  const g = new THREE.Group();
  g.position.set(x, base, z);
  g.name = "开间装饰柱";
  parent.add(g);
  box(g, 0, height / 2, 0, width, height, depth, mat.sand);
  box(g, 0, 70, 0, width + 100, 140, depth + 100, mat.dressedStone);
  box(g, 0, 200, 0, width + 40, 120, depth + 40, mat.trim);
  box(g, 0, height - 90, 0, width + 80, 120, depth + 80, mat.trim);
  box(g, 0, height / 2, -depth / 2 - 12, 34, Math.max(400, height - 900), 24, mat.dark);
  if (medallion) {
    box(g, 0, 640, -depth / 2 - 8, Math.min(160, width * 0.4), Math.min(160, width * 0.4), 20, mat.carvingDark);
    box(g, 0, 640, -depth / 2 - 16, Math.min(110, width * 0.28), Math.min(110, width * 0.28), 16, mat.carvedStone);
  }
  return g;
}

/** 外角包角柱精简（L 形，英国棕勒脚段）。 */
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
  const pedestal = Math.min(900, height * 0.18);
  const courses: { y: number; h: number; lip: number; material: keyof Mats }[] = [
    { y: height / 2, h: height, lip: 0, material: "sand" },
    { y: pedestal / 2, h: pedestal, lip: 40, material: "british" },
    { y: height - 50, h: 100, lip: 30, material: "british" },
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

/** 官帽前脸：浅石一块 + 一道深色压顶，避免白竖／黄横堆饰。 */
export function addCrownFace(
  parent: THREE.Object3D,
  width: number, y: number, z: number, height: number,
  mat: Mats = materials(),
) {
  box(parent, 0, y, z, width, height, 360, mat.carvedStone);
  box(parent, 0, y + height * 0.38, z - 170, width - 160, 40, 36, mat.dark);
}
