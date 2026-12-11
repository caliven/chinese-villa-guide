import * as THREE from "three";
import { bayEdges, centerBayPortico, isRoundTable, lengthOf, terraceDepth, thicknessOf,
  type Floor, type Opening, type Scope, type Stair, type Villa, type Wall } from "./layout.ts";

import { floorplanFurnitureModel } from "./floorplan-furniture.ts";
import { doorFinishMaterials, doorModel } from "./door-model.ts";
import { moveWindowDesign, windowDesign } from "./window-design.ts";
import { windowModel } from "./window-model.ts";
import { railingNetwork } from "./railing-network.ts";
import { resolvedRailingStyle } from "./railing-options.ts";
import { materials } from "./materials.ts";
import { addCrownFace, glassBalustrade } from "./facade-trim.ts";
import { addPorticoEntranceSteps, addSteppedFacadeMassing } from "./facade-massing.ts";
import { centerFrontZ } from "./facade-appearance.ts";
import { eyelidFixed } from "./roof-options.ts";
import { addTiledRoof, hipRoofSurfaces, joinRoofFaces } from "./roof-surfaces.ts";
import { orthogonalFloorGeometry } from "./floor-geometry.ts";

const mats = materials();
const mat = (color: number, roughness = 0.86) => new THREE.MeshStandardMaterial({ color, roughness });
const stone = mats.sand;
const trim = mats.trim;
const insideWall = mats.inside;
/** 结构楼板用水泥灰（villa 同法）；不再用室内地板黄把外皮勒出横条。 */
const slab = mats.concrete;
const soffit = mats.trim;
const frame = mats.dark;
const glass = mats.glass;
const privateDoor = mats.wood;
const sharedDoor = mats.dark;
const unitDoor = mats.bronze;

function box(parent: THREE.Object3D, material: THREE.Material, w: number, h: number, d: number, x: number, y: number, z: number) {
  if (w <= 0 || h <= 0 || d <= 0) return;
  // 有贴图时用单位盒 + 按毫米面尺寸展开 UV（与 villa appearanceBox 一致），否则水包砂／院坪砖看不见麻点。
  const mapped = !!(material as THREE.MeshStandardMaterial).map;
  const geo = mapped ? new THREE.BoxGeometry(1, 1, 1) : new THREE.BoxGeometry(w, h, d);
  if (mapped) {
    const uv = geo.getAttribute("uv"), normals = geo.getAttribute("normal");
    for (let i = 0; i < uv.count; i++) {
      const a = Math.abs(normals.getX(i)) > 0.5 ? d : w;
      const b = Math.abs(normals.getY(i)) > 0.5 ? d : h;
      uv.setXY(i, uv.getX(i) * a, uv.getY(i) * b);
    }
  }
  const object = new THREE.Mesh(geo, material);
  object.position.set(x, y, z);
  if (mapped) object.scale.set(w, h, d);
  const glass = (material as THREE.MeshPhysicalMaterial).transmission > 0;
  object.castShadow = !material.transparent && !glass;
  object.receiveShadow = !glass;
  parent.add(object);
  return object;
}

export function scopeBounds(villa: Villa, index: number, scope: Scope): [number, number] {
  const middle = index === 0 ? villa.dimensions.bays[2] / 2 : 0;
  return [scope === "right" ? middle : -villa.width / 2, scope === "left" ? -middle : villa.width / 2];
}

