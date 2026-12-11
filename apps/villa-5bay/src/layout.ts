import { defaultSite, parseSite, type SiteSettings } from "./site-settings.ts";
import {
  defaultFacadeAppearance,
  parseFacadeAppearance,
  type FacadeAppearance,
} from "./facade-appearance.ts";

import { FURNITURE_KINDS } from "./furniture-catalog.ts";
import type { Furniture } from "./furniture.ts";
import { OPENING_KINDS, type OpeningKind as EditorOpeningKind } from "./openings.ts";
import { isRailingStyle, type RailingStyle } from "./railing-options.ts";

export type { FacadeAppearance };

export type Point = { x: number; z: number };
export type Rect = { x0: number; x1: number; z0: number; z1: number };
export type Unit = "left" | "right";
export type Scope = "all" | Unit;
export type WallRole = "partition" | "bearing" | "virtual";
export type Partition = { a: Point; b: Point; id?: string; role?: WallRole; thickness?: number };
type Triple<T> = [T, T, T];
type Bays = [number, number, number, number, number];

export interface VillaDimensions {
  bays: Bays;
  depth: number;
  heights: Triple<number>;
  entryRise: number;
  eave: number;
  crownRise: number;
  facade: FacadeAppearance;
  site: SiteSettings;
}
export const defaultDimensions: VillaDimensions = {
  bays: [4200, 4200, 5200, 4200, 4200], depth: 11800, heights: [3600, 3300, 3300],
  entryRise: 450, eave: 780, crownRise: 1050,
  facade: { ...defaultFacadeAppearance },
  site: defaultSite,
};
export const floorNames = ["一层", "二层", "三层"] as const;
export const units = ["left", "right"] as const;
export const unitNames = { left: "左户", right: "右户" };
export const wallThickness = 240;
export const partitionThickness = 120;
export const terraceDepth = 2200;
export const widthOf = (d: VillaDimensions) => d.bays.reduce((sum, width) => sum + width, 0);

/**
 * 中开间外凸门厅（一～三层同宽同进深）：进深为 facade.columnProjection，**不计入** dimensions.depth（11800）。
 * 主体仍为 z=0…depth；凸段为 z=−projection…0。
 * 面宽＝正中开间（第 3 开间＝edges[2]…edges[3]）；bayEdges 以总宽中线为 0，
 * 左右对称时凸段中线必为 x=0（别墅正中）。
 * 四柱中：中两柱贴凸段左右角（外伸 columnProjection）；
 * 最外两柱独立、相对中开间内退 recessSide（默认外伸 1500）。
 */
export function centerBayPortico(d: VillaDimensions) {
  const edges = bayEdges(d);
  const projection = d.facade.steppedFront ? Math.max(0, d.facade.columnProjection) : 0;
  // 取中开间面宽，再贴齐总宽中线，确保凸段始终在别墅正中。
  const width = edges[3] - edges[2];
  const x0 = -width / 2;
  const x1 = width / 2;
  return {
    x0,
    x1,
    width,
    projection,
    zFront: -projection,
    zWall: 0,
  };
}

/** 首层投影面积＝主体矩形＋中开间外凸（外凸另计）。 */
export function firstFloorFootprintAreaM2(d: VillaDimensions) {
  const main = (widthOf(d) * d.depth) / 1_000_000;
  const porch = centerBayPortico(d);
  return main + (porch.width * porch.projection) / 1_000_000;
}

export type OpeningKind = "entry" | "hall-door" | "stair-door" | "room-door" | "terrace-door" | EditorOpeningKind;
const openingKinds: readonly string[] = ["entry", "hall-door", "stair-door", "room-door", "terrace-door", ...OPENING_KINDS];
export type OpeningShape = { width: number; bottom: number; height: number; kind: OpeningKind; label: string;
  hinge?: "start" | "end"; side?: "in" | "out" };
export type Opening = OpeningShape & { id: string; at: number };
export type OpeningEdit = OpeningShape & { id: string; fraction: number };
export type Wall = Partition & { id: string; exterior: boolean; unit?: Unit; openings: Opening[]; editable?: boolean; fixed?: boolean };
export type Room = { id: string; label: string; unit: Unit | "shared"; rect: Rect; bedroom?: boolean; terrace?: boolean;
  kind?: string; outline?: Point[]; railing?: RailingStyle };
export type PlacedFurniture = Furniture & { id: string };
export type StairOptions = { model: "double" | "triple"; railing?: RailingStyle };
export type Stair = { unit: Unit; rect: Rect; rise: number; steps: number } & StairOptions;
export type Floor = {
  base: number; height: number; walls: Wall[]; rooms: Room[]; stairs: Stair[];
  stairVoids: Pick<Stair, "unit" | "rect">[];
  furniture: PlacedFurniture[];
};
export type Villa = { dimensions: VillaDimensions; width: number; floors: Triple<Floor> };

export type FloorEdits = {
  partitions: Partition[]; removedWalls: string[];
  openings?: { wallId: string; items: OpeningEdit[] }[];
  rooms?: Room[];
  furniture?: PlacedFurniture[];
  stairs?: Partial<Record<Unit, StairOptions>>;
  notes?: { id: string; text: string }[];
};
export interface LayoutDraft {
  project: "duplex-villa";
  schema: 2;
  blank?: boolean;
  floors: Triple<FloorEdits>;
}
const emptyFloor = (): FloorEdits => ({ partitions: [], removedWalls: [] });
export const newDraft = (): LayoutDraft => ({ project: "duplex-villa", schema: 2, floors: [emptyFloor(), emptyFloor(), emptyFloor()] });

