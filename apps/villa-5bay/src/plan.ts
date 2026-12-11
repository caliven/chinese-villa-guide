import { escapeHtml, formatMm, areaM2 } from "./units.ts";
import {
  bayEdges, centerBayPortico, floorNames, isRoundTable, lengthOf, openingPoint, terraceDepth, thicknessOf, unitNames,
  type Opening, type Point, type Rect, type Room, type Scope, type Villa, type Wall,
} from "./layout.ts";
import { scopeBounds } from "./model.ts";
import { openingSymbolSvg, type OpeningKind } from "./openings.ts";
import { floorplanFurnitureSymbol } from "./floorplan-furniture.ts";
import { furnitureDisplayName, furnitureHasUseZone, rotationToDeg } from "./furniture-catalog.ts";
import { furnitureSelectionChrome, roomSelectionChrome } from "../../../packages/plan-editor/src/selection-chrome.ts";
const xy = ({ x, z }: Point) => `${x} ${-z}`;
const line = (a: Point, b: Point) => `M ${xy(a)} L ${xy(b)}`;
const rect = (r: Rect, cls: string) =>
  `<rect class="${cls}" x="${r.x0}" y="${-r.z1}" width="${r.x1 - r.x0}" height="${r.z1 - r.z0}"/>`;
const handle = (p: Point, type: string) => type === "rotate"
  ? `<circle class="edit-rotate-handle" cx="${p.x}" cy="${-p.z}" r="120" data-handle="${type}"/>`
  : `<rect class="edit-handle" x="${p.x - 120}" y="${-p.z - 120}" width="240" height="240" data-handle="${type}"/>`;
const shape = (room: Room, cls: string) => room.outline
  ? `<polygon class="${cls}" points="${room.outline.map(xy).join(" ")}"/>` : rect(room.rect, cls);
const picked = (id: string, selected: string | null) => id === selected ? " is-selected" : "";

function duplexRoomChrome(room: Room, primary: boolean) {
  const r = room.rect;
  return roomSelectionChrome(
    { x0: r.x0, z0: r.z0, x1: r.x1, z1: r.z1 },
    {
      primary,
      flipZ: true,
      outlineMarkup: room.outline
        ? `<polygon class="edit-selection edit-selection-room" fill="none" points="${room.outline.map(xy).join(" ")}"/>`
        : undefined,
    },
  );
}

export function roomArea(room: Room) {
  if (!room.outline) return areaM2(room.rect.x1 - room.rect.x0, room.rect.z1 - room.rect.z0);
  const loop = room.outline;
  return Math.abs(loop.reduce((sum, point, i) => {
    const next = loop[(i + 1) % loop.length];
    return sum + point.x * next.z - next.x * point.z;
  }, 0)) / 2e6;
}

function drawOpening(wall: Wall, o: Opening, selected: string | null) {
  const id = `opening:${o.id}`;
  const kind: OpeningKind = o.kind === "entry" ? "doubleDoor" : o.kind === "terrace-door" ? "slidingDoor"
    : o.kind === "room-door" || o.kind === "hall-door" || o.kind === "stair-door" ? "door" : o.kind;
  const offset = o.at - o.width / 2;
  const a = openingPoint(wall, offset), b = openingPoint(wall, offset + o.width);
  const angle = Math.atan2(wall.b.z - wall.a.z, wall.b.x - wall.a.x) * 180 / Math.PI;
  const middle = openingPoint(wall, o.at);
  const label = ["entry", "hall-door", "stair-door"].includes(o.kind) ? o.label : "";
  return `<g data-edit="${id}" class="duplex-opening${picked(id, selected)}"><title>${escapeHtml(o.label)}</title>
    <g transform="translate(${xy(wall.a)}) rotate(${-angle}) scale(1 -1)">${openingSymbolSvg({
      offset, width: o.width, kind, hinge: o.hinge, side: o.side,
    }, thicknessOf(wall))}</g>
    <path class="duplex-wall-hit" d="${line(a, b)}"/>
    ${label ? `<text class="duplex-door-label room-label" x="${middle.x}" y="${-middle.z + 410}">${escapeHtml(label)}</text>` : ""}
    ${id === selected ? handle(a, "start") + handle(b, "end") : ""}</g>`;
}