function rectPath(x0: number, z0: number, x1: number, z1: number): [number, number][] {
  return [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
}

function floorSlab(parent: THREE.Group, villa: Villa, floor: Floor, index: number, scope: Scope) {
  const [x0, x1] = scopeBounds(villa, index, scope);
  // 结构板相对外墙内皮内缩，避免楼板侧缘在正立面露出横条。
  const inset = 90;
  const depth = villa.dimensions.depth;
  const holes = [...floor.stairVoids.map(stair => stair.rect), ...floor.rooms.filter(room => room.kind === "void").map(room => room.rect)]
    .filter(rect => rect.x0 < x1 && rect.x1 > x0)
    .map(rect => ({ ...rect, x0: Math.max(x0 + inset, rect.x0), x1: Math.min(x1 - inset, rect.x1) }))
    .filter(rect => rect.x1 - rect.x0 > 50 && rect.z1 - rect.z0 > 50);

  // 凸字地圈一～三层贯通：主体 0…depth ＋中开间外凸（外凸另计，不占 depth）。
  // 二／三层另加次开间浅阳台板条，与立面玻璃栏对齐，避免两翼洞口悬空。
  const porch = centerBayPortico(villa.dimensions);
  if (porch.projection > inset) {
    const main = rectPath(x0 + inset, inset, x1 - inset, depth - inset);
    const paths = [main];
    const px0 = Math.max(x0 + inset, porch.x0 + inset);
    const px1 = Math.min(x1 - inset, porch.x1 - inset);
    if (px1 - px0 > 50) {
      paths.push(rectPath(px0, -porch.projection + inset, px1, inset));
    }
    if (index >= 1) {
      const edges = bayEdges(villa.dimensions);
      const balcony = Math.max(560, Math.min(900, villa.dimensions.facade.recessSide + 160));
      for (const [bx0, bx1] of [[edges[1] + 100, edges[2] - 100], [edges[3] + 100, edges[4] - 100]] as [number, number][]) {
        const sx0 = Math.max(x0 + inset, bx0);
        const sx1 = Math.min(x1 - inset, bx1);
        if (sx1 - sx0 > 50) {
          paths.push(rectPath(sx0, -balcony + inset, sx1, inset));
        }
      }
    }
    const holePaths = holes.map(r => rectPath(r.x0, r.z0, r.x1, r.z1));
    const mesh = new THREE.Mesh(
      orthogonalFloorGeometry(paths, holePaths, floor.base, 150, true, "union"),
      slab,
    );
    mesh.castShadow = mesh.receiveShadow = true;
    mesh.userData.walkSurface = true;
    parent.add(mesh);
    return;
  }

  const z0 = inset, z1 = depth - inset;
  const xs = [x0 + inset, x1 - inset, ...holes.flatMap(r => [r.x0, r.x1])].sort((a, b) => a - b);
  const zs = [z0, z1, ...new Set(holes.flatMap(r => [r.z0, r.z1]))].sort((a, b) => a - b);
  for (let i = 1; i < xs.length; i++) {
    for (let j = 1; j < zs.length; j++) {
      const x = (xs[i - 1] + xs[i]) / 2, z = (zs[j - 1] + zs[j]) / 2;
      if (!holes.some(r => x > r.x0 && x < r.x1 && z > r.z0 && z < r.z1)) {
        const piece = box(parent, slab, xs[i] - xs[i - 1], 150, zs[j] - zs[j - 1], x, floor.base - 75, z);
        if (piece) piece.userData.walkSurface = true;
      }
    }
  }
}

function addOpening(parent: THREE.Group, opening: Opening, thickness: number, outward: number) {
  const w = opening.width, h = opening.height, at = opening.at, sill = opening.bottom;
  if (opening.kind !== "window" && opening.kind !== "entry" && !outward) {
    // 室内门示意为打开，户型剖看时可辨认通路。
    box(parent, privateDoor, 36, h - 25, w - 44, at - w / 2 + 26, sill + h / 2, (w - 44) / 2);
    return;
  }
  const windowLike = opening.kind === "window" || opening.kind === "terrace-door";
  const profile = windowLike ? frame : opening.label === "堂屋正门" ? sharedDoor : unitDoor;
  const t = 82;
  const face = (thickness / 2 + 6) * outward;
  const into = -outward;
  const panel = windowLike ? glass : profile;
  box(parent, panel, w - 105, h - 82, 64, at, sill + h / 2, face + into * 36);
  for (const side of [-1, 1]) {
    box(parent, profile, t, h, 108, at + side * (w - t) / 2, sill + h / 2, face + into * 34);
    box(parent, profile, w - t, t, 108, at, sill + h / 2 + side * (h - t) / 2, face + into * 34);
  }
  box(parent, profile, 56, h - 60, 111, at, sill + h / 2, face + into * 30);
  if (windowLike) {
    box(parent, frame, w, 57, 112, at, sill + h * 0.73, face + into * 29);
    if (outward && sill) box(parent, trim, w + 195, 77, 230, at, sill - 36, face - into * 30);
  } else {
    for (const side of [-1, 1]) box(parent, matHandle, 38, 155, 35, at + side * 103, 1100, face - into * 29);
  }
}
const matHandle = mat(0xaa8b52, 0.4);

const doorMats = { wood: privateDoor, dark: frame, glass, ...doorFinishMaterials() };

function addWall(parent: THREE.Group, villa: Villa, wall: Wall, floor: Floor, scope: Scope, index: number, cut: boolean, editor: boolean) {
  if (wall.role === "virtual") return;
  const bounds = scopeBounds(villa, index, scope);
  const { a, b } = wall;
  const span = lengthOf(a, b);
  const direction = (b.x - a.x) / span;
  let low = 0, high = span;
  if (direction) {
    const [first, last] = bounds.map(x => (x - a.x) / direction).sort((x, y) => x - y);
    low = Math.max(low, first);
    high = Math.min(high, last);
  } else if (a.x < bounds[0] || a.x > bounds[1]) {
    return;
  }
  const thickness = thicknessOf(wall);
  const wallGroup = new THREE.Group();
  wallGroup.name = wall.id;
  wallGroup.userData.editId = `wall:${wall.id}`;
  wallGroup.position.set(a.x, floor.base, a.z);
  wallGroup.rotation.y = -Math.atan2(b.z - a.z, b.x - a.x);
  if (wall.exterior) {
    if (a.x === b.x) {
      wallGroup.position.x -= Math.sign(a.x) * thickness / 2;
      low = Math.max(low, thickness);
      if (b.z === villa.dimensions.depth) high = Math.min(high, span - thickness);
    } else {
      wallGroup.position.z += a.z === villa.dimensions.depth ? -thickness / 2 : thickness / 2;
    }
  } else {
    // 室内隔墙端头埋入墙体，避免相邻墙端露出细缝。
    low -= 8;
    high += 8;
  }
  if (high <= low) return;
  parent.add(wallGroup);
  const height = cut ? 1200 : floor.height - 150;
  const surface = wall.exterior ? stone : insideWall;
  // 局部坐标的正 Z 方向随墙线走向变化，门窗框始终向室外安装。
  const outward = !wall.exterior ? 0 : a.z === b.z
    ? Math.sign(b.x - a.x) * (a.z === villa.dimensions.depth ? 1 : -1)
    : -Math.sign(b.z - a.z) * Math.sign(a.x);
  const wallPart = (x0: number, x1: number, y0: number, y1: number) => {
    const piece = box(wallGroup, surface, x1 - x0, y1 - y0, thickness, (x0 + x1) / 2, (y0 + y1) / 2, 0);
    if (piece) piece.userData.walkObstacle = true;
  };
  let cursor = low;
  for (const opening of wall.openings) {
    const start = Math.max(low, opening.at - opening.width / 2);
    const end = Math.min(high, opening.at + opening.width / 2);
    if (end <= start) continue;
    wallPart(cursor, start, 0, height);
    if (opening.bottom > 0) wallPart(start, end, 0, Math.min(opening.bottom, height));
    if (opening.bottom + opening.height < height) wallPart(start, end, opening.bottom + opening.height, height);
    if (start === opening.at - opening.width / 2 && end === opening.at + opening.width / 2
      && (!cut || editor)) {
      const openingGroup = new THREE.Group();
      openingGroup.userData.editId = `opening:${opening.id}`;
      openingGroup.name = opening.label;
      wallGroup.add(openingGroup);
      const { at, bottom: sill, width: w, height: h, kind, hinge, side } = opening;
      if (kind === "window") {
        // 高大洞口用 continuous 分格（中大旁小），贴近外观参考。
        const mode = h >= 2000 || w >= 2200 ? "continuous" : "standard";
        const window = windowModel(openingGroup, moveWindowDesign(windowDesign(w, h, mode), at, sill),
          { glass, dark: frame }, { intoRoom: outward ? -outward : 1, top: cut ? height : Infinity });
        window.traverse(mesh => { if (mesh instanceof THREE.Mesh) mesh.userData.walkObstacle = true; });
        // 正立面高大窗浅套框（勿过厚，否则中开间发闷）。
        if (outward && (h >= 2000 || w >= 2200)) {
          const face = (thickness / 2 + 6) * outward;
          const reveal = 72;
          for (const side of [-1, 1] as const) {
            box(openingGroup, frame, reveal, h + 80, 100, at + side * (w + reveal) / 2, sill + h / 2, face - outward * 50);
          }
          box(openingGroup, frame, w + reveal * 2, reveal, 100, at, sill + h + reveal / 2, face - outward * 50);
          if (sill > 40) {
            box(openingGroup, frame, w + reveal * 2, reveal, 100, at, sill - reveal / 2, face - outward * 50);
          }
        }
      } else if (kind === "entry" && !editor) {
        addOpening(openingGroup, opening, thickness, outward);
      } else {
        const materialKind = kind === "terrace-door" ? "slidingDoor" : kind === "entry" ? "doubleDoor"
          : kind === "hall-door" || kind === "stair-door" || kind === "room-door" ? "door" : kind;
        doorModel(openingGroup, { at, sill, w, h, kind: materialKind, hinge, side }, doorMats, {
          ...(kind === "entry" ? { style: "bronze" as const } : {}), thickness, outward: outward || -1,
          open: !outward || editor,
        });
      }
      if (editor && !openingGroup.children.some(item => item.children.length > 0)) {
        const marker = new THREE.Mesh(new THREE.BoxGeometry(w, 40, thickness + 40), invisiblePick);
        marker.position.set(at, Math.min(height, sill), 0);
        openingGroup.add(marker);
      }
    }
    cursor = end;
  }
  wallPart(cursor, high, 0, height);
}

const invisiblePick = new THREE.MeshBasicMaterial({ visible: false });
const roomFinishes = [mat(0xd5c4a6), mat(0xc1cbbe), mat(0xe2c89b)];
const stairStep = (parent: THREE.Group, w: number, h: number, d: number, x: number, y: number, z: number) => {
  const step = box(parent, slab, w, h, d, x, y - h / 2, z);
  if (step) step.userData.walkSurface = true;
};

function addStair(parent: THREE.Group, floor: Floor, stair: Stair, showRails: boolean, receiving = false) {
  const group = new THREE.Group();
  group.name = `stair-${stair.unit}`;
  group.userData.editId = `stair:${stair.unit}`;
  if (receiving) group.userData.nonEditable = true;
  parent.add(group);
  const { rect: r, steps, rise } = stair;
  const triple = stair.model === "triple";
  const slopeDepth = r.z1 - r.z0 - 1130;
  const middleSteps = triple ? 4 : 0;
  const flightSteps = (steps - middleSteps) / 2;
  const riser = rise / steps;
  const tread = slopeDepth / (flightSteps - 1);
  const mid = (r.x0 + r.x1) / 2;
  const sign = stair.unit === "left" ? -1 : 1;
  const lane = (r.x1 - r.x0 - 165) / 2;
  const lowerX = mid - sign * (lane / 2 + 80);
  const upperX = mid + sign * (lane / 2 + 80);
  for (let i = 0; i < flightSteps - 1; i++) {
    const z = r.z0 + (i + 0.5) * tread;
    stairStep(group, lane, riser + 180, tread - 2, lowerX, floor.base + (i + 1) * riser, z);
    stairStep(group, lane, riser + 180, tread - 2, upperX, floor.base + rise - (i + 1) * riser, z);
  }
  const lowerLanding = floor.base + flightSteps * riser;
  const upperLanding = floor.base + (flightSteps + middleSteps) * riser;
  const landingZ = r.z1 - 565;
  if (triple) {
    const landingWidth = lane * .55;
    stairStep(group, landingWidth, 170, 1130, lowerX - sign * (lane - landingWidth) / 2, lowerLanding, landingZ);
    stairStep(group, landingWidth, 170, 1130, upperX + sign * (lane - landingWidth) / 2, upperLanding, landingZ);
    const span = (r.x1 - r.x0 - 2 * landingWidth) / middleSteps;
    for (let i = 0; i < middleSteps; i++) {
      const x = mid + sign * (-((r.x1 - r.x0) / 2) + landingWidth + (i + .5) * span);
      stairStep(group, span - 2, riser + 170, 1130, x, lowerLanding + (i + 1) * riser, landingZ);
    }
  } else {
    stairStep(group, r.x1 - r.x0, 170, 1130, mid, lowerLanding, landingZ);
  }
  if (showRails) {
    const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
    const lowerRailX = mid - sign * 57, upperRailX = mid + sign * 57;
    const style = resolvedRailingStyle(stair.railing, "stair");
    const lines = [
      [v(lowerRailX, floor.base + riser, r.z0 + 80), v(lowerRailX, lowerLanding - riser, r.z1 - 1130)],
      [v(upperRailX, upperLanding - riser, r.z1 - 1130), v(upperRailX, floor.base + rise - riser, r.z0 + 80)],
    ];
    const rails = new THREE.Group();
    railingNetwork(lines.map(([a, b]) => ({ a, b, style, height: 950 }))).render(rails);
    rails.traverse(mesh => { if (mesh instanceof THREE.Mesh) mesh.userData.walkObstacle = true; });
    group.add(rails);
  }
}

export interface RoofLayout { id: string; x: number; z: number; y: number; width: number; depth: number; rise: number }

export function roofLayouts(villa: Villa): RoofLayout[] {
  const edges = bayEdges(villa.dimensions);
  const { eave, crownRise, depth, facade } = villa.dimensions;
  const third = villa.floors[2];
  const top = third.base + third.height;
  const front = centerFrontZ(facade);
  // 五开间主流官帽：两翼尽端屋面 + 中三开间主屋面 + 中开间前突官帽。
  // 尽端翼内界用 |edges[4]|（开间4／5分界正值），勿用 edges[1]（负值）否则翼宽会撑到大半栋。
  const wingOuter = villa.width / 2;
  const wingInner = Math.abs(edges[4]);
  const wingWidth = wingOuter - wingInner;
  const sideZ = depth * terraceDepth / 11800;
  const mainHalf = wingInner;
  const mainFront = Math.min(0, front) - eave;
  const crownDepth = Math.max(2800, 3200 + Math.abs(front));
  return [
    ...([-1, 1].map(side => ({
      id: side < 0 ? "left" : "right",
      x: side * (wingInner + wingWidth / 2),
      z: (depth + sideZ) / 2,
      y: top + 160,
      width: wingWidth + 2 * eave,
      depth: depth - sideZ + 2 * eave,
      rise: 1180,
    }))),
    {
      id: "main",
      x: 0,
      z: (depth + mainFront) / 2,
      y: top + 480,
      width: mainHalf * 2 + 2 * eave,
      depth: depth - mainFront + 2 * eave,
      rise: 1480,
    },
    {
      id: "crown",
      x: 0,
      z: front + crownDepth / 2 - eave * 0.35,
      y: top + 480 + crownRise,
      width: villa.dimensions.bays[2] + 2 * eave + 480,
      depth: crownDepth + eave,
      rise: 1100,
    },
  ];
}

function roofOwner(id: string) {
  return id === "crown" ? 1 : 0;
}

function addRoofProxy(parent: THREE.Group, layout: RoofLayout) {
  const { x, z, y, width, depth, rise } = layout;
  const w = width / 2, d = depth / 2;
  // 与 hipRoofSurfaces 一致：run = min(全宽, 全深) / 2 = min(半宽, 半深)
  const run = Math.min(w, d);
  const proxy = new THREE.BufferGeometry();
  if (w >= d) {
    proxy.setAttribute("position", new THREE.Float32BufferAttribute([
      -w, 0, -d, w, 0, -d, w, 0, d, -w, 0, d,
      -w + run, rise, -d + run, w - run, rise, d - run,
    ], 3));
  } else {
    proxy.setAttribute("position", new THREE.Float32BufferAttribute([
      -w, 0, -d, w, 0, -d, w, 0, d, -w, 0, d,
      -w + run, rise, -d + run, w - run, rise, d - run,
    ], 3));
  }
  proxy.setIndex([0, 4, 1, 1, 4, 5, 1, 5, 2, 2, 5, 3, 3, 5, 4, 3, 4, 0]);
  proxy.computeVertexNormals();
  const surface = new THREE.Mesh(proxy, mats.villaRoof);
  surface.name = "roof-surface";
  surface.visible = false;
  surface.position.set(x, y, z);
  parent.add(surface);
  box(parent, mats.villaRoofJoint, Math.max(200, Math.abs(width - depth) + 170), 112, 154, x, y + rise + 43, z)!.name = "roof-ridge";
  for (const side of [-1, 1]) {
    box(parent, mats.roofGutter, width + 34, 100, 158, x, y - 50, z + side * d);
    box(parent, mats.roofGutter, 158, 100, depth - 142, x + side * w, y - 50, z);
    box(parent, soffit, width - 160, 48, 210, x, y - 120, z + side * (d - 40));
    box(parent, trim, width - 220, eyelidFixed.fasciaHeight, 170, x, y - 200, z + side * (d - 120));
  }
}

function addRoofs(root: THREE.Group, villa: Villa) {
  const layouts = roofLayouts(villa);
  const hips = layouts.map(layout => {
    const owner = roofOwner(layout.id);
    const hip = hipRoofSurfaces(
      layout.x - layout.width / 2, layout.z - layout.depth / 2,
      layout.width, layout.depth, layout.y, layout.rise, owner,
    );
    return { layout, hip, owner };
  });
  const original = hips.flatMap(item => item.hip.faces);
  const joined = joinRoofFaces(original);
  for (const { layout, hip, owner } of hips) {
    const parent = new THREE.Group();
    parent.name = `roof-${layout.id}`;
    root.add(parent);
    const faces = joined.filter(face => face.owner === owner);
    addTiledRoof(parent, faces.length ? faces : hip.faces, mats.villaRoof, mats.villaRoofJoint, hip.ridges, original);
    addRoofProxy(parent, layout);
  }
}

function addFacade(
  facade: THREE.Group,
  roofSlabs: THREE.Group,
  roofCovers: THREE.Group,
  villa: Villa,
  showRoof: boolean,
  portico: THREE.Group,
) {
  const edges = bayEdges(villa.dimensions);
  const { crownRise, depth, facade: appearance } = villa.dimensions;
  const third = villa.floors[2].base;
  const top = third + villa.floors[2].height;
  const outer = villa.width / 2;
  const sideZ = depth * terraceDepth / 11800;
  const front = centerFrontZ(appearance);

  addSteppedFacadeMassing(facade, villa, mats, { portico });

  if (!showRoof) return;

  const inner = Math.abs(edges[4]);
  const mainWidth = inner * 2;
  const outerWing = outer - inner;
  const slabFront = Math.min(0, front) - 40;
  box(roofSlabs, mats.concrete, mainWidth + 86, 155, depth - slabFront + 86, 0, top - 68, (depth + slabFront) / 2)!.name = "roof-slab-main";
  for (const side of [-1, 1]) {
    box(roofSlabs, mats.concrete, outerWing - 23, 169, depth - sideZ + 75, side * (inner + outerWing / 2 + 31),
      top - 58, (depth + sideZ) / 2)!.name = side < 0 ? "roof-slab-left" : "roof-slab-right";
  }
  addRoofs(roofCovers, villa);
  const crown = roofLayouts(villa).at(-1)!;
  addCrownFace(
    facade,
    crown.width - 120,
    top + 460 + crownRise - 200,
    crown.z - crown.depth / 2 + 180,
    420,
    mats,
  );
}

type FloorModelOptions = { cut?: boolean; editor?: boolean; furniture?: boolean; labels?: boolean; hideRoundTables?: boolean; explode?: boolean; walk?: boolean };

export function addSceneLabel(parent: THREE.Group, label: string, x: number, y: number, z: number, boundary = false) {
  if (typeof document === "undefined") return;
  const paper = document.createElement("canvas");
  paper.width = 512; paper.height = 96;
  const brush = paper.getContext("2d");
  if (!brush) return;
  brush.font = '600 40px "PingFang SC", sans-serif';
  const width = Math.min(500, Math.ceil(brush.measureText(label).width) + 38);
  const start = (512 - width) / 2;
  brush.fillStyle = boundary ? "#fff0c7" : "#fffaf0ed";
  brush.beginPath();
  brush.roundRect(start, 18, width, 60, 10);
  brush.fill();
  brush.fillStyle = "#494235";
  brush.textAlign = "center";
  brush.textBaseline = "middle";
  brush.fillText(label, 256, 51, width - 24);
  const map = new THREE.CanvasTexture(paper);
  map.colorSpace = THREE.SRGBColorSpace;
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({
    map, depthWrite: false, depthTest: !boundary, sizeAttenuation: !boundary,
  }));
  sprite.userData.sceneLabel = true;
  sprite.position.set(x,y,z);
  // 边长标注在整地俯视时保持可读，房间标签仍随镜头远近缩放。
  const height = boundary ? 32 : 675;
  sprite.scale.set(height * paper.width / paper.height, height, 1);
  parent.add(sprite);
}