export const blankDraft = (): LayoutDraft => ({ ...newDraft(), blank: true });

function record(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === "object" && !Array.isArray(value);
}
function mm(value: unknown, min: number, max: number): value is number {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= min && value <= max;
}
export function parseDimensions(value: unknown): VillaDimensions {
  if (!record(value)) throw new Error("尺寸文件不是有效对象。");
  const { bays, depth, heights, entryRise, eave, crownRise } = value;
  if (!Array.isArray(bays) || bays.length !== 5 || !bays.every(bay => mm(bay, 3300, 6800))
    || bays[0] !== bays[4] || bays[1] !== bays[3]) throw new Error("开间须为左右对称的五个整数尺寸，每开间在 3300–6800 之间。");
  if (!mm(depth, 10000, 17000)) throw new Error("进深须在 10000–17000 之间，预留楼梯和交通空间。");
  if (!Array.isArray(heights) || heights.length !== 3 || !heights.every(height => mm(height, 2800, 4200))
    || !mm(entryRise, 0, 1200) || !mm(eave, 250, 1200) || !mm(crownRise, 350, 1500)) {
    throw new Error("请检查层高（2800–4200）、首层抬高（0–1200）、出檐（250–1200）和官帽抬高（350–1500）。");
  }
  return {
    bays: [...bays] as Bays,
    depth,
    heights: [...heights] as Triple<number>,
    entryRise,
    eave,
    crownRise,
    facade: parseFacadeAppearance(value.facade),
    site: parseSite(value.site),
  };
}

function validPoint(value: unknown): value is Point {
  // z 允许负值：一层中开间门厅外凸（凸字另计）落在 z<0。
  return record(value) && mm(value.x, -11000, 11000) && mm(value.z, -4000, 17000);
}
function partitionSegment(value: unknown): value is Partition {
  return record(value) && validPoint(value.a) && validPoint(value.b)
    && (value.a.x === value.b.x || value.a.z === value.b.z) && lengthOf(value.a, value.b) >= 150;
}
const roles: readonly string[] = ["partition", "bearing", "virtual"];
const idPattern = /^[a-z0-9][a-z0-9_/-]{0,95}$/i;
const validId = (value: unknown): value is string => typeof value === "string" && idPattern.test(value);
const validLabel = (value: unknown): value is string => typeof value === "string" && value.trim().length > 0 && value.length <= 80;
const validRect = (value: unknown): value is Rect => record(value)
  && mm(value.x0, -11000, 11000) && mm(value.x1, value.x0 + 100, 11000)
  && mm(value.z0, -4000, 17000) && mm(value.z1, value.z0 + 100, 17000);
const validOptional = <T,>(value: unknown, guard: (value: unknown) => value is T) => value === undefined || guard(value);
const validOutline = (value: unknown): value is Point[] => Array.isArray(value) && value.length >= 4 && value.length <= 240
  && value.every(validPoint)
  && value.every((p, i) => {
    const q = value[(i + 1) % value.length];
    return (p.x === q.x) !== (p.z === q.z);
  });

function uniqueList<T>(value: unknown, guard: (value: unknown) => value is T, key: (entry: T) => string, max: number): value is T[] {
  return Array.isArray(value) && value.length <= max && value.every(guard) && new Set(value.map(key)).size === value.length;
}
function validOpening(value: unknown): value is OpeningEdit {
  return record(value) && validId(value.id) && validLabel(value.label) && openingKinds.includes(String(value.kind))
    && typeof value.fraction === "number" && value.fraction >= 0 && value.fraction <= 1
    && mm(value.width, 200, 6800) && mm(value.height, 150, 4200) && mm(value.bottom, 0, 3400)
    && (value.hinge === undefined || value.hinge === "start" || value.hinge === "end")
    && (value.side === undefined || value.side === "in" || value.side === "out");
}
function validRoom(value: unknown): value is Room {
  return record(value) && validId(value.id) && validLabel(value.label) && validRect(value.rect)
    && ["left", "right", "shared"].includes(String(value.unit))
    && (value.kind === undefined || validId(value.kind))
    && (value.bedroom === undefined || typeof value.bedroom === "boolean")
    && (value.terrace === undefined || typeof value.terrace === "boolean")
    && validOptional(value.outline, validOutline) && validOptional(value.railing, isRailingStyle);
}
function validFurniture(value: unknown): value is PlacedFurniture {
  return record(value) && validId(value.id) && FURNITURE_KINDS.some(kind => kind === value.kind)
    && mm(value.x, -11000, 11000) && mm(value.z, 0, 11800) && mm(value.w, 80, 10000) && mm(value.d, 60, 10000)
    && (value.rotation === undefined || (typeof value.rotation === "number" && Math.abs(value.rotation) <= 2 * Math.PI))
    && (value.label === undefined || validLabel(value.label))
    && (value.mountHeight === undefined || mm(value.mountHeight, 0, 4000))
    && (value.showerDoorSide === undefined || ["front", "left", "right"].includes(String(value.showerDoorSide)))
    && (value.showerShape === undefined || ["inline", "corner", "quadrant", "open"].includes(String(value.showerShape)))
    && (value.showerOpening === undefined || mm(value.showerOpening, 100, 2000));
}
function validStairs(value: unknown): boolean {
  return record(value) && Object.entries(value).every(([unit, options]) =>
    (unit === "left" || unit === "right") && record(options)
      && (options.model === "double" || options.model === "triple") && validOptional(options.railing, isRailingStyle));
}
function validNote(value: unknown): value is { id: string; text: string } {
  return record(value) && validId(value.id)
    && typeof value.text === "string" && value.text.trim().length > 0 && value.text.length <= 1000;
}
function validWallOpenings(value: unknown): value is NonNullable<FloorEdits["openings"]>[number] {
  return record(value) && validId(value.wallId) && uniqueList(value.items, validOpening, item => item.id, 80);
}