/**
 * 直角邻墙端头伸出至对侧外皮（同三开间 physicalWallJoinExtensions），
 * 避免 butt 描边在拐角留下空白；门洞切开的内端不伸。
 */
export function wallJoinExtend(wall: Wall, peers: readonly Wall[]) {
  const thick = thicknessOf(wall);
  const span = lengthOf(wall.a, wall.b);
  if (!thick || span < 1) return { start: 0, end: 0 };
  const ux = (wall.b.x - wall.a.x) / span, uz = (wall.b.z - wall.a.z) / span;
  const ownHalf = thick / 2, epsilon = 1, collinearDot = 0.2;
  const extendAt = (point: Point, outX: number, outZ: number) => {
    let reach = 0;
    for (const peer of peers) {
      if (peer.id === wall.id) continue;
      const pt = thicknessOf(peer);
      const plen = lengthOf(peer.a, peer.b);
      if (!pt || plen < 1) continue;
      const px = (peer.b.x - peer.a.x) / plen, pz = (peer.b.z - peer.a.z) / plen;
      if (Math.abs(ux * px + uz * pz) > collinearDot) continue;
      const dx = point.x - peer.a.x, dz = point.z - peer.a.z;
      const along = dx * px + dz * pz, across = Math.abs(dx * -pz + dz * px);
      if (along < -ownHalf - epsilon || along > plen + ownHalf + epsilon || across > pt / 2 + epsilon) continue;
      const cx = peer.a.x + px * Math.max(0, Math.min(plen, along));
      const cz = peer.a.z + pz * Math.max(0, Math.min(plen, along));
      const half = pt / 2;
      reach = Math.max(
        reach,
        (cx - pz * half - point.x) * outX + (cz + px * half - point.z) * outZ,
        (cx + pz * half - point.x) * outX + (cz - px * half - point.z) * outZ,
      );
    }
    return Math.max(0, reach);
  };
  return { start: extendAt(wall.a, -ux, -uz), end: extendAt(wall.b, ux, uz) };
}

function drawWall(
  wall: Wall,
  peers: readonly Wall[],
  active: (id: string) => string | null,
  wallWidths: boolean,
) {
  const id = `wall:${wall.id}`;
  const selected = active(id);
  const span = lengthOf(wall.a, wall.b);
  const join = wallJoinExtend(wall, peers);
  const ux = span > 0 ? (wall.b.x - wall.a.x) / span : 0;
  const uz = span > 0 ? (wall.b.z - wall.a.z) / span : 0;
  const strokeA = { x: wall.a.x - ux * join.start, z: wall.a.z - uz * join.start };
  const strokeB = { x: wall.b.x + ux * join.end, z: wall.b.z + uz * join.end };
  let path = "";
  let cursor = 0;
  for (const o of wall.openings) {
    const from = cursor <= 0 ? strokeA : openingPoint(wall, cursor);
    path += `${line(from, openingPoint(wall, o.at - o.width / 2))} `;
    cursor = o.at + o.width / 2;
  }
  path += line(cursor <= 0 ? strokeA : openingPoint(wall, cursor), strokeB);
  const mid = openingPoint(wall, span / 2);
  const thick = thicknessOf(wall);
  return `<g data-edit="${id}" class="duplex-wall-group${picked(id, selected)}">
    <path d="${path}" class="duplex-wall ${wall.exterior || wall.role === "bearing" ? "outside-wall" : "partition"}${thick ? "" : " virtual"}" stroke-width="${thick || 32}"/>
    <path d="${path}" class="duplex-wall-hit"/>
    ${wallWidths && thick ? `<text class="wall-thick-label duplex-dim-label" x="${mid.x}" y="${-mid.z - 240}">${thick}</text>` : ""}
    ${id === selected && wall.editable ? handle(wall.a, "a") + handle(wall.b, "b") : ""}
  </g>${wall.openings.map(item => drawOpening(wall, item, active(`opening:${item.id}`))).join("")}`;
}

const dimN = (n: number) => Math.round(n);
const PLAN_DIM_FACE = 720;
const PLAN_DIM_CHAIN = 900;
/** 字高半幅；北侧 y=−z 后「外」为 +y，南侧为 −y。 */
const PLAN_DIM_LABEL = 380;