function addFloor(parent: THREE.Group, villa: Villa, index: number, scope: Scope, options: FloorModelOptions) {
  const floor = villa.floors[index];
  const { cut = false, editor = false, furniture = true, walk = false } = options;
  const slabGroup = new THREE.Group();
  slabGroup.name = "floor-slab";
  parent.add(slabGroup);
  floorSlab(slabGroup, villa, floor, index, scope);
  for (const wall of floor.walls) addWall(parent, villa, wall, floor, scope, index, cut, editor || walk);
  for (const stair of floor.stairs) if (scope === "all" || stair.unit === scope) addStair(parent, floor, stair, editor || walk || !cut);
  if (editor && !walk && !options.explode && index > 0) {
    for (const stair of villa.floors[index - 1].stairs) {
      if (scope === "all" || stair.unit === scope) addStair(parent, villa.floors[index - 1], stair, true, true);
    }
  }
  const [x0, x1] = scopeBounds(villa, index, scope);
  if (furniture) for (const item of floor.furniture) {
    if (item.x < x0 || item.x > x1 || (options.hideRoundTables && isRoundTable(item))) continue;
    const model = floorplanFurnitureModel(item, mats.glass);
    if (!model) continue;
    model.name = item.label ?? item.kind;
    model.userData.editId = `furniture:${item.id}`;
    const raised = item.kind === "fp-hunan-shrine" ? 0 : item.mountHeight ?? 0;
    model.position.set(item.x, floor.base + raised, item.z);
    model.rotation.y = item.rotation ?? 0;
    parent.add(model);
  }
  for (const room of floor.rooms) {
    if (scope !== "all" && room.unit !== scope) continue;
    const r = room.rect;
    const x = (r.x0 + r.x1) / 2, z = (r.z0 + r.z1) / 2;
    if (room.kind === "void") {
      const points = [[r.x0,r.z0],[r.x1,r.z0],[r.x1,r.z1],[r.x0,r.z1]].map(([px,pz]) => new THREE.Vector3(px, floor.base, pz));
      const style = resolvedRailingStyle(room.railing, "living");
      const rails = new THREE.Group();
      railingNetwork(points.map((a, i) => ({ a, b: points[(i + 1) % points.length], style, height: 1100 }))).render(rails);
      rails.userData.editId = `room:${room.id}`;
      rails.traverse(mesh => { if (mesh instanceof THREE.Mesh) mesh.userData.walkObstacle = true; });
      parent.add(rails);
      continue;
    }
    if (editor && !walk && !room.terrace) {
      const material = roomFinishes[room.unit === "left" ? 0 : room.unit === "right" ? 1 : 2];
      const marker = box(parent, material, r.x1 - r.x0, 6, r.z1 - r.z0, x, floor.base + 6, z);
      if (marker) marker.userData.editId = `room:${room.id}`;
    }
    if (options.labels && !walk) addSceneLabel(parent,room.label,x,floor.base+420,z);
    if (editor || walk) {
      const light = new THREE.Object3D();
      light.position.set(x, floor.base + Math.min(2420, floor.height - 300), z);
      light.userData.floorLight = !room.terrace;
      parent.add(light);
    }
  }
  if (index === 2) {
    for (const { unit, rect: r } of floor.stairVoids) {
      if (scope !== "all" && scope !== unit) continue;
      const inner = unit === "left" ? r.x1 : r.x0;
      glassBalustrade(parent, [inner, r.z0 + 90], [inner, r.z1 - 80], floor.base, mats);
      glassBalustrade(parent, [r.x0 + 90, r.z1], [r.x1 - 90, r.z1], floor.base, mats);
    }
  }
}