export function parseLayout(value: unknown): LayoutDraft {
  if (!record(value) || value.project !== "duplex-villa") throw new Error("请选择五开间别墅专用的户型文件。");
  if (value.schema === 1) throw new Error("此文件是前后两栋的旧占位稿，不能用于当前三层联建住宅。");
  if (value.schema !== 2 || !Array.isArray(value.floors) || value.floors.length !== 3) throw new Error("户型文件必须包含一、二、三层。");
  if (value.blank !== undefined && typeof value.blank !== "boolean") throw new Error("户型底图标识无效。");
  const floors: FloorEdits[] = value.floors.map(floor => {
    if (!record(floor) || !Array.isArray(floor.partitions) || floor.partitions.length > 250
      || !floor.partitions.every((part: unknown) => partitionSegment(part)
        && (part.id === undefined || validId(part.id))
        && (part.role === undefined || roles.includes(part.role))
        && (part.thickness === undefined || mm(part.thickness, 60, 600)))
      || !Array.isArray(floor.removedWalls) || !floor.removedWalls.every(validId)) {
      throw new Error("户型文件含无效的隔墙数据。");
    }
    if ((floor.openings !== undefined && !uniqueList(floor.openings, validWallOpenings, wall => wall.wallId, 300))
      || (floor.rooms !== undefined && !uniqueList(floor.rooms, validRoom, room => room.id, 160))
      || (floor.furniture !== undefined && !uniqueList(floor.furniture, validFurniture, item => item.id, 180))
      || (floor.stairs !== undefined && !validStairs(floor.stairs))
      || (floor.notes !== undefined && !uniqueList(floor.notes, validNote, note => note.id, 80))) {
      throw new Error("户型文件含无效的门窗、房间、家具或楼梯数据。");
    }
    return structuredClone(floor) as unknown as FloorEdits;
  });
  return { project: "duplex-villa", schema: 2, ...(value.blank ? { blank: true } : {}), floors: floors as Triple<FloorEdits> };
}

const oldEdges = [-11000, -6800, -2600, 2600, 6800, 11000];
export function bayEdges(d: VillaDimensions) {
  const edges = [-widthOf(d) / 2];
  for (const bay of d.bays) edges.push(edges.at(-1)! + bay);
  return edges;
}
function interpolate(value: number, from: number[], to: number[]) {
  const found = from.findIndex((edge, i) => i > 0 && value <= edge);
  const i = found < 0 ? from.length - 1 : found;
  return to[i - 1] + (to[i] - to[i - 1]) * (value - from[i - 1]) / (from[i] - from[i - 1]);
}
export function basePoint(point: Point, d: VillaDimensions): Point {
  return { x: Math.round(interpolate(point.x, bayEdges(d), oldEdges)), z: Math.round(point.z * 11800 / d.depth) };
}
export function positionFor(d: VillaDimensions) {
  const edges = bayEdges(d);
  return (point: Point): Point => ({
    x: Math.round(interpolate(point.x, oldEdges, edges)),
    z: Math.round(point.z * d.depth / defaultDimensions.depth),
  });
}
export const lengthOf = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.z - b.z);
export function openingPoint(wall: Wall, offset: number): Point {
  const ratio = offset / lengthOf(wall.a, wall.b);
  return { x: wall.a.x + (wall.b.x - wall.a.x) * ratio, z: wall.a.z + (wall.b.z - wall.a.z) * ratio };
}

type RawOpening = OpeningShape & { along: number };
const door = (along: number, label: string, kind: OpeningKind = "room-door", width = 900, height = 2150): RawOpening =>
  ({ along, kind, label, width, height, bottom: 0 });
const window = (along: number, width = 2050, bottom = 850): RawOpening =>
  ({ along, kind: "window", label: "窗", width, bottom, height: 1550 });

/** 各开间中线 X（北／南外墙对位开窗用）。 */
export function bayCenterXs(d: VillaDimensions) {
  const edges = bayEdges(d);
  return edges.slice(0, -1).map((x0, i) => (x0 + edges[i + 1]) / 2);
}

/**
 * 在南北向外墙（水平墙）按开间中线布置窗户；仅落在该墙段内的开间开洞。
 * 侧墙／凸段左右墙不处理。
 */