/** 水平尺寸链（世界 z 档；SVG y=−z）。仿三开间外圈；数字在标线外侧，避免压墙。 */
function hDimChain(breaks: number[], z: number, labelSide: "north" | "south") {
  if (breaks.length < 2) return "";
  const y = -dimN(z);
  const xs = breaks.map(dimN);
  const ext = xs.map(x => `<path d="M${x} ${y} V${-dimN(labelSide === "north" ? z + 180 : z - 180)}" class="dim-ext"/>`).join("");
  const line = `<path d="M${xs[0]} ${y} H${xs.at(-1)}"/>`;
  const ticks = xs.map(x => `<path d="M${x - 40} ${y + 40} L${x + 40} ${y - 40}"/>`).join("");
  let labels = "";
  for (let i = 0; i < breaks.length - 1; i++) {
    const a = breaks[i], b = breaks[i + 1], seg = Math.round(b - a);
    if (seg <= 0) continue;
    // 五开间平面 y=−z：北（门厅前／图底）字在线外 = y+；南（屋后／图顶）= y−。
    const ly = labelSide === "north" ? y + PLAN_DIM_LABEL : y - PLAN_DIM_LABEL;
    labels += `<text x="${dimN((a + b) / 2)}" y="${ly}" class="duplex-dim-label">${formatMm(seg)}</text>`;
  }
  return `${ext}${line}${ticks}${labels}`;
}

/** 竖直尺寸链（世界 x 档；沿 z）。 */
function vDimChain(breaks: number[], x: number, side: "east" | "west") {
  if (breaks.length < 2) return "";
  const xx = dimN(x);
  const zs = breaks.map(dimN);
  const ys = zs.map(z => -z);
  const ext = ys.map(y => `<path d="M${xx} ${y} H${dimN(side === "east" ? x - 180 : x + 180)}"/>`).join("");
  const line = `<path d="M${xx} ${ys[0]} V${ys.at(-1)}"/>`;
  const ticks = ys.map(y => `<path d="M${xx - 40} ${y + 40} L${xx + 40} ${y - 40}"/>`).join("");
  const rot = side === "east" ? 90 : -90;
  let labels = "";
  for (let i = 0; i < breaks.length - 1; i++) {
    const a = breaks[i], b = breaks[i + 1], seg = Math.round(b - a);
    if (seg <= 0) continue;
    const midY = -dimN((a + b) / 2);
    const lx = dimN(side === "east" ? x + 300 : x - 300);
    labels += `<text x="${lx}" y="${midY}" class="duplex-dim-label" transform="rotate(${rot} ${lx} ${midY})">${formatMm(seg)}</text>`;
  }
  return `${ext}${line}${ticks}${labels}`;
}

/** 四边外圈尺寸：南／北面宽开间＋总宽，东／西进深（含中开间外凸，一～三层同）。 */
function planOuterDimensions(
  left: number, right: number, depth: number, frontOut: number, bayBreaks: number[],
) {
  const southFace = depth + PLAN_DIM_FACE;
  const southOuter = southFace + PLAN_DIM_CHAIN;
  const northFace = -frontOut - PLAN_DIM_FACE;
  const northOuter = northFace - PLAN_DIM_CHAIN;
  const eastFace = right + PLAN_DIM_FACE;
  const eastOuter = eastFace + PLAN_DIM_CHAIN;
  const westFace = left - PLAN_DIM_FACE;
  const westOuter = westFace - PLAN_DIM_CHAIN;
  const depthBreaks = frontOut > 0 ? [-frontOut, 0, depth] : [0, depth];
  return {
    svg: [
      // 南（屋后）：开间链＋总宽
      hDimChain(bayBreaks, southFace, "south"),
      hDimChain([left, right], southOuter, "south"),
      // 北（正立面／门厅前）：开间链＋总宽
      hDimChain(bayBreaks, northFace, "north"),
      hDimChain([left, right], northOuter, "north"),
      // 东／西：门厅外凸＋主体进深，外档总进深
      vDimChain(depthBreaks, eastFace, "east"),
      vDimChain([depthBreaks[0], depthBreaks.at(-1)!], eastOuter, "east"),
      vDimChain(depthBreaks, westFace, "west"),
      vDimChain([depthBreaks[0], depthBreaks.at(-1)!], westOuter, "west"),
    ].join(""),
    padSouth: southOuter - depth + PLAN_DIM_LABEL + 200,
    // 北侧标线在 −northOuter，数字再向外 PLAN_DIM_LABEL。
    padNorth: -northOuter - frontOut + PLAN_DIM_LABEL + 200,
    padEast: eastOuter - right + 400,
    padWest: left - westOuter + 400,
  };
}