export function buildProjectionModel(villa: Villa, showRoof = true, furniture = false) {
  const house = new THREE.Group();
  house.name = "新宅主体";

  const foundation = new THREE.Group();
  foundation.name = "地基";
  foundation.userData.assemblyPart = true;
  const baseY = villa.dimensions.entryRise;
  const depth = villa.dimensions.depth;
  // 主体抬高台：通高到首层完成面；外扩盖住包角柱出挑，避免角柱脚悬空。
  if (baseY >= 90) {
    box(foundation, mats.british, villa.width + 420, baseY, depth + 420,
      0, baseY / 2, depth / 2);
  }
  // 门厅灰石台面＋三面阶由 addPorticoEntranceSteps 单独做，勿与英国棕台重叠闪动。
  addPorticoEntranceSteps(foundation, villa, mats);
  house.add(foundation);

  const levels: THREE.Group[] = [];
  for (const index of [0, 1, 2]) {
    const floor = new THREE.Group();
    floor.name = `floor-${index}`;
    addFloor(floor, villa, index, "all", { furniture });
    house.add(floor);
    levels.push(floor);
  }

  const facade = new THREE.Group();
  facade.name = "外立面";
  facade.userData.assemblyPart = true;
  const portico = new THREE.Group();
  portico.name = "门厅柱廊";
  const roofSlabs = new THREE.Group();
  roofSlabs.name = "屋面楼板与檐口";
  roofSlabs.userData.assemblyPart = true;
  const roofCovers = new THREE.Group();
  roofCovers.name = "屋面瓦片";
  roofCovers.userData.assemblyPart = true;
  addFacade(facade, roofSlabs, roofCovers, villa, showRoof, portico);
  house.add(facade, portico, roofSlabs, roofCovers);

  house.userData.assembly = { group: house, foundation, levels, facade, portico, roofSlabs, roofCovers };
  return house;
}

export function buildFloorModel(villa: Villa, scope: Scope, floor: number, options: FloorModelOptions = { cut: true }) {
  const scene = new THREE.Group();
  scene.scale.x = -1;
  const levels = options.explode || options.walk ? [0, 1, 2] : [floor];
  for (const index of levels) {
    const level = new THREE.Group();
    level.name = `floor-${index}`;
    addFloor(level, villa, index, scope, options);
    level.position.y = options.walk ? 0 : options.explode ? (index - floor) * 1200 - villa.floors[0].base : -villa.floors[floor].base;
    scene.add(level);
  }
  return scene;
}