export function applyBayWindowsOnNSWall(wall: Wall, bayMids: readonly number[], opts?: {
  width?: number; bottom?: number; height?: number;
}) {
  if (Math.abs(wall.a.z - wall.b.z) > 0.5) return;
  const width = opts?.width ?? 1800;
  const bottom = opts?.bottom ?? 850;
  const height = opts?.height ?? 1550;
  const half = width / 2;
  const xLo = Math.min(wall.a.x, wall.b.x);
  const xHi = Math.max(wall.a.x, wall.b.x);
  const z = wall.a.z;
  const openings: Opening[] = [];
  for (const [i, mid] of bayMids.entries()) {
    if (mid - half < xLo + 100 || mid + half > xHi - 100) continue;
    openings.push({
      id: `${wall.id}/w${i}`,
      kind: "window",
      label: `窗·开间${i + 1}`,
      width,
      bottom,
      height,
      at: Math.round(lengthOf(wall.a, { x: mid, z })),
    });
  }
  wall.openings = openings.sort((a, b) => a.at - b.at);
}

/** 空白底图北立面：一边一户入户门；中开间大门／二层高大窗；两翼二层阳台门。 */
function applyBlankNorthFacade(walls: Wall[], bayMids: readonly number[], index: number) {
  const atOn = (wall: Wall, x: number) => Math.round(lengthOf(wall.a, { x, z: wall.a.z }));
  const put = (id: string, openings: Opening[]) => {
    const wall = walls.find(w => w.id === id);
    if (wall) wall.openings = openings.sort((a, b) => a.at - b.at);
  };
  const left = walls.find(w => w.id === "front-left");
  const right = walls.find(w => w.id === "front-right");
  const portico = walls.find(w => w.id === "portico-front");
  const front = walls.find(w => w.id === "front");
  if (index === 0) {
    // 一层：尽端窗＋左右户入户门；中开间加大堂屋正门。
    if (left) {
      put("front-left", [
        { id: "front-left/w0", kind: "window", label: "窗·开间1", width: 1800, bottom: 900, height: 1600, at: atOn(left, bayMids[0]) },
        { id: "front-left/d0", kind: "entry", label: "左户正门", width: 1800, bottom: 0, height: 2600, at: atOn(left, bayMids[1]) },
      ]);
    }
    if (right) {
      put("front-right", [
        { id: "front-right/d0", kind: "entry", label: "右户正门", width: 1800, bottom: 0, height: 2600, at: atOn(right, bayMids[3]) },
        { id: "front-right/w0", kind: "window", label: "窗·开间5", width: 1800, bottom: 900, height: 1600, at: atOn(right, bayMids[4]) },
      ]);
    }
    if (portico) {
      put("portico-front", [
        { id: "portico-front/0", kind: "entry", label: "堂屋正门", width: 2800, bottom: 0, height: 2800, at: atOn(portico, 0) },
      ]);
    }
    if (front) {
      applyBayWindowsOnNSWall(front, bayMids, { width: 1800, bottom: 900, height: 1600 });
    }
    return;
  }
  // 二／三层：中开间高大窗；次开间阳台门；尽端窗。
  const tallH = index === 1 ? 2400 : 2000;
  const tallBottom = index === 1 ? 100 : 400;
  if (portico) {
    put("portico-front", [
      { id: "portico-front/w0", kind: "window", label: "窗·开间3", width: 2600, bottom: tallBottom, height: tallH, at: atOn(portico, 0) },
    ]);
  }
  if (left) {
    put("front-left", [
      { id: "front-left/w0", kind: "window", label: "窗·开间1", width: 1800, bottom: 850, height: 1550, at: atOn(left, bayMids[0]) },
      { id: "front-left/t0", kind: "terrace-door", label: "阳台门·开间2", width: 2000, bottom: 0, height: 2250, at: atOn(left, bayMids[1]) },
    ]);
  }
  if (right) {
    put("front-right", [
      { id: "front-right/t0", kind: "terrace-door", label: "阳台门·开间4", width: 2000, bottom: 0, height: 2250, at: atOn(right, bayMids[3]) },
      { id: "front-right/w0", kind: "window", label: "窗·开间5", width: 1800, bottom: 850, height: 1550, at: atOn(right, bayMids[4]) },
    ]);
  }
  if (front) {
    applyBayWindowsOnNSWall(front, bayMids, { width: 1800, bottom: tallBottom, height: tallH });
  }
}