export interface PlanOptions {
  selected: string | null; multiSelection?: ReadonlySet<string>; start: Point | null; editing: boolean; wallWidths: boolean; dims: boolean;
  labels: boolean; furniture: boolean; hideRoundTables?: boolean; grid: boolean; chairClearance: boolean; useClearance: boolean;
  tool?: "select" | "wall" | "room" | "door" | "furniture";
}

export function floorPlan(villa: Villa, index: number, scope: Scope, options: PlanOptions) {
  const { selected, start } = options;
  const active = (id: string) => selected === id || options.multiSelection?.has(id) ? id : null;
  const floor = villa.floors[index];
  const depth = villa.dimensions.depth;
  const porch = centerBayPortico(villa.dimensions);
  const frontOut = porch.projection;
  const [left, right] = scopeBounds(villa, index, scope);
  const allEdges = bayEdges(villa.dimensions);
  const edges = allEdges.filter(x => x >= left && x <= right);
  if (edges[0] > left) edges.unshift(left);
  if (edges.at(-1)! < right) edges.push(right);
  const outerDims = planOuterDimensions(left, right, depth, frontOut, edges);
  const rooms = floor.rooms.filter(room => scope === "all" || room.unit === scope);
  const stairs = [...floor.stairs, ...floor.stairVoids.filter(hole => !floor.stairs.some(stair => stair.unit === hole.unit))];
  const visibleStairs = stairs.filter(stair => scope === "all" || stair.unit === scope);
  const name = `${scope === "all" ? "整层" : unitNames[scope]} · ${floorNames[index]}`;
  const sideFront = depth * terraceDepth / 11800;
  const viewX = left - outerDims.padWest;
  const viewW = right - left + outerDims.padWest + outerDims.padEast;
  const viewY = -depth - outerDims.padSouth;
  const viewH = depth + frontOut + outerDims.padSouth + outerDims.padNorth;
  const clipY = -depth - 280;
  const clipH = depth + 900 + frontOut;
  const stairMarkup = visibleStairs.map(stair => {
    const r = stair.rect, id = `stair:${stair.unit}`;
    const middle = (r.x0 + r.x1) / 2;
    const triple = "model" in stair && stair.model === "triple";
    const risers = "steps" in stair ? (Number(stair.steps) - (triple ? 4 : 0)) / 2 : 0;
    const landing = r.z1 - 1130;
    const treads = Array.from({ length: risers }, (_, i) => {
      const z = r.z0 + (landing - r.z0) * i / risers;
      return `M ${r.x0} ${-z} H ${r.x1}`;
    }).join(" ");
    const across = triple ? Array.from({ length: 5 }, (_, i) => {
      const x = r.x0 + (r.x1 - r.x0) * i / 4;
      return `M ${x} ${-landing} V ${-r.z1}`;
    }).join(" ") : "";
    return `<g data-edit="${id}" class="duplex-stair-group${picked(id, active(id))}">
      ${rect(r, "duplex-stair")}<path class="duplex-stair-lines" d="${treads} ${across} M ${middle} ${-r.z0} V ${-landing}"/>
      ${options.labels ? `<text class="duplex-room-label" x="${middle}" y="${-r.z1 + 710}">${risers ? triple ? "三跑楼梯" : "双跑楼梯" : "楼梯洞口"}</text>` : ""}</g>`;
  }).join("");
  const furnishings = options.furniture ? floor.furniture.filter(item => item.x >= left && item.x <= right && (!options.hideRoundTables || !isRoundTable(item))).map(item => {
    const id = `furniture:${item.id}`, chosen = active(id) !== null;
    const clearance = isRoundTable(item) && options.chairClearance
      ? `<circle class="duplex-clearance" r="${item.w / 2 + 550}"/>`
      : options.useClearance && furnitureHasUseZone(item.kind)
        ? `<rect class="duplex-clearance" x="${-item.w / 2}" y="${item.d / 2}" width="${item.w}" height="650"/>` : "";
    return `<g class="furniture-root${picked(id, active(id))}" data-edit="${id}" data-furniture="${item.id}" transform="translate(${xy(item)}) rotate(${-rotationToDeg(item.rotation ?? 0)})">
      <title>${escapeHtml(furnitureDisplayName(item))}</title>
      <rect class="furniture-hit edit-hit" x="${-item.w / 2}" y="${-item.d / 2}" width="${item.w}" height="${item.d}" fill="#365a48" fill-opacity="0.001" stroke="none"/>
      ${clearance}
      <g transform="scale(1 -1)" pointer-events="none">${floorplanFurnitureSymbol(item) ?? rect({x0:-item.w/2,x1:item.w/2,z0:-item.d/2,z1:item.d/2},"duplex-furniture-fallback")}</g>
      ${chosen ? furnitureSelectionChrome(item.w, item.d, true) : ""}</g>`;
  }).join("") : "";
  const toolClass = options.editing && options.tool && options.tool !== "select" ? ` tool-${options.tool}` : "";
  const porchFill = frontOut > 0
    ? rect({
      x0: Math.max(left, porch.x0),
      x1: Math.min(right, porch.x1),
      z0: porch.zFront,
      z1: 0,
    }, "duplex-floor-fill")
    : "";
  return `<svg class="floor-svg editor-floor-svg${options.editing ? " editing" : ""}${toolClass}" role="img" aria-label="${name}平面图"
    viewBox="${viewX} ${viewY} ${viewW} ${viewH}" xmlns="http://www.w3.org/2000/svg">
    <defs><clipPath id="duplex-plan-clip"><rect x="${left - 140}" y="${clipY}" width="${right - left + 280}" height="${clipH}"/></clipPath>
      <pattern id="duplex-grid" width="500" height="500" patternUnits="userSpaceOnUse"><circle cx="250" cy="250" r="21" fill="#dad1bf"/></pattern></defs>
    <g class="plan-world">
      ${options.grid ? '<rect x="-100000" y="-100000" width="200000" height="200000" fill="url(#duplex-grid)" pointer-events="none"/>' : ""}
      ${rect({x0:left,x1:right,z0:0,z1:depth}, "duplex-floor-fill")}
      ${porchFill}
      <g clip-path="url(#duplex-plan-clip)">
        ${index === 2 ? `${rect({x0:-villa.width / 2,x1:allEdges[1],z0:0,z1:sideFront}, "duplex-terrace")}
          ${rect({x0:allEdges[4],x1:villa.width / 2,z0:0,z1:sideFront}, "duplex-terrace")}` : ""}
        ${rooms.filter(r => !r.terrace).map(r => {
          const key = `room:${r.id}`;
          return `<g data-edit="${key}" data-room="${r.id}" class="duplex-room-group${picked(key, active(key))}">
          ${shape(r, `duplex-room ${r.unit}${r.bedroom ? " bedroom" : ""}${r.kind === "void" ? " duplex-void" : ""}`)}
          </g>`;
        }).join("")}
        ${stairMarkup}
        ${floor.walls.map(w => drawWall(w, floor.walls, active, options.wallWidths)).join("")}
        ${furnishings}
        ${rooms.filter(r => !r.terrace && active(`room:${r.id}`)).map(r =>
          `<g data-edit="room:${r.id}" class="duplex-room-selection">${duplexRoomChrome(r, selected === `room:${r.id}`)}</g>`).join("")}
        ${options.labels ? rooms.map(room => {
          const { rect: r } = room, x = (r.x0 + r.x1) / 2, y = -(r.z0 + r.z1) / 2;
          return `<g class="room-label duplex-room-caption"><text class="duplex-room-label" x="${x}" y="${y}">${escapeHtml(room.label)}</text>
            ${room.kind === "void" ? "" : `<text class="duplex-room-area" x="${x}" y="${y + 270}">${roomArea(room).toFixed(2)} ㎡</text>`}</g>`;
        }).join("") : ""}
        ${start ? `<circle cx="${start.x}" cy="${-start.z}" r="110" fill="#b5653a"/>` : ""}
      </g>
      ${options.dims ? `<g class="duplex-dimensions" aria-label="四周尺寸">${outerDims.svg}</g>` : ""}
    </g>
  </svg>`;
}
