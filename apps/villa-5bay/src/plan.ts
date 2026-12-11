import { escapeHtml, formatMm, areaM2 } from "./units.ts";
import {
  bayEdges, floorNames, isRoundTable, lengthOf, openingPoint, terraceDepth, thicknessOf, unitNames,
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

function drawWall(wall: Wall, active: (id: string) => string | null, wallWidths: boolean) {
  const id = `wall:${wall.id}`;
  const selected = active(id);
  let path = "";
  let cursor = 0;
  for (const o of wall.openings) {
    path += `${line(openingPoint(wall, cursor), openingPoint(wall, o.at - o.width / 2))} `;
    cursor = o.at + o.width / 2;
  }
  path += line(openingPoint(wall, cursor), wall.b);
  const mid = openingPoint(wall, lengthOf(wall.a, wall.b) / 2);
  const thick = thicknessOf(wall);
  return `<g data-edit="${id}" class="duplex-wall-group${picked(id, selected)}">
    <path d="${path}" class="duplex-wall ${wall.exterior || wall.role === "bearing" ? "outside-wall" : "partition"}${thick ? "" : " virtual"}" stroke-width="${thick || 32}"/>
    <path d="${path}" class="duplex-wall-hit"/>
    ${wallWidths && thick ? `<text class="wall-thick-label duplex-dim-label" x="${mid.x}" y="${-mid.z - 240}">${thick}</text>` : ""}
    ${id === selected && wall.editable ? handle(wall.a, "a") + handle(wall.b, "b") : ""}
  </g>${wall.openings.map(item => drawOpening(wall, item, active(`opening:${item.id}`))).join("")}`;
}

function dimension(start: number, end: number, y: number) {
  return `<path d="M ${start} ${y} H ${end} M ${start} ${y - 100} v 200 M ${end} ${y - 100} v 200"/>
    <text x="${(start + end) / 2}" y="${y - 115}" class="duplex-dim-label">${formatMm(end - start)}</text>`;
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
  const [left, right] = scopeBounds(villa, index, scope);
  const allEdges = bayEdges(villa.dimensions);
  const edges = allEdges.filter(x => x >= left && x <= right);
  if (edges[0] > left) edges.unshift(left);
  if (edges.at(-1)! < right) edges.push(right);
  const bayDimensions = edges.slice(1).map((x, i) => dimension(edges[i], x, -depth - 630)).join("");
  const rooms = floor.rooms.filter(room => scope === "all" || room.unit === scope);
  const stairs = [...floor.stairs, ...floor.stairVoids.filter(hole => !floor.stairs.some(stair => stair.unit === hole.unit))];
  const visibleStairs = stairs.filter(stair => scope === "all" || stair.unit === scope);
  const name = `${scope === "all" ? "整层" : unitNames[scope]} · ${floorNames[index]}`;
  const sideFront = depth * terraceDepth / 11800;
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
  return `<svg class="floor-svg editor-floor-svg${options.editing ? " editing" : ""}${toolClass}" role="img" aria-label="${name}平面图"
    viewBox="${left - 1400} ${-depth - 1900} ${right - left + 2800} ${depth + 2920}" xmlns="http://www.w3.org/2000/svg">
    <defs><clipPath id="duplex-plan-clip"><rect x="${left - 140}" y="${-depth - 280}" width="${right - left + 280}" height="${depth + 900}"/></clipPath>
      <pattern id="duplex-grid" width="500" height="500" patternUnits="userSpaceOnUse"><circle cx="250" cy="250" r="21" fill="#dad1bf"/></pattern></defs>
    <g class="plan-world">
      ${options.grid ? '<rect x="-100000" y="-100000" width="200000" height="200000" fill="url(#duplex-grid)" pointer-events="none"/>' : ""}
      ${rect({x0:left,x1:right,z0:0,z1:depth}, "duplex-floor-fill")}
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
        ${floor.walls.map(w => drawWall(w, active, options.wallWidths)).join("")}
        ${allEdges.filter((x, i) => x >= left && x <= right && (index < 2 || (i !== 0 && i !== 5))).map(x =>
          rect({ x0: x - 170, x1: x + 170, z0: -210, z1: 5 }, "duplex-column")).join("")}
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
      ${options.dims ? `<g class="duplex-dimensions">${bayDimensions}${dimension(left, right, -depth - 1350)}
        <g transform="translate(${right + 740},${-depth}) rotate(90)">${dimension(0, depth, 0)}</g></g>` : ""}
    </g>
  </svg>`;
}