export function resolveVilla(input: VillaDimensions, draft: LayoutDraft): Villa {
  const dimensions = parseDimensions(input);
  const clean = parseLayout(draft);
  const position = positionFor(dimensions);
  const width = widthOf(dimensions);
  const mapRect = (x0: number, x1: number, z0: number, z1: number): Rect => {
    const a = position({ x: x0, z: z0 });
    const b = position({ x: x1, z: z1 });
    return { x0: Math.min(a.x, b.x), x1: Math.max(a.x, b.x), z0: a.z, z1: b.z };
  };
  const stairFootprints = units.map(unit => {
    const sign = unit === "left" ? -1 : 1;
    // 参考平面：楼梯贴北外墙＋中轴；北侧直接借用外墙内皮，不再另做梯背墙。
    const rect = mapRect(sign * 0, sign * 2600, 7800, 11680);
    if (rect.x1 - rect.x0 < 2130) throw new Error(`${unitNames[unit]}楼梯间宽度不足。`);
    return { unit, rect };
  });
  let base = dimensions.entryRise;
  const floors = dimensions.heights.map((height, index): Floor => {
    // 空白底图：外墙实墙；南北五开间默认各一扇窗；无房间／楼梯／中轴隔墙。
    // 中开间外凸（凸字）一～三层贯通：外凸进深另计，不含在 dimensions.depth 内。
    if (clean.blank) {
      const half = width / 2;
      const depth = dimensions.depth;
      const porch = centerBayPortico(dimensions);
      const bayMids = bayCenterXs(dimensions);
      const shell = (id: string, ax: number, az: number, bx: number, bz: number): Wall => ({
        id, a: { x: ax, z: az }, b: { x: bx, z: bz },
        openings: [], exterior: true, editable: false, fixed: true,
      });
      const walls: Wall[] = porch.projection > 0
        ? [
          shell("front-left", -half, 0, porch.x0, 0),
          shell("front-right", porch.x1, 0, half, 0),
          shell("portico-front", porch.x0, porch.zFront, porch.x1, porch.zFront),
          shell("portico-left", porch.x0, porch.zFront, porch.x0, 0),
          shell("portico-right", porch.x1, porch.zFront, porch.x1, 0),
          shell("rear", half, depth, -half, depth),
          shell("left-side", -half, 0, -half, depth),
          shell("right-side", half, 0, half, depth),
        ]
        : [
          shell("front", -half, 0, half, 0),
          shell("rear", half, depth, -half, depth),
          shell("left-side", -half, 0, -half, depth),
          shell("right-side", half, 0, half, depth),
        ];
      // 南墙：五开间各一窗。北立面按层：一层左右户入户门＋中门；二层中高大窗、两翼阳台门。
      for (const wall of walls) {
        if (wall.id === "rear") {
          applyBayWindowsOnNSWall(wall, bayMids, {
            width: 1800, bottom: index === 0 ? 900 : 850, height: index === 0 ? 1600 : 1550,
          });
        }
      }
      applyBlankNorthFacade(walls, bayMids, index);
      const edits = clean.floors[index];
      if (edits.removedWalls.length) throw new Error("空白底图外墙不可删除。");
      const retainedWalls = [...walls];
      const openingOverrides = new Map(edits.openings?.map(entry => [entry.wallId, entry.items]));
      for (const wall of retainedWalls) {
        const override = openingOverrides.get(wall.id);
        if (override) {
          const span = lengthOf(wall.a, wall.b);
          wall.openings = override.map(({ fraction, ...item }) => ({ ...item, at: Math.round(fraction * span) }))
            .sort((a, b) => a.at - b.at);
          openingOverrides.delete(wall.id);
        }
      }
      for (const [i, partition] of edits.partitions.entries()) {
        const a = position(partition.a);
        const b = position(partition.b);
        const id = partition.id ?? `added-${i}`;
        if (retainedWalls.some(wall => wall.id === id)) throw new Error("隔墙编号重复。");
        retainedWalls.push({ ...partition, id, a, b, exterior: false, openings: [], editable: true });
      }
      if (openingOverrides.size) throw new Error("户型稿有找不到宿主墙的门窗。");
      const rooms = (edits.rooms ?? []).map(room => ({
        ...room,
        rect: mapRect(room.rect.x0, room.rect.x1, room.rect.z0, room.rect.z1),
        ...(room.outline ? { outline: room.outline.map(position) } : {}),
      }));
      const furniture = (edits.furniture ?? []).map(item => ({ ...item, ...position(item) }));
      const result: Floor = {
        base,
        height,
        walls: retainedWalls,
        rooms,
        furniture,
        stairs: [],
        stairVoids: [],
      };
      base += height;
      return result;
    }
    const walls: Wall[] = [];
    const rooms: Room[] = [];
    const makeWall = (id: string, ax: number, az: number, bx: number, bz: number, openings: RawOpening[],
      exterior = false, unit?: Unit, editable = false) => {
      const a = position({ x: ax, z: az });
      const b = position({ x: bx, z: bz });
      const vertical = ax === bx;
      const resolved = openings.map(({ along, ...o }) => {
        const center = position({ x: vertical ? ax : along, z: vertical ? along : az });
        return { ...o, at: lengthOf(a, center) };
      }).sort((a, b) => a.at - b.at);
      const fixed = exterior || id === "party" || id === "stair-party" || id === "hall-rear"
        || /-(hall|stair-outer)$/.test(id);
      walls.push({ id, a, b,
        openings: resolved.map((opening, i) => ({ ...opening, id: `${id}/${i}` })), exterior, unit,
        editable: editable || !fixed, fixed });

    };
    const sideOuter = index === 2 ? terraceDepth : 0;
    const porch = centerBayPortico(dimensions);
    // makeWall 的 along 走 position()，须用默认参考系开间中线，勿用目标 bayMids。
    const refMids = bayCenterXs(defaultDimensions);
    // 北墙：中开间凸字一～三层贯通；两翼前墙仍在 z=0。最外两门厅柱独立不贴墙。
    const wing = index === 2 ? 6800 : 11000;
    if (porch.projection > 0) {
      const wingOpenings = (sign: 1 | -1): RawOpening[] => {
        if (index === 0) {
          // 一边一户：尽端窗＋该户入户门（非落地窗）。
          return sign < 0
            ? [window(refMids[0], 1800), door(refMids[1], "左户正门", "entry", 1800, 2600)]
            : [door(refMids[3], "右户正门", "entry", 1800, 2600), window(refMids[4], 1800)];
        }
        if (index === 1) {
          // 二层：尽端窗＋次开间阳台门。
          return sign < 0
            ? [window(refMids[0], 1800, 850), door(refMids[1], "阳台门·开间2", "terrace-door", 2000, 2250)]
            : [door(refMids[3], "阳台门·开间4", "terrace-door", 2000, 2250), window(refMids[4], 1800, 850)];
        }
        const mids = refMids.filter(x => Math.sign(x || 1) === sign && Math.abs(x) <= wing - 900 && Math.abs(x) > 2600);
        return mids.map(x => window(x, 1800, 670));
      };
      if (wing > 2600) {
        makeWall("front-left", -wing, 0, -2600, 0, wingOpenings(-1), true);
        makeWall("front-right", 2600, 0, wing, 0, wingOpenings(1), true);
      }
      const span = porch.width;
      const centerOpenings: Opening[] = index === 0
        ? [
          { id: "portico-front/0", kind: "entry", label: "堂屋正门", width: 2800, bottom: 0, height: 2800, at: Math.round(span / 2) },
        ]
        : [{
          id: "portico-front/w0", kind: "window", label: "窗·开间3",
          width: index === 1 ? 2600 : 2000,
          bottom: index === 1 ? 100 : 400,
          height: index === 1 ? 2400 : 2000,
          at: Math.round(span / 2),
        }];
      walls.push({
        id: "portico-front",
        a: { x: porch.x0, z: porch.zFront },
        b: { x: porch.x1, z: porch.zFront },
        openings: centerOpenings,
        exterior: true, editable: false, fixed: true,
      });
      walls.push({
        id: "portico-left",
        a: { x: porch.x0, z: porch.zFront },
        b: { x: porch.x0, z: 0 },
        openings: [], exterior: true, editable: false, fixed: true,
      });
      walls.push({
        id: "portico-right",
        a: { x: porch.x1, z: porch.zFront },
        b: { x: porch.x1, z: 0 },
        openings: [], exterior: true, editable: false, fixed: true,
      });
    } else if (index === 0) {
      makeWall("front-center", -2600, 0, 2600, 0, [
        window(-1400, 1100, 1100),
        door(0, "堂屋正门", "entry", 2300, 2700),
        window(1400, 1100, 1100),
      ], true);
      makeWall("front-left", -11000, 0, -2600, 0, [
        window(refMids[0], 1800), window(-6400, 1000), door(-4700, "左户正门", "entry", 1550, 2600),
      ], true);
      makeWall("front-right", 2600, 0, 11000, 0, [
        door(4700, "右户正门", "entry", 1550, 2600), window(6400, 1000), window(refMids[4], 1800),
      ], true);
    } else {
      const mids = refMids.filter(x => Math.abs(x) <= wing - 900);
      makeWall("front", -wing, 0, wing, 0,
        mids.map(x => window(x, Math.abs(x) < 2600 ? 1550 : 1800, 670)), true);
    }
    if (index > 0) makeWall("party", 0, 0, 0, 11800, []);
    // 南墙：五开间各一窗，对位开间中线（参考系 along，经 position 映射）。
    makeWall("rear", 11000, 11800, -11000, 11800, refMids.map(x => window(x, 1600)), true);
    if (index === 0) {
      // 堂屋到楼梯南墙为止；北墙实墙隔楼梯，不开门。
      rooms.push({ id: "shared-hall", label: "共用堂屋", unit: "shared", rect: mapRect(-2500, 2500, 400, 7700) });
      makeWall("hall-rear", -2500, 7800, 2500, 7800, []);
      // 两部楼梯中间只共用一道中墙（一层尚无通高分户墙）；北侧直接用外墙。
      makeWall("stair-party", 0, 7800, 0, 11800, []);
    }

    for (const unit of units) {
      const sign = unit === "left" ? -1 : 1;
      const w = (name: string, ax: number, az: number, bx: number, bz: number, holes: RawOpening[] = [], editable = false, exterior = false) =>
        makeWall(`${unit}-${name}`, sign * ax, az, sign * bx, bz,
          ax === bx ? holes : holes.map(o => ({ ...o, along: sign * o.along })), exterior, unit, editable);
      const room = (label: string, x0: number, x1: number, z0: number, z1: number, bedroom = false, terrace = false) =>
        rooms.push({ id: `${unit}-room-${rooms.length}`, label, unit, bedroom, terrace, rect: mapRect(sign * x0, sign * x1, z0, z1) });

      w("side", 11000, sideOuter, 11000, 11800, [window(index === 2 ? 3440 : 2160, 1200), window(9850, 1400)], false, true);
      if (index === 2) {
        w("return", 6800, 0, 6800, terraceDepth, [], false, true);
        w("terrace", 6800, terraceDepth, 11000, terraceDepth, [door(8890, "露台门", "terrace-door", 1800, 2250)], false, true);
        room("独立露台", 6950, 10900, 120, 2000, false, true);
      }

      // 楼梯外侧只封贴卧室段；北侧／中墙分别借用外墙与 stair-party／party，不另做梯背墙。
      w("stair-outer", 2600, 9000, 2600, 11800);

      if (index === 0) {
        // 一层：堂屋侧门进玄关；客／餐厅／玄关开敞；北排卧室｜卫｜厨房共墙，北墙用外墙。
        w("hall", 2600, 0, 2600, 7800, [door(2200, "堂屋侧门（可关闭）", "hall-door", 1000)]);
        w("bed-front", 2700, 9000, 5400, 9000, [door(3900, "卧室")]);
        w("bed-bath", 5400, 9000, 5400, 11800);
        w("bath-front", 5400, 9000, 7000, 9000, [door(6100, "卫", "room-door", 750)]);
        w("bath-kitchen", 7000, 9000, 7000, 11800);
        w("kitchen-front", 7000, 9000, 11000, 9000, [door(8800, "厨房", "room-door", 980)]);
        room("玄关", 2700, 6500, 400, 3600);
        room("客厅", 6800, 10800, 400, 4200);
        room("餐厅", 6800, 10800, 4300, 7800);
        room("卧室", 2750, 5350, 9100, 11750, true);
        room("卫", 5450, 6950, 9100, 11750);
        room("厨房", 7050, 10950, 9100, 11750);
      } else if (index === 1) {
        rooms.push({
          id: `${unit}-living-void`, label: "客厅挑空", unit, kind: "void",
          rect: mapRect(sign * 7000, sign * 10800, 200, 4800),
        });
        w("void-side", 6800, 0, 6800, 5200);
        w("closet", 1500, 200, 1500, 4800, [door(2400, "衣帽间", "room-door", 750)]);
        w("master-depth", 200, 5000, 6600, 5000, [door(3600, "主卧")]);
        w("bed-front", 2700, 9000, 5400, 9000, [door(3900, "卧室")]);
        w("bed-bath", 5400, 9000, 5400, 11800);
        w("bath-front", 5400, 9000, 7000, 9000, [door(6100, "下沉式卫", "room-door", 750)]);
        w("bath-kitchen", 7000, 9000, 7000, 11800);
        w("study-front", 7000, 9000, 11000, 9000, [door(8800, "书房", "room-door", 900)]);
        room("衣帽间", 200, 1400, 300, 4800);
        room("主卧", 1600, 6500, 300, 4800, true);
        room("起居室", 7000, 10800, 5000, 7800);
        room("卧室", 2750, 5350, 9100, 11750, true);
        room("下沉式卫", 5450, 6950, 9100, 11750);
        room("书房", 7050, 10950, 9100, 11750);
      } else {
        w("study", 6800, 2200, 6800, 5000, [], true);
        w("front-depth", 200, 5000, 6600, 5000, [door(3400, "起居室", "room-door", 1000)]);
        w("bath-front", 5400, 9000, 7000, 9000, [door(6100, "公卫", "room-door", 750)]);
        w("bed-bath", 5400, 9000, 5400, 11800);
        w("bath-kitchen", 7000, 9000, 7000, 11800);
        w("guest-front", 7000, 9000, 11000, 9000, [door(8800, "客房")]);
        room("起居室", 200, 6500, 300, 4800);
        room("公卫", 5450, 6950, 9100, 11750);
        room("客房", 7050, 10950, 9100, 11750, true);
      }
    }

    const edits = clean.floors[index];
    if (edits.removedWalls.some(id => !walls.some(wall => wall.id === id && wall.editable))) {
      throw new Error("户型稿尝试移除固定墙体。");
    }
    const retainedWalls = walls.filter(wall => !edits.removedWalls.includes(wall.id));
    const openingOverrides = new Map(edits.openings?.map(entry => [entry.wallId, entry.items]));
    const applyOpenings = (wall: Wall) => {
      const span = lengthOf(wall.a, wall.b);
      const override = openingOverrides.get(wall.id);
      if (override) {
        if (wall.id === "party" && override.length) throw new Error("二、三层分户墙不设门窗。");
        if (wall.openings.some(o => ["stair-door", "hall-door"].includes(o.kind)
          && !override.some(value => value.id === o.id && value.kind === o.kind))) {
          throw new Error("请保留堂屋侧门。");
        }
        wall.openings = override.map(({ fraction, ...item }) => ({ ...item, at: Math.round(fraction * span) })).sort((a, b) => a.at - b.at);
        openingOverrides.delete(wall.id);
      }
      if (wall.openings.some((o, i, list) => o.at - o.width / 2 < 80 || o.at + o.width / 2 > span - 80
        || o.bottom + o.height > height - 150 || (i > 0 && o.at - o.width / 2 < list[i - 1].at + list[i - 1].width / 2 + 50))) {
        throw new Error(`第 ${index + 1} 层的门窗超出墙段、净高或与其他门窗重叠。`);
      }
    };
    retainedWalls.forEach(applyOpenings);
    const stairClearances = stairFootprints.map(({ rect }) => {
      const pad = partitionThickness / 2;
      return { x0: rect.x0 - pad, x1: rect.x1 + pad, z0: rect.z0 - (index > 0 ? 850 : pad), z1: rect.z1 + pad };
    });
    for (const [i, partition] of edits.partitions.entries()) {
      const a = position(partition.a);
      const b = position(partition.b);
      const mid = { x: (a.x + b.x) / 2, z: (a.z + b.z) / 2 };
      const portalWall = partition.role !== "virtual" && retainedWalls.some(wall => wall.openings.some(opening => {
        const p = openingPoint(wall, opening.at);
        return crossesRect({ a, b }, { x0: p.x - (wall.a.x === wall.b.x ? 140 : opening.width / 2),
          x1: p.x + (wall.a.x === wall.b.x ? 140 : opening.width / 2),
          z0: p.z - (wall.a.z === wall.b.z ? 140 : opening.width / 2),
          z1: p.z + (wall.a.z === wall.b.z ? 140 : opening.width / 2) });
      }));
      const xEdge = width / 2;
      const terraceFront = position({ x: 6800, z: terraceDepth });
      if (Math.abs(mid.x) >= xEdge || mid.z <= 0 || mid.z >= dimensions.depth
        || (index === 2 && [a, b].some(p => Math.abs(p.x) > terraceFront.x && p.z < terraceFront.z))
        || (partition.role !== "virtual" && stairClearances.some(rect => crossesRect({ a, b }, rect))) || portalWall
        || retainedWalls.some(wall => (wall.role === "virtual") === (partition.role === "virtual") && overlapsSameLine({ a, b }, wall))) {
        throw new Error(`第 ${index + 1} 层隔墙与外墙、露台、门窗或楼梯冲突。`);
      }
      const id = partition.id ?? `added-${i}`;
      if (retainedWalls.some(wall => wall.id === id)) throw new Error("隔墙编号重复。");
      const wall = { ...partition, id, a, b, exterior: false, openings: [], editable: true };
      applyOpenings(wall);
      retainedWalls.push(wall);
    }
    if (openingOverrides.size) throw new Error("户型稿有找不到宿主墙的门窗。");
    const stairs = index < 2 ? stairFootprints.map(stair => {
      const steps = Math.ceil(height / 180 / 2) * 2;
      const run = stair.rect.z1 - stair.rect.z0 - 1130;
      if (run / (steps / 2 - 1) < 235) throw new Error(`${unitNames[stair.unit]}楼梯进深不足，请调整层高或进深。`);
      const options = edits.stairs?.[stair.unit];
      return { ...stair, rise: height, steps, model: "double" as const, ...options };
    }) : [];
    const managedRooms = edits.rooms?.map(room => ({
      ...room, rect: mapRect(room.rect.x0, room.rect.x1, room.rect.z0, room.rect.z1),
      ...(room.outline ? { outline: room.outline.map(position) } : {}),
    })) ?? (clean.blank ? rooms.filter(room => room.unit === "shared" || room.terrace) : rooms);
    if (managedRooms.some(room => room.kind === "void" && (index !== 1
      || stairClearances.some(rect => rectsOverlap(room.rect, rect))
      || retainedWalls.some(wall => wall.role !== "virtual" && crossesRect(wall, room.rect))))) {
      throw new Error("挑空只能放在二层，范围内须避开实体墙和楼梯洞口。");
    }
    const furniture = (edits.furniture ?? []).map(item => ({ ...item, ...position(item) }));
    if (retainedWalls.flatMap(wall => wall.openings.map(o => o.id)).length !==
        new Set(retainedWalls.flatMap(wall => wall.openings.map(o => o.id))).size) {
      throw new Error("门窗编号重复。");
    }
    if (furniture.some(item => item.x <= -width / 2 || item.x >= width / 2 || item.z <= 0 || item.z >= dimensions.depth)) {
      throw new Error("家具中心必须位于本层建筑轮廓内。");
    }
    const result = { base, height, walls: retainedWalls, rooms: managedRooms, furniture, stairs,
      stairVoids: index > 0 ? stairFootprints : [] };
    base += height;
    return result;
  }) as Triple<Floor>;
  return { dimensions, width, floors };
}

export function thicknessOf(wall: Pick<Wall, "exterior" | "role" | "thickness">) {
  return wall.role === "virtual" ? 0 : wall.thickness ?? (wall.exterior ? wallThickness : wall.role === "bearing" ? 240 : partitionThickness);
}
export function rectsOverlap(a: Rect, b: Rect) {
  return a.x0 < b.x1 && b.x0 < a.x1 && a.z0 < b.z1 && b.z0 < a.z1;
}
export const isRoundTable = (item: Furniture) => item.kind === "roundTable" || item.kind === "fp-roundtable";

function crossesRect({ a, b }: Partition, r: Rect) {
  return Math.max(a.x, b.x) > r.x0 && Math.min(a.x, b.x) < r.x1
    && Math.max(a.z, b.z) > r.z0 && Math.min(a.z, b.z) < r.z1;
}
function overlapsSameLine(p: Partition, wall: Partition) {
  if (p.a.x === p.b.x && p.a.x === wall.a.x && wall.a.x === wall.b.x) {
    return Math.min(Math.max(p.a.z, p.b.z), Math.max(wall.a.z, wall.b.z)) >
      Math.max(Math.min(p.a.z, p.b.z), Math.min(wall.a.z, wall.b.z));
  }
  return p.a.z === p.b.z && p.a.z === wall.a.z && wall.a.z === wall.b.z
    && Math.min(Math.max(p.a.x, p.b.x), Math.max(wall.a.x, wall.b.x)) >
      Math.max(Math.min(p.a.x, p.b.x), Math.min(wall.a.x, wall.b.x));
}
