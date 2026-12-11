import type { EditorFloorSnapshot } from "../../../../packages/plan-editor/src/document.ts";
import { applyEditorFloorSnapshot } from "./villa-adapter.ts";
import { showerShapes, isShower } from "./shower-model";
import { SHRINE_HEIGHT, SHRINE_MOUNT_HEIGHT } from "./ritual-tea-model";
import { alignedEntryOpenings } from "./entry-assembly";
import type { Furniture, Room, Wall, Point, WallRole } from "./data";
import { site, construction, wallRoleOf, isPhysicalWall } from "./data";
import { anchorResizedBox } from "./resize-anchor";
import { followLivingVoid, initializeLivingVoid, livingVoidConflict, livingVoidSource, sameVoidBox, setLivingVoid, voidBox } from "./living-void";
import {
  type LayoutDraft,
  clonePublishedLayout,
  loadLayoutDraft,
  saveLayoutDraft,
  clearLayoutDraft,
  draftToJson,
  parseLayoutDraft,
  ensureExteriorManaged,
  snapMeter,
  wallLength,
  wallAxis,
  forceOrthoWall,
  setWallLength,
  newRoomId,
  collectLayoutAnchors,
  collectWallSnapSegs,
  snapPointToWallEdge,
  snapToAnchors,
  refineWallEnd,
  WALL_EDGE_SNAP_GAP,
  draftHasStair,
  removeStairFromDraft,
  placeStairAt,
  ensureStairRooms,
} from "./layout-draft";
import { downloadFile, escapeHtml } from "./project-meta";
import { renderDrawGuide, type DrawGuide } from "./plan";
import { stairShape, stairWellBounds, stairStoryHeight, fitStairToRoom, stairModelDefaults } from "./stair-geometry";
import {
  createFurniture,
  furnitureDisplayName,
  furnitureLabels,
  furnitureOrientationHint,
  furnitureHasFacing,
  FURNITURE_LOCAL_FRAME,
  furnitureCornerLocal,
  isRoundFurniture,
  minimumFurnitureSize,
  resizeFurnitureFromCorner,
  worldToFurnitureLocal,
  snapRotation,
  normalizeRotation,
  rotationToDeg,
  degToRotation,
  type FurnitureKind,
} from "./furniture-catalog";
import {
  createOpening,
  normalizeOpening,
  openingLabels,
  OPENING_KINDS,
  type OpeningKind,
  type WallOpening,
} from "./openings";
import { facades, openingFacade } from "./facades";
import { clampExteriorOpeningsToFascia, exteriorWindowProfile, freezeExteriorWindowDimensions } from "./facade-layout";
import { partitionCeilingGap, partitionProfile } from "./partition-geometry";
import { exteriorWallTargets, normalizeConnectedWallEndpoints, normalizeDraftWallContacts, type WallContactTarget } from "./wall-contact-snap";
import { recessedFloor, recessFrontFacades } from "./building-variants";
import { roomAreas } from "./design-data";
import { formatMm } from "./units";
import { canonicalRailingStyle, isRailingStyle, railingStyleLabels, resolvedRailingStyle, type RailingStyle } from "./railing-options";
import {
  applyRoomToEnclosedRegion,
  enclosedRoomRegions,
  polygonIntersectionAreaMm2,
  roomRegionOverlap,
  findEnclosedRegionAt,
} from "./plan-regions";
import { roundedRoomOutline } from "./room-geometry";
import { constrainWallEdits, type WallLineAlignment } from "./wall-constraints";
import { syncRoomsFromWalls } from "./room-sync";
import { subdivideRoomRegions } from "./room-subdivision";
import { furniturePositionIsClear } from "./furniture-placement";
import {
  validateProtectedRoomOverlaps,
  syncRoomsToMovedWalls,
  alignWallToNearestSide,
  bayBetweenWalls,
  centerFurnitureAgainstNearestWall,
  centerOpeningInBay,
  collectCornerSnapPoints,
  collectRoomSnapAxes,
  findRoomContaining,
  furnitureWorldBounds,
  furnitureUsesWallCenter,
  nearestRoomWall,
  pullFurnitureClearOfWalls,
  resizeRoomFromCorner,
  roomMargins,
  roomWallLabels,
  porticoBayAlign,
  centerPorticoInBay,
  snapFurnitureDuringDrag,
  snapRoomToNearestWalls,
  snapWallDuringDrag,
  wallLinePosition,
  parallelWallDistances,
  nearestAnchor,
  MAGNET_SNAP_GAP,
  translateFurnitureInsideRoom,
  anchorRoomSizeAgainstEnvelope,
  clampRoomToEnvelope,
  syncInteriorWallsToRoom,
  type OpeningBay,
  type PorticoBayAlign,
  type RoomMargins,
  type WallAlignSide,
} from "./layout-align";

export type EditorTool = "select" | "wall" | "room" | "door" | "furniture";
export type SelectionItem =
  | { kind: "room"; id: string; floor: number; annex?: boolean }
  | { kind: "wall"; index: number; floor: number; annex?: boolean }
  | { kind: "door"; index: number; floor: number; annex?: boolean; exterior?: boolean }
  | { kind: "furniture"; index: number; floor: number; annex?: boolean }
  | { kind: "stair" }
  | { kind: "portico" };
export type Selection = SelectionItem | null;

/** 两种画布共用对象身份；外门窗索引属于全局洞口列表，不依赖辅楼标记。 */
export function selectionKey(selection: Selection): string {
  if (!selection) return "";
  if (selection.kind === "door" && selection.exterior) return `door:exterior:${selection.index}`;
  return "floor" in selection
    ? `${selection.kind}:${selection.floor}:${!!selection.annex}:${"id" in selection ? selection.id : selection.index}:${"exterior" in selection && !!selection.exterior}`
    : selection.kind;
}

type GroupMoveItem =
  | { kind: "furniture"; index: number; annex: boolean; orig: Furniture }
  | { kind: "room"; id: string; annex: boolean; orig: Room };

type DragState =
  | { type: "living-void"; corner?: string; startX: number; startZ: number; orig: LayoutDraft["livingVoid"]; blocked?: string }
  | {
      type: "group-move";
      startX: number;
      startZ: number;
      items: GroupMoveItem[];
      /** 拖始隔墙／房间／家具快照（独占墙与房内家具跟移用）。 */
      partitionsOrig: Wall[];
      annexPartitionsOrig: Wall[];
      roomsOrig: Room[];
      annexRoomsOrig: Room[];
      furnitureOrig: Furniture[];
      annexFurnitureOrig: Furniture[];
    }
  | {
      type: "room-handle";
      id: string;
      annex: boolean;
      corner: string;
      orig: Room;
      partitionsOrig: Wall[];
      roomsOrig: Room[];
    }
  | { type: "furniture-handle"; index: number; annex: boolean; corner: string; orig: Furniture; grabDlx: number; grabDlz: number }
  | { type: "furniture-rotate"; index: number; annex: boolean; startAngle: number; origRotation: number; orig: Furniture }
  | { type: "wall"; index: number; annex: boolean; end: "a" | "b" | "move"; startX: number; startZ: number; orig: Wall; wallsOrig: Wall[]; roomsOrig: Room[] }
  | { type: "door"; index: number; annex: boolean; exterior: boolean; startOffset: number; startX: number; startZ: number; origOpening: WallOpening; wallA: Point; wallB: Point }
  | { type: "door-handle"; index: number; annex: boolean; exterior: boolean; end: "start" | "end"; origOpening: WallOpening; wallA: Point; wallB: Point }
  | { type: "portico"; startX: number; origX: number; origW: number; mode: "move" | "resize-e" | "resize-w" }
  | { type: "stair"; startX: number; startZ: number; origRoom: LayoutDraft["stairLayout"]["room"]; origX: number; origZ: number; origHole: LayoutDraft["stairLayout"]["hole"] }
  | { type: "stair-handle"; corner: string; startX: number; startZ: number; origRoom: LayoutDraft["stairLayout"]["room"]; origX: number; origZ: number; origHole: LayoutDraft["stairLayout"]["hole"]; origFlight: number; origTread: number }
  | { type: "draw-wall"; ax: number; az: number }
  | null;

function restoreRecord<T extends object>(target: T, source: T) {
  for (const key of Object.keys(target)) delete (target as Record<string, unknown>)[key];
  Object.assign(target, structuredClone(source));
}

function alongWall(a: Point, b: Point, x: number, z: number) {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  const ux = (b[0] - a[0]) / len;
  const uz = (b[1] - a[1]) / len;
  return (x - a[0]) * ux + (z - a[1]) * uz;
}

export type LayoutEditorHost = {
  getFloor: () => number;
  redraw: () => void;
  toast: (message: string) => void;
  onDraftSaved?: (updatedAt: string, manual: boolean) => void;
};

const MAX_HISTORY = 40;
/** 每次粘贴相对剪贴板原位的步进（mm）。 */
const PASTE_STEP = 500;

type LayoutClipboard = {
  furniture: Furniture[];
  annexFurniture: Furniture[];
  rooms: Room[];
  annexRooms: Room[];
  walls: Wall[];
  annexWalls: Wall[];
};

/** 平面图辅楼家具／隔墙共用的下标偏移（≥1000 表示辅楼）。 */
const ANNEX_INDEX_BASE = 1000;

export class LayoutEditor {
  draft: LayoutDraft;
  tool: EditorTool = "select";
  /**
   * 拖墙／家具时自动吸附附近墙线、墙尖与居中线。
   * 按住 Shift 拖可暂时关闭；也可用顶栏「吸附对齐」关掉。
   */
  magnetSnap = true;
  /** 多选列表；末项为属性面板主选。 */
  selections: SelectionItem[] = [];
  private history: string[] = [];
  private future: string[] = [];
  /** 最近一次入栈内容指纹（忽略 updatedAt），避免点选空松手污染撤销栈。 */
  private lastHistoryKey = "";
  /** 拖拽开始时的内容指纹；松手时若未变则不提交历史。 */
  private dragStartKey = "";
  private drag: DragState = null;
  /** 拖拽吸附引导线（重绘／getDrawGuide 用）。 */
  private dragGuides: { ax: number; az: number; xs: number[]; zs: number[] } | null = null;
  private host: LayoutEditorHost;
  private clipboard: LayoutClipboard | null = null;
  private pasteCount = 0;

  get selection(): Selection {
    return this.selections.at(-1) ?? null;
  }

  set selection(value: Selection) {
    this.selections = value ? [value] : [];
  }

  private isSelectedItem(s: SelectionItem): boolean {
    const key = selectionKey(s);
    return this.selections.some((item) => selectionKey(item) === key);
  }

  private isAdditiveClick(event: PointerEvent | KeyboardEvent): boolean {
    return event.shiftKey || event.metaKey || event.ctrlKey;
  }

  /** 仅房间／家具参与整体平移。 */
  private collectGroupMoveItems(floor: number): GroupMoveItem[] {
    const items: GroupMoveItem[] = [];
    for (const s of this.selections) {
      if (s.kind === "furniture" && s.floor === floor) {
        const item = this.furnitureList(floor, !!s.annex)[s.index];
        if (item) items.push({ kind: "furniture", index: s.index, annex: !!s.annex, orig: structuredClone(item) });
      } else if (s.kind === "room" && s.floor === floor) {
        const found = this.findRoomRef(s.id, floor, !!s.annex);
        if (found) items.push({ kind: "room", id: s.id, annex: found.annex, orig: structuredClone(found.room) });
      }
    }
    return items;
  }

  private toggleSelectable(s: SelectionItem) {
    const key = selectionKey(s);
    const i = this.selections.findIndex((item) => selectionKey(item) === key);
    if (i >= 0) this.selections.splice(i, 1);
    else this.selections.push(s);
  }

  /**
   * 方向键微调步进由 main 传入（2D 与双排共用 NUDGE_* 常量）。
   * dx/dz 为世界坐标（X 东、Z 南）；调用方须按当前平面朝向换算屏幕方向键。
   */
  nudgeSelection(dx: number, dz: number) {
    if (!this.selections.length) return;
    const floor = this.selectionFloor();
    const before = structuredClone(this.draft);
    const groups = [false, true].map(annex => ({ annex,
      originals: structuredClone(annex ? this.draft.annexPartitions : this.floorData(floor).partitions),
      rooms: structuredClone(this.roomList(floor, annex)),
      furniture: structuredClone(this.furnitureList(floor, annex)), indices: [] as number[] }));
    let moved = 0;
    const selectedFurniture = new Set(this.selections.filter(s=>s.kind === "furniture").map(s=>`${!!s.annex}:${s.index}`));
    for (const s of this.selections) {
      if ("floor" in s && s.floor !== floor) continue;
      if (s.kind === "wall") {
        const group = groups[s.annex ? 1 : 0]!;
        const wall = (s.annex ? this.draft.annexPartitions : this.floorData(floor).partitions)[s.index];
        if (!wall) continue;
        wall.a = [snapMeter(wall.a[0]+dx), snapMeter(wall.a[1]+dz)];
        wall.b = [snapMeter(wall.b[0]+dx), snapMeter(wall.b[1]+dz)];
        group.indices.push(s.index);
      } else if (s.kind === "furniture") {
        const item = this.furnitureList(floor, !!s.annex)[s.index];
        if (!item) continue;
        item.x = snapMeter(item.x+dx); item.z = snapMeter(item.z+dz);
      } else if (s.kind === "room") {
        const found = this.findRoomRef(s.id, floor, !!s.annex);
        if (found?.room.kind === "void" && floor === 1 && !found.annex) {
          const next = { ...this.draft.livingVoid, x: snapMeter(this.draft.livingVoid.x + dx), z: snapMeter(this.draft.livingVoid.z + dz), mode: "custom" as const };
          const conflict = livingVoidConflict(this.draft, next);
          if (conflict) { this.draft = before; this.host.toast(conflict); this.host.redraw(); return; }
          setLivingVoid(this.draft, next);
          moved++;
          continue;
        }
        if (!found || found.room.kind === "stair" || found.room.kind === "void") continue;
        const group = groups[found.annex ? 1 : 0]!;
        const orig = group.rooms.find(r=>r.id === s.id)!;
        const bounded = this.roomTranslation(orig, orig.x+dx, orig.z+dz, floor, found.annex);
        this.translateRoom(found.room, orig, bounded.x-orig.x, bounded.z-orig.z);
        const skip = new Set(this.furnitureList(floor, found.annex).map((_,i)=>i).filter(i=>selectedFurniture.has(`${found.annex}:${i}`)));
        translateFurnitureInsideRoom(orig, found.room.x-orig.x, found.room.z-orig.z, this.furnitureList(floor, found.annex), group.furniture, group.rooms, skip);
      } else if (s.kind === "stair") {
        const stair = this.draft.stairLayout;
        stair.room.x = snapMeter(stair.room.x+dx); stair.room.z = snapMeter(stair.room.z+dz);
        this.syncStairRooms();
      } else if (s.kind === "portico") {
        this.draft.portico.x = snapMeter(this.draft.portico.x+dx);
      } else continue;
      moved++;
    }
    for (const group of groups) if (group.indices.length) {
      if (!this.finishWallEdit(floor, group.annex, group.originals, group.indices, group.rooms)) {
        this.draft = before;
        this.host.redraw();
        return;
      }
      this.afterWallsChanged(floor, group.annex, (group.annex ? this.draft.annexPartitions : this.floorData(floor).partitions)[group.indices[0]!]);
    }
    for (const group of groups) {
      const protection = validateProtectedRoomOverlaps(group.rooms, this.roomList(floor, group.annex));
      if (!protection.ok) {
        this.draft = before;
        this.host.toast(protection.reason ?? "房间不能新增覆盖楼梯或挑空");
        this.host.redraw();
        return;
      }
    }
    for (const s of this.selections) if (s.kind === "furniture") this.clearFurnitureFromWalls(floor, !!s.annex, s.index);
    if (!moved) { this.host.toast("门窗请拖动调整；挑空与楼梯房间请调整对应模型"); return; }
    this.commit();
  }

  /** 画墙：起点 + 当前预览终点（含对齐引导）。 */
  private wallDraft: {
    ax: number;
    az: number;
    bx: number;
    bz: number;
    guideXs: number[];
    guideZs: number[];
    freeAngle: boolean;
    displayAx?: number;
    displayAz?: number;
  } | null = null;
  private wallPreviewAttached = false;
  /** 两张图仍共用同一草稿；重绘和 window 拖动按起始图纸恢复坐标系。 */
  private activePlanBuilding = "main";
  private onWallPreviewMove = (event: PointerEvent) => {
    if (!this.wallDraft || this.tool !== "wall") {
      this.detachWallPreview();
      return;
    }
    const liveSvg = this.currentSvg();
    if (!liveSvg) return;
    const raw = this.clientToMeter(liveSvg, event.clientX, event.clientY);
    const magnet = this.magnetActive(event);
    const segs = magnet ? this.floorWallSegs() : [];
    const anchors = magnet ? this.floorAnchors() : [];
    const end = refineWallEnd(
      this.wallDraft.ax,
      this.wallDraft.az,
      raw.x,
      raw.z,
      anchors,
      false,
      magnet ? WALL_EDGE_SNAP_GAP : 0,
      segs,
    );
    const preview: Wall = { a: [this.wallDraft.ax, this.wallDraft.az], b: [end.x, end.z], role: this.wallRole };
    if (magnet) normalizeConnectedWallEndpoints([preview], this.newWallContactTargets(this.host.getFloor(), this.activePlanBuilding === "annex"));
    this.wallDraft = {
      ...this.wallDraft,
      bx: preview.b[0],
      bz: preview.b[1],
      displayAx: preview.a[0],
      displayAz: preview.a[1],
      guideXs: end.guideXs,
      guideZs: end.guideZs,
      freeAngle: false,
    };
    this.paintDrawGuide(liveSvg);
  };
  furnitureKind: FurnitureKind = "fp-bed-double-1800";
  openingKind: OpeningKind = "door";
  roomKind: Room["kind"] = "bed";
  stairModel: "double" | "triple" = "double";
  wallRole: WallRole = "partition";

  constructor(host: LayoutEditorHost, draft?: LayoutDraft | null) {
    this.host = host;
    const stored = draft == null ? loadLayoutDraft() : null;
    this.draft = normalizeDraftWallContacts(ensureExteriorManaged(draft ?? stored ?? clonePublishedLayout()));
    this.draft.exteriorOpenings = alignedEntryOpenings(this.draft);
    freezeExteriorWindowDimensions(this.draft);
    const fasciaFixed = clampExteriorOpeningsToFascia(this.draft);
    initializeLivingVoid(this.draft);
    this.ensureWallIds();
    // 旧草稿首次接管外墙洞口后立刻落盘，避免刷新又变回静态窗。
    try {
      this.draft = saveLayoutDraft(this.draft);
      this.host.onDraftSaved?.(this.draft.updatedAt, false);
    } catch {
      /* 本机不可写时仍可编辑，导出 JSON 可备份 */
    }
    this.pushHistory();
    if (stored) {
      queueMicrotask(() => this.host.toast("已载入方案文件中的布局草稿"));
    }
    if (fasciaFixed > 0) {
      queueMicrotask(() => this.host.toast(`已将${fasciaFixed}处顶层窗外沿压到飘檐下沿线以下`));
    }
  }

  private ensureWallIds() {
    const all = [...this.draft.floors.flatMap(f => f.partitions), ...this.draft.annexPartitions];
    const used = new Set(all.map(w => w.id).filter((id): id is string => !!id));
    const seen = new Set<string>();
    let n = 1;
    for (const wall of all) {
      if (!wall.id || seen.has(wall.id)) {
        while (used.has(`wall-${n}`)) n++;
        wall.id = `wall-${n++}`;
        used.add(wall.id);
      }
      seen.add(wall.id);
    }
  }

  /** 整次操作按原始快照求解；四个方向键、拖动、长度输入与靠墙共用。 */
  private finishWallEdit(floor: number, annex: boolean, originals: Wall[], indices: number[], roomsOrig: Room[], notify = true, alignment?: WallLineAlignment): boolean {
    const walls = annex ? this.draft.annexPartitions : this.floorData(floor).partitions;
    const rooms = this.roomList(floor, annex);
    const restore = () => {
      walls.forEach((wall, i) => restoreRecord(wall, originals[i]!));
      rooms.forEach((room, i) => restoreRecord(room, roomsOrig[i]!));
    };
    const result = constrainWallEdits(walls, originals, indices, alignment);
    if (!result.ok) {
      restore();
      if (notify) this.host.toast(result.reason ?? "墙体约束冲突");
      return false;
    }
    const body = this.planBody(floor, annex);
    const outside = (p: Point) => p[0] < body.x - 1 || p[0] > body.x + body.w + 1 || p[1] < body.z - 1 || p[1] > body.z + body.d + 1;
    if (walls.some((w, i) => (outside(w.a) && !outside(originals[i]!.a)) || (outside(w.b) && !outside(originals[i]!.b)))) {
      restore();
      if (notify) this.host.toast("墙体不能越出本层外墙包络");
      return false;
    }
    const sync = syncRoomsToMovedWalls(originals, walls, roomsOrig, rooms, body);
    if (!sync.ok) {
      restore();
      if (notify) this.host.toast(sync.reason ?? "房间边界无法同步");
      return false;
    }
    return this.syncRoomBoundaries(floor, annex, originals, roomsOrig, notify);
  }

  /** 在候选墙、房提交前统一重算并校验；失败恢复整次几何。 */
  private syncRoomBoundaries(floor: number, annex: boolean, wallsOrig: Wall[], roomsOrig: Room[], notify = true): boolean {
    const walls = annex ? this.draft.annexPartitions : this.floorData(floor).partitions;
    const rooms = this.roomList(floor, annex);
    let protection = validateProtectedRoomOverlaps(roomsOrig, rooms);
    let conflict = protection.reason;
    if (protection.ok) {
      const sync = syncRoomsFromWalls(this.planBody(floor, annex), walls, rooms, { create: false });
      protection = validateProtectedRoomOverlaps(roomsOrig, rooms);
      conflict = sync.conflicts?.[0] ?? protection.reason;
    }
    if (conflict || !protection.ok) {
      walls.forEach((wall, i) => restoreRecord(wall, wallsOrig[i]!));
      rooms.forEach((room, i) => restoreRecord(room, roomsOrig[i]!));
      if (notify) this.host.toast(conflict ?? "房间不能新增覆盖楼梯或挑空");
      return false;
    }
    return true;
  }

  private roomTranslation(original: Room, requestedX: number, requestedZ: number, floor: number, annex: boolean) {
    const body = this.planBody(floor, annex);
    return {
      x: Math.max(body.x, Math.min(body.x + body.w - original.w, snapMeter(requestedX))),
      z: Math.max(body.z, Math.min(body.z + body.d - original.d, snapMeter(requestedZ))),
    };
  }

  private validateGroupRoomMove(floor: number, drag: Extract<NonNullable<DragState>, { type: "group-move" }>, notify = false): boolean {
    for (const annex of [false, true]) {
      const originalRooms = annex ? drag.annexRoomsOrig : drag.roomsOrig;
      const result = validateProtectedRoomOverlaps(originalRooms, this.roomList(floor, annex));
      if (result.ok) continue;
      for (const restoreAnnex of [false, true]) {
        this.roomList(floor, restoreAnnex).forEach((room, i) => restoreRecord(room, (restoreAnnex ? drag.annexRoomsOrig : drag.roomsOrig)[i]!));
        this.furnitureList(floor, restoreAnnex).forEach((item, i) => restoreRecord(item, (restoreAnnex ? drag.annexFurnitureOrig : drag.furnitureOrig)[i]!));
      }
      if (notify) this.host.toast(result.reason ?? "房间不能新增覆盖楼梯或挑空");
      return false;
    }
    return true;
  }

  private translateRoom(room: Room, original: Room, dx: number, dz: number) {
    room.x = snapMeter(original.x + dx);
    room.z = snapMeter(original.z + dz);
    const tx = room.x - original.x, tz = room.z - original.z;
    room.label = original.label ? [snapMeter(original.label[0] + tx), snapMeter(original.label[1] + tz)] : (tx || tz) ? [room.x + room.w / 2, room.z + room.d / 2] : undefined;
    if (original.outline) room.outline = original.outline.map(([x,z]) => [snapMeter(x + tx), snapMeter(z + tz)]);
    if (tx || tz || !original.boundary) delete room.boundary;
    else room.boundary = structuredClone(original.boundary);
  }

  /** 手动保存到内存；随后由「保存」写入 data/户型/（一二三楼一体）。 */
  saveNow(options?: { silent?: boolean }) {
    try {
      this.draft = saveLayoutDraft(this.draft);
      this.host.onDraftSaved?.(this.draft.updatedAt, true);
      if (!options?.silent) {
        this.host.toast("布局已写入内存，可点「保存」存为户型版本");
      }
    } catch (error) {
      this.host.toast(error instanceof Error ? error.message : "草稿保存失败");
    }
  }

  /** 载入完整户型版本（一二三楼一体），重置撤销栈。 */
  loadDraft(draft: LayoutDraft) {
    this.draft = normalizeDraftWallContacts(ensureExteriorManaged(structuredClone(draft)));
    this.draft.exteriorOpenings = alignedEntryOpenings(this.draft);
    freezeExteriorWindowDimensions(this.draft);
    clampExteriorOpeningsToFascia(this.draft);
    initializeLivingVoid(this.draft);
    this.ensureWallIds();
    try {
      this.draft = saveLayoutDraft(this.draft);
      this.host.onDraftSaved?.(this.draft.updatedAt, false);
    } catch {
      /* ignore */
    }
    this.history = [JSON.stringify(this.draft)];
    this.lastHistoryKey = this.contentKey();
    this.future = [];
    this.selection = null;
    this.host.redraw();
  }

  get canUndo() {
    return this.history.length > 1;
  }
  get canRedo() {
    return this.future.length > 0;
  }

  /** 布局内容指纹：忽略 updatedAt，否则每次暂存都会当成新步骤。 */
  private contentKey(draft: LayoutDraft = this.draft): string {
    return JSON.stringify({ ...draft, updatedAt: "" });
  }

  private pushHistory() {
    const key = this.contentKey();
    if (key === this.lastHistoryKey) return;
    this.history.push(JSON.stringify(this.draft));
    this.lastHistoryKey = key;
    if (this.history.length > MAX_HISTORY) {
      this.history.shift();
    }
    this.future = [];
  }

  private commit() {
    const previous = this.history.at(-1);
    const conflict = previous ? followLivingVoid(this.draft, parseLayoutDraft(previous)) : undefined;
    if (conflict && previous) {
      this.draft = parseLayoutDraft(previous);
      this.host.toast(`${conflict}；已保留原状态`);
      this.host.redraw();
      return false;
    }
    const preferred = this.selection?.kind === "door" && this.selection.exterior ? this.selection.index : undefined;
    this.draft.exteriorOpenings = alignedEntryOpenings(this.draft, preferred);
    this.ensureWallIds();
    // 所有编辑入口必须遵守 JSON 回读约束，避免生成无法导入／重做的历史。
    // 这里只在提交时检查；拖动预览不经过完整解析。
    try {
      parseLayoutDraft(draftToJson(this.draft));
    } catch (error) {
      const previous = this.history.at(-1);
      if (previous) {
        this.draft = saveLayoutDraft(ensureExteriorManaged(parseLayoutDraft(previous)));
        this.host.onDraftSaved?.(this.draft.updatedAt, false);
      }
      this.host.toast(`${error instanceof Error ? error.message : "布局数据无效"}；已保留原状态`);
      this.host.redraw();
      return false;
    }
    try {
      this.draft = saveLayoutDraft(this.draft);
      this.host.onDraftSaved?.(this.draft.updatedAt, false);
    } catch (error) {
      this.host.toast(error instanceof Error ? error.message : "草稿保存失败");
      return false;
    }
    this.pushHistory();
    this.host.redraw();
    return true;
  }

  undo() {
    if (this.history.length < 2) {
      this.host.toast("没有可撤销的操作");
      return;
    }
    try {
      const restored = saveLayoutDraft(ensureExteriorManaged(parseLayoutDraft(this.history[this.history.length - 2]!)));
      const current = this.history.pop()!;
      this.future.push(current);
      this.draft = restored;
      this.lastHistoryKey = this.contentKey();
      this.host.onDraftSaved?.(this.draft.updatedAt, false);
      this.selection = null;
      this.host.redraw();
    } catch (error) {
      this.host.toast(error instanceof Error ? error.message : "撤销失败");
    }
  }

  redo() {
    const next = this.future.at(-1);
    if (!next) {
      this.host.toast("没有可重做的操作");
      return;
    }
    try {
      const restored = saveLayoutDraft(ensureExteriorManaged(parseLayoutDraft(next)));
      this.future.pop();
      this.history.push(next);
      this.draft = restored;
      this.lastHistoryKey = this.contentKey();
      this.host.onDraftSaved?.(this.draft.updatedAt, false);
      this.selection = null;
      this.host.redraw();
    } catch (error) {
      this.host.toast(error instanceof Error ? error.message : "重做失败");
    }
  }

  resetToPublished() {
    clearLayoutDraft();
    this.loadDraft(clonePublishedLayout());
    this.host.toast("已恢复为正式数据副本");
  }

  exportJson() {
    const name = `layout-draft-${this.draft.updatedAt.slice(0, 10)}.json`;
    downloadFile(name, draftToJson(this.draft), "application/json");
    this.host.toast(`已导出 ${name}，请放到 apps/villa-3bay/3bay-villa/references/layout-draft.json`);
  }

  importJson(raw: string) {
    this.loadDraft(parseLayoutDraft(raw));
    this.host.toast("已导入布局草稿");
  }

  setTool(tool: EditorTool) {
    this.tool = tool;
    this.cancelWallDraft(false);
    this.host.redraw();
  }

  /** 三维拾取与平面点选共用同一份选中列表和属性。 */
  selectObject(selection: Selection, additive = false) {
    if (additive && selection) this.toggleSelectable(selection);
    else this.selection = selection;
    this.host.redraw();
  }

  /** PlanSession 拖放提交：按 Port 规则写草稿并走同一套 commit／撤销。 */
  applyEditorFloor(snapshot: EditorFloorSnapshot): boolean {
    try {
      applyEditorFloorSnapshot(this.draft, snapshot);
    } catch (error) {
      this.host.toast(error instanceof Error ? error.message : "无法保存本次修改");
      return false;
    }
    return this.commit();
  }

  /** PlanSession 画墙工具：两点定稿。 */
  addWallBetween(ax: number, az: number, bx: number, bz: number, role: WallRole = this.wallRole) {
    const floor = this.host.getFloor();
    const wall: Wall = { a: [snapMeter(ax), snapMeter(az)], b: [snapMeter(bx), snapMeter(bz)], role };
    forceOrthoWall(wall);
    if (Math.hypot(wall.b[0] - wall.a[0], wall.b[1] - wall.a[1]) < 300) {
      this.host.toast("隔墙太短，请再移远一点");
      return;
    }
    const midX = (wall.a[0] + wall.b[0]) / 2;
    const midZ = (wall.a[1] + wall.b[1]) / 2;
    const annex = this.inAnnexFootprint(midX, midZ, floor);
    if (this.magnetSnap) normalizeConnectedWallEndpoints([wall], this.newWallContactTargets(floor, annex));
    const walls = annex ? this.draft.annexPartitions : this.floorData(floor).partitions;
    walls.push(wall);
    this.selection = { kind: "wall", index: walls.length - 1, floor, annex: annex || undefined };
    this.tool = "select";
    this.afterWallsChanged(floor, annex, wall, false, true);
    this.commit();
  }

  /** 三维拖动实时预览，复用平面吸附／避让但不改草稿和撤销栈。 */
  previewFurniturePosition(selection: Extract<SelectionItem, { kind: "furniture" }>, x: number, z: number, magnet = true,
    previous?: { x: number; z: number }) {
    const floor = selection.floor, annex = !!selection.annex;
    const source = this.furnitureList(floor, annex)[selection.index];
    if (!source) return { x, z };
    const item = { ...source, x: snapMeter(x), z: snapMeter(z) };
    if (magnet && this.magnetSnap) {
      const ctx = this.furnitureMagnetContext(floor, annex);
      snapFurnitureDuringDrag(item, ctx.xs, ctx.zs, {
        room: findRoomContaining(item, ctx.rooms), floorIndex: floor, partitions: ctx.partitions,
        furniture: ctx.furniture, excludeFurnitureIndex: selection.index, allowCenter: true,
        collisionWalls: ctx.collisionWalls, previous: previous ?? source,
      });
    }
    return { x: item.x, z: item.z };
  }

  /** 松手提交预览位置，只产生一次撤销记录。 */
  moveFurnitureTo(selection: Extract<SelectionItem, { kind: "furniture" }>, x: number, z: number, magnet = true) {
    if (!Number.isFinite(x) || !Number.isFinite(z)) return;
    const floor = selection.floor, annex = !!selection.annex;
    const item = this.furnitureList(floor, annex)[selection.index];
    if (!item) return;
    const previous = { x: item.x, z: item.z };
    Object.assign(item, this.previewFurniturePosition(selection, x, z, magnet));
    if (item.x === previous.x && item.z === previous.z) return;
    this.selection = selection;
    this.commit();
  }

  /** 从工具条拖放到平面图后放置，并切回选择以便调方位／大小。 */
  dropPlace(svg: SVGSVGElement, clientX: number, clientY: number, category: "room" | "door" | "furniture" | "wall", kind: string) {
    const raw = this.clientToMeter(svg, clientX, clientY);
    this.activePlanBuilding = svg.dataset.planBuilding === "all"
      ? this.inAnnexFootprint(raw.x, raw.z, this.host.getFloor()) ? "annex" : "main"
      : svg.dataset.planBuilding ?? "main";
    this.placeAt(raw.x, raw.z, category, kind);
  }

  /** 两种画布均先转换到同一毫米坐标，再复用放置和撤销逻辑。 */
  placeAt(rawX: number, rawZ: number, category: "room" | "door" | "furniture" | "wall", kind: string) {
    if (!Number.isFinite(rawX) || !Number.isFinite(rawZ)) return;
    const raw = { x: rawX, z: rawZ };
    const x = snapMeter(raw.x);
    const z = snapMeter(raw.z);
    if (category === "wall") {
      if (kind !== "bearing" && kind !== "partition" && kind !== "virtual") return;
      this.wallRole = kind;
      const floor = this.host.getFloor();
      const annex = this.inAnnexFootprint(x, z, floor);
      const body = annex ? site.annex : {
        ...site.main, z: this.floorData(floor).front,
        d: site.main.z + site.main.d - this.floorData(floor).front,
      };
      // 虚拟墙默认略短，便于拖入后拉到两侧实体墙；实体墙仍用 2000 mm。
      // 横墙 Z 避开外皮，避免落在外轮廓线上被分区算法直接排除。
      const length = Math.min(kind === "virtual" ? 1500 : 2000, body.w);
      const inset = kind === "virtual" ? 150 : 0;
      const start = Math.max(body.x, Math.min(body.x + body.w - length, x - length / 2));
      const at = Math.max(body.z + inset, Math.min(body.z + body.d - inset, z));
      const walls = annex ? this.draft.annexPartitions : this.floorData(floor).partitions;
      const placed: Wall = { a: [start, at], b: [start + length, at], role: kind };
      if (this.magnetSnap) normalizeConnectedWallEndpoints([placed], this.newWallContactTargets(floor, annex));
      walls.push(placed);
      this.selection = { kind: "wall", index: walls.length - 1, floor, annex: annex || undefined };
      this.tool = "select";
      const sync = this.afterWallsChanged(floor, annex, placed, false, true);
      this.commit();
      if (kind === "virtual" && sync.created === 0 && sync.updated === 0) {
        this.host.toast("已放置虚拟墙：细灰虚线分界；拉长两端接墙后显示分区尺寸");
      }
      return;
    }
    if (category === "room") {
      if (kind === "stair" || kind === "stair-triple") {
        this.placeStairModelAt(x, z, kind === "stair-triple" ? "triple" : "double");
        return;
      }
      if (kind === "void") {
        this.placeLivingVoidAt(x, z);
        return;
      }
      this.roomKind = kind as Room["kind"];
      this.placeRoomAt(x, z);
      return;
    }
    if (category === "furniture") {
      this.furnitureKind = kind as FurnitureKind;
      this.placeFurnitureAt(x, z);
      return;
    }
    this.openingKind = kind as OpeningKind;
    if (!this.placeOpeningNear(raw.x, raw.z)) {
      this.host.toast("请拖到隔墙或外墙附近");
    }
  }

  /** 在二楼显式创建挑空；独立于一楼房间，之后可选择跟随。 */
  placeLivingVoidAt(x: number, z: number) {
    if (this.host.getFloor() !== 1) {
      this.host.toast("请切换到二楼主楼放置挑空客厅");
      return;
    }
    const current = this.draft.livingVoid;
    if (current.w > 0 && current.d > 0) {
      this.host.toast("当前户型已有挑空，请选中已有挑空调整位置和尺寸");
      return;
    }
    const body = this.planBody(1, false);
    if (x < body.x || x > body.x + body.w || z < body.z || z > body.z + body.d) {
      this.host.toast("请在二楼主楼范围内放置挑空客厅");
      return;
    }
    let box: { x: number; z: number; w: number; d: number } | undefined;
    let conflict: string | undefined;
    // 空间较窄时从小范围开始，放置后仍可单独拉伸宽深。
    for (const size of [3000, 2000, 1000]) {
      const w = Math.min(size, body.w), d = Math.min(size, body.d);
      const candidate = { x: snapMeter(Math.max(body.x, Math.min(body.x + body.w - w, x - w / 2))),
        z: snapMeter(Math.max(body.z, Math.min(body.z + body.d - d, z - d / 2))), w, d };
      conflict = livingVoidConflict(this.draft, candidate, { ...candidate, w: 0, d: 0 });
      if (!conflict) { box = candidate; break; }
    }
    if (!box) { this.host.toast(conflict ?? "此处无法放置挑空"); return; }
    setLivingVoid(this.draft, { ...current, ...box, mode: "custom", sourceRoomId: undefined });
    const room = this.draft.floors[1]!.rooms.find(r => r.kind === "void")!;
    this.selection = { kind: "room", id: room.id, floor: 1 };
    this.tool = "select";
    this.commit();
    this.host.toast("已添加二楼挑空，可调整范围、关联一楼房间和设置栏杆");
  }

  /** 放置／移动整套楼梯（三层房间框＋踏步几何一体）。 */
  placeStairModelAt(x: number, z: number, model?: "double" | "triple") {
    if (this.inAnnexFootprint(x, z, this.host.getFloor())) {
      this.host.toast("楼梯请放在主楼范围内");
      return;
    }
    const existed = draftHasStair(this.draft);
    if (model && model !== (this.draft.stairLayout.model ?? "double")) {
      this.draft.stairLayout = stairModelDefaults(this.draft.stairLayout, model, this.draft.floors);
    }
    placeStairAt(this.draft, x, z);
    const snapped = this.magnetSnap && this.snapStairEdges(400);
    this.selection = { kind: "stair" };
    this.tool = "select";
    this.commit();
    this.host.toast(
      existed
        ? snapped
          ? "已将楼梯移到此处并贴附近墙体内侧（一二三层同步）"
          : "已将楼梯移到此处（一二三层同步；开间轴已吸附）"
        : snapped
          ? "已添加楼梯并贴附近墙体内侧（一二三层同步）"
          : "已添加楼梯（一二三层同步；侧墙请自行绘制，一层返跑下方可用）",
    );
  }

  placeRoomAt(x: number, z: number) {
    const floor = this.host.getFloor();
    const annex = this.inAnnexFootprint(x, z, floor);
    const list = this.roomList(floor, annex);
    const body = this.planBody(floor, annex);
    const walls = annex ? this.draft.annexPartitions : this.floorData(floor).partitions;
    const region = findEnclosedRegionAt(x, z, body, walls);
    if (region) {
      const oldIds = new Set(list.map(r => r.id));
      // 与画墙和全局生成共用完整分割事务；手动点击只处理目标区所在原房。
      const split = !region.openSide ? subdivideRoomRegions(list, enclosedRoomRegions(body, walls), {
        targetRegion: region, namePrefix: annex ? "辅楼房间" : "房间",
      }) : undefined;
      const occupied = list.find(r => (!!region.boundaryKey && r.boundary?.key === region.boundaryKey) ||
        (r.x === region.x && r.z === region.z && r.w === region.w && r.d === region.d && roomRegionOverlap(r, region).iou > 0.999));
      if (occupied) {
        if (!oldIds.has(occupied.id)) {
          occupied.kind = this.roomKind;
          delete occupied.purposeStatus;
          occupied.note = "按墙边界生成；色块表示模型净空。设计建议。";
        }
        this.selection = { kind: "room", id: occupied.id, floor, annex: annex || undefined };
        this.tool = "select";
        if (split && (split.created || split.changedIds.size)) this.commit();
        else this.host.redraw();
        this.host.toast(split && (split.created || split.changedIds.size) ? "已按墙分割原房并选中房间" : "该围合区已有房间，已选中");
        return;
      }
      if (list.some(r => (r.kind === "void" || r.kind === "stair") && x >= r.x && x <= r.x+r.w && z >= r.z && z <= r.z+r.d)) {
        this.host.toast("此处为挑空或楼梯范围，请先调整对应模型");
        return;
      }
    }
    const room: Room = {
      id: newRoomId("room", list),
      name: annex ? "辅楼房间" : "新房间",
      x: snapMeter(x - 1500),
      z: snapMeter(z - 1500),
      w: 3000,
      d: 3000,
      kind: this.roomKind,
      note: region
        ? "按墙边界生成；色块表示模型净空。设计建议。"
        : "编辑器新增，设计建议。",
    };
    if (region) applyRoomToEnclosedRegion(room, region);
    if (!region) this.snapRoomEdges(room, floor);
    const protection = validateProtectedRoomOverlaps(list, [...list, room]);
    if (!protection.ok) { this.host.toast(protection.reason ?? "该区域覆盖楼梯或挑空"); return; }
    if (region && list.some(r => polygonIntersectionAreaMm2(roundedRoomOutline(r), roundedRoomOutline(room)) > 1)) {
      this.host.toast("该墙线分区与已有房间重叠，剩余区域尚未形成完整分界，请先核对墙线");
      return;
    }
    list.push(room);
    this.selection = { kind: "room", id: room.id, floor, annex: annex || undefined };
    this.tool = "select";
    this.commit();
    if (region) this.host.toast("已按墙边界生成房间");
  }

  placeFurnitureAt(x: number, z: number) {
    const floor = this.host.getFloor();
    const annex = this.inAnnexFootprint(x, z, floor);
    const list = this.furnitureList(floor, annex);
    const item = createFurniture(this.furnitureKind, snapMeter(x), snapMeter(z));
    list.push(item);
    this.selection = {
      kind: "furniture",
      index: list.length - 1,
      floor,
      annex: annex || undefined,
    };
    this.tool = "select";
    this.commit();
  }

  /** 在最近点的隔墙／外墙上开门窗；成功返回 true。 */
  placeOpeningNear(x: number, z: number): boolean {
    const floor = this.host.getFloor();
    type Cand = {
      dist: number;
      along: number;
      len: number;
      a: Point;
      b: Point;
      mode: "partition" | "facade";
      index: number;
      annex?: boolean;
      facadeFloor?: number;
      sourceOffset?: number;
    };
    const cands: Cand[] = [];
    const consider = (
      a: Point,
      b: Point,
      mode: Cand["mode"],
      index: number,
      extra: Partial<Cand> = {},
    ) => {
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      const along = alongWall(a, b, x, z);
      const t = Math.max(0, Math.min(len, along));
      const px = a[0] + ((b[0] - a[0]) / len) * t;
      const pz = a[1] + ((b[1] - a[1]) / len) * t;
      const dist = Math.hypot(x - px, z - pz);
      if (dist <= 550) cands.push({ dist, along: t, len, a, b, mode, index, ...extra });
    };
    recessedFloor(this.floorData(floor)).partitions.forEach((w, i) => {
      const sourceIndex = w.sourceIndex ?? i;
      const source = this.floorData(floor).partitions[sourceIndex];
      if (isPhysicalWall(w)) consider(w.a, w.b, "partition", sourceIndex,
        { sourceOffset: alongWall(source.a, source.b, w.a[0], w.a[1]) });
    });
    if (floor === 0) {
      this.draft.annexPartitions.forEach((w, i) => {
        if (isPhysicalWall(w)) consider(w.a, w.b, "partition", i, { annex: true });
      });
    }
    recessFrontFacades(facades(floor), this.floorData(floor).front).forEach((f, i) => {
      // 凹角返墙尚无独立的源立面身份；可编辑中央凹墙与两翼原门窗。
      consider(f.a, f.b, "facade", f.sourceFacadeIndex ?? i,
        { facadeFloor: floor, sourceOffset: f.sourceOffset ?? 0 });
    });
    if (floor === 0) {
      facades(3).forEach((f, i) => consider(f.a, f.b, "facade", i, { facadeFloor: 3 }));
    }
    cands.sort((a, b) => a.dist - b.dist);
    const best = cands[0];
    if (!best) return false;
    const opening = createOpening(this.openingKind, 0);
    opening.offset = snapMeter(
      Math.max(0, Math.min(best.len - opening.width, best.along - opening.width / 2)) + (best.sourceOffset ?? 0),
    );
    if (best.mode === "partition") {
      const walls = best.annex ? this.draft.annexPartitions : this.floorData(floor).partitions;
      walls[best.index]!.door = opening;
      this.selection = { kind: "door", index: best.index, floor, annex: best.annex };
    } else {
      this.draft = ensureExteriorManaged(this.draft);
      this.draft.exteriorOpenings.push({
        floor: best.facadeFloor ?? floor,
        facadeIndex: best.index,
        opening,
      });
      this.selection = {
        kind: "door",
        index: this.draft.exteriorOpenings.length - 1,
        floor,
        exterior: true,
      };
      this.initializeSelectedWindowDimensions();
    }
    this.tool = "select";
    this.commit();
    return true;
  }

  floorData(index = this.host.getFloor()) {
    return this.draft.floors[index];
  }

  /** 选中项所属楼层；无楼层字段时用当前楼层。 */
  private selectionFloor() {
    const sel = this.selection;
    if (sel && "floor" in sel) return sel.floor;
    return this.host.getFloor();
  }

  /** 点是否落在辅楼外轮廓内（一层才有辅楼）。 */
  private inAnnexFootprint(x: number, z: number, floor = this.host.getFloor()) {
    if (floor !== 0) return false;
    const a = site.annex;
    return x >= a.x && x <= a.x + a.w && z >= a.z && z <= a.z + a.d;
  }

  /** 当前平面所属主／辅楼包络（主楼用该层前墙起算进深）。 */
  private planBody(floor: number, annex: boolean) {
    if (annex) return { ...site.annex };
    const f = this.floorData(floor);
    return { ...site.main, z: f.front, d: site.main.z + site.main.d - f.front };
  }

  /**
   * 墙线分区：关联已有房间；新画墙或明确生成时允许新建三面开敞区。
   * touchWall：只处理贴着刚改墙段的区，避免整层扫走廊。
   */
  private ensureAutoRoomsFromWalls(
    floor: number,
    annex: boolean,
    touchWall?: Wall,
    associateExisting = false,
    createOpen = false,
  ): { created: number; updated: number; issues: string[] } {
    this.ensureWallIds();
    return syncRoomsFromWalls(this.planBody(floor, annex),
      annex ? this.draft.annexPartitions : this.floorData(floor).partitions,
      this.roomList(floor, annex), { touchWall, associateExisting, createOpen: createOpen || associateExisting, namePrefix: annex ? "辅楼房间" : "房间" });
  }

  /** 墙体落成／拖完后同步房间；有新建或改尺寸则提示。 */
  private afterWallsChanged(
    floor: number,
    annex: boolean,
    touchWall?: Wall,
    associateExisting = false,
    createOpen = false,
  ): { created: number; updated: number; issues: string[] } {
    const sync = this.ensureAutoRoomsFromWalls(floor, annex, touchWall, associateExisting, createOpen);
    let message = "";
    if (sync.created > 0 && sync.updated > 0) {
      message = `已同步房间：新建 ${sync.created} · 更新 ${sync.updated}`;
    } else if (sync.created > 0) {
      message = sync.created === 1 ? "已自动生成房间（贴墙内皮）" : `已自动生成 ${sync.created} 个房间`;
    } else if (sync.updated > 0) {
      message = sync.updated === 1 ? "已更新房间尺寸" : `已更新 ${sync.updated} 个房间尺寸`;
    }
    if (sync.issues.length) message += `${message ? "；" : ""}${sync.issues[0]}${sync.issues.length > 1 ? `；另有${sync.issues.length - 1}处分区需处理` : ""}`;
    if (message) this.host.toast(message);
    return sync;
  }

  /** 顶栏按钮：按当前楼层全部墙体围合重新生成／更新房间（不限刚拖的那道墙）。 */
  generateAutoRooms(annex = false): { created: number; updated: number } {
    const floor = this.host.getFloor();
    const before = this.contentKey();
    const sync = this.afterWallsChanged(floor, annex, undefined, true);
    if (sync.created === 0 && sync.updated === 0) {
      if (!sync.issues.length) this.host.toast("没有新增或变化的房间；已有房间、楼梯及挑空已跳过。空区需至少三面相接墙线");
    } else if (this.contentKey() !== before) {
      this.commit();
    } else {
      this.host.redraw();
    }
    return sync;
  }

  /** 手动放置可采纳闭合区或明确标记的开敞候选区。 */
  private tryFillRoomToRegion(room: Room, floor: number, annex: boolean): boolean {
    if ((room.outline?.length ?? 0) > 4) return false;
    const body = this.planBody(floor, annex);
    const walls = annex ? this.draft.annexPartitions : this.floorData(floor).partitions;
    const region = findEnclosedRegionAt(room.x + room.w / 2, room.z + room.d / 2, body, walls);
    if (!region || room.kind === "void" || room.kind === "stair") return false;
    if (this.roomList(floor, annex).some(r => r.id !== room.id && ((!!region.boundaryKey && r.boundary?.key === region.boundaryKey) ||
      (r.x === region.x && r.z === region.z && r.w === region.w && r.d === region.d && roomRegionOverlap(r, region).iou > 0.999)))) return false;
    const before = structuredClone(room);
    const candidate = structuredClone(room);
    applyRoomToEnclosedRegion(candidate, region);
    const rooms = this.roomList(floor, annex);
    if (!validateProtectedRoomOverlaps(rooms, rooms.map(r => r.id === room.id ? candidate : r)).ok) return false;
    if (rooms.some(r => r.id !== room.id && polygonIntersectionAreaMm2(roundedRoomOutline(r), roundedRoomOutline(candidate)) > 1)) return false;
    restoreRecord(room, candidate);
    return JSON.stringify(before) !== JSON.stringify(room);
  }

  private roomList(floor: number, annex: boolean): Room[] {
    return annex ? this.draft.annexRooms : this.floorData(floor).rooms;
  }

  private furnitureList(floor: number, annex: boolean): Furniture[] {
    return annex ? this.draft.annexFurniture : this.floorData(floor).furniture;
  }

  private findRoomRef(id: string, floor: number, annexHint?: boolean): { room: Room; annex: boolean } | null {
    if (annexHint) {
      const room = this.draft.annexRooms.find((r) => r.id === id);
      return room ? { room, annex: true } : null;
    }
    if (annexHint === false) {
      const room = this.floorData(floor).rooms.find((r) => r.id === id);
      return room ? { room, annex: false } : null;
    }
    const main = this.floorData(floor).rooms.find((r) => r.id === id);
    if (main) return { room: main, annex: false };
    if (floor === 0) {
      const annex = this.draft.annexRooms.find((r) => r.id === id);
      if (annex) return { room: annex, annex: true };
    }
    return null;
  }

  private parseEditIndex(raw: string | undefined): { index: number; annex: boolean } {
    const n = Number(raw);
    if (!Number.isFinite(n) || n < 0) return { index: -1, annex: false };
    if (n >= ANNEX_INDEX_BASE) return { index: n - ANNEX_INDEX_BASE, annex: true };
    return { index: n, annex: false };
  }

  clearSelectionOnFloorChange() {
    this.selection = null;
    this.cancelWallDraft(false);
  }

  getDrawGuide(): DrawGuide | null {
    if (this.wallDraft) {
      const { bx, bz, guideXs, guideZs } = this.wallDraft;
      const ax = this.wallDraft.displayAx ?? this.wallDraft.ax;
      const az = this.wallDraft.displayAz ?? this.wallDraft.az;
      const length = Math.hypot(bx - ax, bz - az);
      return {
        ax,
        az,
        bx,
        bz,
        guideXs,
        guideZs,
        length,
        hint: "水平／竖直 · Esc 取消",
      };
    }
    if (this.dragGuides && (this.dragGuides.xs.length || this.dragGuides.zs.length)) {
      return {
        ax: this.dragGuides.ax,
        az: this.dragGuides.az,
        guideXs: this.dragGuides.xs,
        guideZs: this.dragGuides.zs,
        hint: this.magnetSnap ? "已吸附 · Shift 暂关" : undefined,
      };
    }
    return null;
  }

  /** 是否对本次拖拽启用吸附（总开关开，且未按 Shift）。 */
  private magnetActive(event: PointerEvent) {
    return this.magnetSnap && !event.shiftKey;
  }

  cancelWallDraft(redraw = true) {
    if (!this.wallDraft && !this.wallPreviewAttached) return;
    this.wallDraft = null;
    this.detachWallPreview();
    if (redraw) this.host.redraw();
  }

  private attachWallPreview() {
    if (this.wallPreviewAttached) return;
    window.addEventListener("pointermove", this.onWallPreviewMove);
    this.wallPreviewAttached = true;
  }

  private detachWallPreview() {
    window.removeEventListener("pointermove", this.onWallPreviewMove);
    this.wallPreviewAttached = false;
  }

  private floorAnchors(floor = this.host.getFloor()) {
    const data = this.floorData(floor);
    const annex = floor === 0 ? this.draft.annexPartitions : [];
    const annexRooms = floor === 0 ? this.draft.annexRooms : [];
    return collectLayoutAnchors(
      [...data.rooms, ...annexRooms],
      [...data.partitions, ...annex],
    );
  }

  /** 画墙贴墙吸附：本层隔墙＋辅楼隔墙＋外墙（facade）。 */
  private floorWallSegs(floor = this.host.getFloor()) {
    const data = this.floorData(floor);
    const annex = floor === 0 ? this.draft.annexPartitions : [];
    const walls: Wall[] = [
      ...data.partitions,
      ...annex,
      ...recessFrontFacades(facades(floor), data.front).map((f) => ({ a: [...f.a] as Point, b: [...f.b] as Point, role: "bearing" as const })),
    ];
    if (floor === 0) {
      for (const f of facades(3)) {
        walls.push({ a: [...f.a] as Point, b: [...f.b] as Point, role: "bearing" });
      }
    }
    return collectWallSnapSegs(walls);
  }

  private newWallContactTargets(floor: number, annex: boolean): WallContactTarget[] {
    const parts = annex ? this.draft.annexPartitions : this.floorData(floor).partitions;
    return [...parts, ...exteriorWallTargets(annex ? 3 : floor, this.floorData(floor).front)];
  }

  private clientToMeter(svg: SVGSVGElement, clientX: number, clientY: number) {
    const pt = svg.createSVGPoint();
    pt.x = clientX;
    pt.y = clientY;
    // 户型图内容在 .plan-world（可整体旋转 180°）；用该组 CTM 才能得到世界毫米坐标。
    const world = svg.querySelector(".plan-world") as SVGGElement | null;
    const ctm = world?.getScreenCTM() ?? svg.getScreenCTM();
    if (!ctm) return { x: 0, z: 0 };
    const local = pt.matrixTransform(ctm.inverse());
    return { x: local.x, z: local.y };
  }

  private currentSvg(fallback?: SVGSVGElement | null) {
    return (document.querySelector(`svg.floor-svg[data-plan-building="${this.activePlanBuilding}"]`) as SVGSVGElement | null)
      ?? fallback ?? (document.querySelector("svg.floor-svg") as SVGSVGElement | null);
  }

  /** 引导线画在 .plan-world 内，与房间／墙同一坐标系。 */
  private planWorldRoot(svg: SVGSVGElement) {
    return (svg.querySelector(".plan-world") as SVGGElement | null) ?? svg;
  }

  private paintDrawGuide(svg: SVGSVGElement) {
    const guide = this.getDrawGuide();
    const existing = svg.querySelector("#edit-draw-guide");
    if (!guide) {
      existing?.remove();
      return;
    }
    const html = renderDrawGuide(guide);
    if (existing) {
      existing.outerHTML = html;
      return;
    }
    this.planWorldRoot(svg).insertAdjacentHTML("beforeend", html);
  }

  bind(svg: SVGSVGElement) {
    const detachWindowDrag = () => {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointercancel", onPointerUp);
    };

    const attachWindowDrag = () => {
      window.addEventListener("pointermove", onPointerMove);
      window.addEventListener("pointerup", onPointerUp);
      window.addEventListener("pointercancel", onPointerUp);
    };

    const onPointerDown = (event: PointerEvent) => {
      if (event.button !== 0 || event.defaultPrevented) return;
      const target = event.target as Element | null;
      if (!target) return;
      const edit = target.closest("[data-edit]") as HTMLElement | null;
      const floor = this.host.getFloor();
      const liveSvg = svg;
      if (!liveSvg) return;
      // 点画布后移走工具栏按钮焦点，否则方向键会被工具栏吃掉。
      const active = document.activeElement as HTMLElement | null;
      if (
        active &&
        active !== document.body &&
        active.tagName !== "INPUT" &&
        active.tagName !== "TEXTAREA" &&
        active.tagName !== "SELECT" &&
        !active.isContentEditable
      ) {
        active.blur();
      }
      const raw = this.clientToMeter(liveSvg, event.clientX, event.clientY);
      const { x, z } = { x: snapMeter(raw.x), z: snapMeter(raw.z) };
      const building = svg.dataset.planBuilding === "all"
        ? this.inAnnexFootprint(raw.x, raw.z, floor) ? "annex" : "main"
        : svg.dataset.planBuilding ?? "main";
      if (building !== this.activePlanBuilding && this.wallDraft) this.cancelWallDraft(false);
      this.activePlanBuilding = building;

      if (this.tool === "wall") {
        const magnet = this.magnetActive(event);
        const anchors = magnet ? this.floorAnchors(floor) : [];
        const segs = magnet ? this.floorWallSegs(floor) : [];
        if (!this.wallDraft) {
          const wallStart = magnet
            ? snapPointToWallEdge(raw.x, raw.z, segs, WALL_EDGE_SNAP_GAP)
            : { x: snapMeter(raw.x), z: snapMeter(raw.z), snapped: false, guideXs: [] as number[], guideZs: [] as number[] };
          const start = wallStart.snapped
            ? wallStart
            : magnet
              ? snapToAnchors(raw.x, raw.z, anchors, WALL_EDGE_SNAP_GAP)
              : { x: snapMeter(raw.x), z: snapMeter(raw.z), snapped: false, guideXs: [] as number[], guideZs: [] as number[] };
          this.wallDraft = {
            ax: start.x,
            az: start.z,
            bx: start.x,
            bz: start.z,
            guideXs: start.guideXs,
            guideZs: start.guideZs,
            freeAngle: false,
          };
          this.attachWallPreview();
          this.host.toast("移动定水平或竖直方向，再点完成；Esc 取消");
          this.host.redraw();
          const after = this.currentSvg(svg);
          if (after) {
            this.attachWallPreview();
            this.paintDrawGuide(after);
          }
          return;
        }
        // 新建隔墙只允许水平／竖直，不再支持斜墙。
        const end = refineWallEnd(
          this.wallDraft.ax,
          this.wallDraft.az,
          raw.x,
          raw.z,
          anchors,
          false,
          magnet ? WALL_EDGE_SNAP_GAP : 0,
          segs,
        );
        if (Math.hypot(end.x - this.wallDraft.ax, end.z - this.wallDraft.az) < 300) {
          this.host.toast("隔墙太短，请再移远一点");
          return;
        }
        const wall: Wall = {
          a: [this.wallDraft.ax, this.wallDraft.az],
          b: [end.x, end.z],
          role: this.wallRole,
        };
        forceOrthoWall(wall);
        if (magnet) normalizeConnectedWallEndpoints([wall], this.newWallContactTargets(floor, building === "annex"));
        this.detachWallPreview();
        this.wallDraft = null;
        const midX = (wall.a[0] + wall.b[0]) / 2;
        const midZ = (wall.a[1] + wall.b[1]) / 2;
        const annex = this.inAnnexFootprint(midX, midZ, floor);
        const walls = annex ? this.draft.annexPartitions : this.floorData(floor).partitions;
        walls.push(wall);
        this.selection = {
          kind: "wall",
          index: walls.length - 1,
          floor,
          annex: annex || undefined,
        };
        this.afterWallsChanged(floor, annex, wall, false, true);
        this.commit();
        return;
      }

      if (this.tool === "room") {
        if (this.roomKind === "void") {
          this.placeLivingVoidAt(x, z);
          return;
        }
        if (this.roomKind === "stair") {
          this.placeStairModelAt(x, z, this.stairModel);
          return;
        }
        this.placeRoomAt(x, z);
        return;
      }

      if (this.tool === "furniture") {
        this.placeFurnitureAt(x, z);
        return;
      }

      if (this.tool === "door") {
        if (!this.placeOpeningNear(raw.x, raw.z)) {
          this.host.toast("点到隔墙或外墙附近放置门／窗");
        }
        return;
      }

      if (!edit) {
        if (!this.isAdditiveClick(event)) this.selection = null;
        this.host.redraw();
        return;
      }

      const kind = edit.dataset.edit;
      const additive = this.isAdditiveClick(event);

      if (kind === "room") {
        const id = edit.dataset.id!;
        const annex = edit.dataset.annex === "1";
        const found = this.findRoomRef(id, floor, annex);
        if (!found) return;
        // 楼梯房间框与踏步几何一体：点选房间即选中楼梯模型，避免只删一层留下「楼梯」字。
        if (found.room.kind === "stair" && !annex) {
          this.selection = { kind: "stair" };
          this.drag = {
            type: "stair",
            startX: x,
            startZ: z,
            origRoom: structuredClone(this.draft.stairLayout.room),
            origX: this.draft.stairLayout.x,
            origZ: this.draft.stairLayout.z,
            origHole: structuredClone(this.draft.stairLayout.hole),
          };
          this.host.redraw();
          return;
        }
        const target: SelectionItem = {
          kind: "room",
          id,
          floor,
          annex: found.annex || undefined,
        };
        if (additive) {
          this.toggleSelectable(target);
          this.host.redraw();
          return;
        }
        if (!this.isSelectedItem(target)) this.selection = target;
        if (found.room.kind === "void" && floor === 1 && !found.annex) {
          this.drag = { type: "living-void", startX: x, startZ: z, orig: structuredClone(this.draft.livingVoid) };
        } else {
          if (this.healRoomEnvelope(found.room, floor, found.annex)) {
            this.commit();
            this.host.toast("已将贴外皮的房间边对齐楼体外墙");
          }
          const items = this.collectGroupMoveItems(floor);
          this.drag = {
            type: "group-move",
            startX: x,
            startZ: z,
            items: items.length
              ? items
              : [{ kind: "room", id, annex: found.annex, orig: structuredClone(found.room) }],
            partitionsOrig: structuredClone(this.floorData(floor).partitions),
            annexPartitionsOrig: structuredClone(this.draft.annexPartitions),
            roomsOrig: structuredClone(this.floorData(floor).rooms),
            annexRoomsOrig: structuredClone(this.draft.annexRooms),
            furnitureOrig: structuredClone(this.floorData(floor).furniture),
            annexFurnitureOrig: structuredClone(this.draft.annexFurniture),
          };
        }
      } else if (kind === "room-handle") {
        const id = edit.dataset.id!;
        const annex = edit.dataset.annex === "1";
        const found = this.findRoomRef(id, floor, annex);
        if (!found) return;
        if (found.room.kind === "stair" && !annex) {
          this.selection = { kind: "stair" };
          const s = this.draft.stairLayout;
          this.drag = {
            type: "stair-handle",
            corner: edit.dataset.corner!,
            startX: x,
            startZ: z,
            origRoom: structuredClone(s.room),
            origX: s.x,
            origZ: s.z,
            origHole: structuredClone(s.hole),
            origFlight: s.flight,
            origTread: s.tread,
          };
          this.host.redraw();
          return;
        }
        this.selection = { kind: "room", id, floor, annex: found.annex || undefined };
        if (found.room.kind === "void" && floor === 1 && !found.annex) {
          this.drag = { type: "living-void", corner: edit.dataset.corner!, startX: x, startZ: z, orig: structuredClone(this.draft.livingVoid) };
        } else {
          this.drag = {
            type: "room-handle",
            id,
            annex: found.annex,
            corner: edit.dataset.corner!,
            orig: structuredClone(found.room),
            partitionsOrig: structuredClone(
              found.annex ? this.draft.annexPartitions : this.floorData(floor).partitions,
            ),
            roomsOrig: structuredClone(
              found.annex ? this.draft.annexRooms : this.floorData(floor).rooms,
            ),
          };
        }
      } else if (kind === "furniture") {
        const { index, annex } = this.parseEditIndex(edit.dataset.index);
        const item = this.furnitureList(floor, annex)[index];
        if (!item || index < 0) return;
        const target: SelectionItem = { kind: "furniture", index, floor, annex: annex || undefined };
        if (additive) {
          this.toggleSelectable(target);
          this.host.redraw();
          return;
        }
        if (!this.isSelectedItem(target)) this.selection = target;
        const items = this.collectGroupMoveItems(floor);
        this.drag = {
          type: "group-move",
          startX: x,
          startZ: z,
          items: items.length
            ? items
            : [{ kind: "furniture", index, annex, orig: structuredClone(item) }],
          partitionsOrig: structuredClone(this.floorData(floor).partitions),
          annexPartitionsOrig: structuredClone(this.draft.annexPartitions),
          roomsOrig: structuredClone(this.floorData(floor).rooms),
          annexRoomsOrig: structuredClone(this.draft.annexRooms),
          furnitureOrig: structuredClone(this.floorData(floor).furniture),
          annexFurnitureOrig: structuredClone(this.draft.annexFurniture),
        };
      } else if (kind === "furniture-handle") {
        const { index, annex } = this.parseEditIndex(edit.dataset.index);
        const item = this.furnitureList(floor, annex)[index];
        if (!item || index < 0) return;
        const corner = edit.dataset.corner ?? "se";
        this.selection = { kind: "furniture", index, floor, annex: annex || undefined };
        const cornerLocal = furnitureCornerLocal(item, corner);
        const tip = worldToFurnitureLocal(x, z, item);
        this.drag = {
          type: "furniture-handle",
          index,
          annex,
          corner,
          orig: structuredClone(item),
          grabDlx: tip.lx - cornerLocal.lx,
          grabDlz: tip.lz - cornerLocal.lz,
        };
      } else if (kind === "furniture-rotate") {
        // 蓝点只旋转已选中家具；周边空白与未选中时都不当选中入口。
        const { index, annex } = this.parseEditIndex(edit.dataset.index);
        const item = this.furnitureList(floor, annex)[index];
        if (!item || index < 0) return;
        const target: SelectionItem = { kind: "furniture", index, floor, annex: annex || undefined };
        if (!this.isSelectedItem(target)) return;
        this.drag = {
          type: "furniture-rotate",
          index,
          annex,
          startAngle: Math.atan2(z - item.z, x - item.x),
          origRotation: item.rotation ?? 0,
          orig: structuredClone(item),
        };
      } else if (kind === "wall" || kind === "wall-handle") {
        const { index: wallIndex, annex } = this.parseEditIndex(edit.dataset.index);
        const wall = (annex ? this.draft.annexPartitions : this.floorData(floor).partitions)[wallIndex];
        if (!wall) return;
        this.selection = { kind: "wall", index: wallIndex, floor, annex };
        const end =
          kind === "wall-handle" && (edit.dataset.end === "a" || edit.dataset.end === "b")
            ? edit.dataset.end
            : "move";
        // 开拖前先扶正，后续只沿水平／竖直轴移动。
        forceOrthoWall(wall);
        this.drag = { type: "wall", index: wallIndex, annex, end, startX: x, startZ: z, orig: structuredClone(wall), wallsOrig: structuredClone(annex ? this.draft.annexPartitions : this.floorData(floor).partitions), roomsOrig: structuredClone(this.roomList(floor, annex)) };
      } else if (kind === "door" || kind === "door-handle") {
        const exterior = edit.dataset.exterior === "1";
        if (exterior) {
          const index = Number(edit.dataset.index);
          const item = this.draft.exteriorOpenings[index];
          if (!item) return;
          const facade = openingFacade(item.floor, item.facadeIndex, item.opening.offset + item.opening.width / 2);
          if (!facade) return;
          this.selection = { kind: "door", index, floor, exterior: true };
          if (kind === "door-handle") {
            this.drag = {
              type: "door-handle",
              index,
              annex: false,
              exterior: true,
              end: (edit.dataset.end as "start" | "end") ?? "start",
              origOpening: structuredClone(normalizeOpening(item.opening)),
              wallA: [...facade.a] as Point,
              wallB: [...facade.b] as Point,
            };
          } else {
            this.drag = {
              type: "door",
              index,
              annex: false,
              exterior: true,
              startOffset: item.opening.offset,
              startX: x,
              startZ: z,
              origOpening: structuredClone(normalizeOpening(item.opening)),
              wallA: [...facade.a] as Point,
              wallB: [...facade.b] as Point,
            };
          }
        } else {
          const { index: wallIndex, annex } = this.parseEditIndex(edit.dataset.index);
          const wall = (annex ? this.draft.annexPartitions : this.floorData(floor).partitions)[wallIndex];
          if (!wall?.door) return;
          this.selection = { kind: "door", index: wallIndex, floor, annex };
          if (kind === "door-handle") {
            this.drag = {
              type: "door-handle",
              index: wallIndex,
              annex,
              exterior: false,
              end: (edit.dataset.end as "start" | "end") ?? "start",
              origOpening: structuredClone(normalizeOpening(wall.door)),
              wallA: [...wall.a] as Point,
              wallB: [...wall.b] as Point,
            };
          } else {
            this.drag = {
              type: "door",
              index: wallIndex,
              annex,
              exterior: false,
              startOffset: wall.door.offset,
              startX: x,
              startZ: z,
              origOpening: structuredClone(normalizeOpening(wall.door)),
              wallA: [...wall.a] as Point,
              wallB: [...wall.b] as Point,
            };
          }
        }
      } else if (kind === "portico") {
        this.selection = { kind: "portico" };
        const edge = Math.abs(x - (this.draft.portico.x + this.draft.portico.w)) < 350
          ? "resize-e"
          : Math.abs(x - this.draft.portico.x) < 350
            ? "resize-w"
            : "move";
        this.drag = {
          type: "portico",
          startX: x,
          origX: this.draft.portico.x,
          origW: this.draft.portico.w,
          mode: edge,
        };
      } else if (kind === "stair") {
        this.selection = { kind: "stair" };
        this.drag = {
          type: "stair",
          startX: x,
          startZ: z,
          origRoom: structuredClone(this.draft.stairLayout.room),
          origX: this.draft.stairLayout.x,
          origZ: this.draft.stairLayout.z,
          origHole: structuredClone(this.draft.stairLayout.hole),
        };
      } else if (kind === "stair-handle") {
        this.selection = { kind: "stair" };
        const s = this.draft.stairLayout;
        this.drag = {
          type: "stair-handle",
          corner: edit.dataset.corner!,
          startX: x,
          startZ: z,
          origRoom: structuredClone(s.room),
          origX: s.x,
          origZ: s.z,
          origHole: structuredClone(s.hole),
          origFlight: s.flight,
          origTread: s.tread,
        };
      } else {
        return;
      }

      // 拖拽期间 SVG 会整页重绘，监听挂在 window 上以免 pointerup 丢失。
      this.dragStartKey = this.contentKey();
      attachWindowDrag();
      this.host.redraw();
    };

    const onPointerMove = (event: PointerEvent) => {
      if (!this.drag) return;
      const liveSvg = this.currentSvg(svg);
      if (!liveSvg) return;
      const { x, z } = this.clientToMeter(liveSvg, event.clientX, event.clientY);
      const floor = this.selectionFloor();

      if (this.drag.type === "living-void") {
        const drag = this.drag, original = drag.orig;
        const cornerX = original.x + (drag.corner?.includes("e") ? original.w : 0);
        const cornerZ = original.z + (drag.corner?.includes("s") ? original.d : 0);
        const box = drag.corner
          ? resizeRoomFromCorner(original, drag.corner, cornerX + x - drag.startX, cornerZ + z - drag.startZ, 1000)
          : { ...voidBox(original), x: snapMeter(original.x + x - drag.startX), z: snapMeter(original.z + z - drag.startZ) };
        if (this.magnetActive(event)) {
          const body = this.planBody(1, false), source = livingVoidSource(this.draft);
          const xs = [body.x, body.x + body.w, ...(source ? [source.x, source.x + source.w] : [])];
          const zs = [body.z, body.z + body.d, ...(source ? [source.z, source.z + source.d] : [])];
          if (drag.corner) {
            const east = drag.corner.includes("e"), south = drag.corner.includes("s");
            const cx = east ? box.x + box.w : box.x, cz = south ? box.z + box.d : box.z;
            Object.assign(box, resizeRoomFromCorner(original, drag.corner, nearestAnchor(cx, xs, 120) ?? cx, nearestAnchor(cz, zs, 120) ?? cz, 1000));
          }
        }
        // 使用拖动起点作比较，避免逐帧扩大历史套叠容差。
        drag.blocked = livingVoidConflict(this.draft, box, original);
        if (!drag.blocked) setLivingVoid(this.draft, { ...original, ...box, mode: sameVoidBox(box, original) ? original.mode : "custom" });
        this.host.redraw();
      } else if (this.drag.type === "group-move") {
        const drag = this.drag;
        const previousFurniture = drag.items.map(item => item.kind === "furniture"
          ? { ...this.furnitureList(floor, item.annex)[item.index]! } : null);
        const dx = x - drag.startX;
        const dz = z - drag.startZ;
        this.dragGuides = null;
        for (const item of drag.items) {
          if (item.kind === "furniture") {
            const furn = this.furnitureList(floor, item.annex)[item.index];
            if (!furn) continue;
            furn.x = snapMeter(item.orig.x + dx);
            furn.z = snapMeter(item.orig.z + dz);
          } else {
            const found = this.findRoomRef(item.id, floor, item.annex);
            if (!found) continue;
            const room = found.room;
            if (room.kind === "void" || room.kind === "stair") continue;
            const clamped = this.roomTranslation(item.orig, item.orig.x + dx, item.orig.z + dz, floor, item.annex);
            this.translateRoom(room, item.orig, clamped.x - item.orig.x, clamped.z - item.orig.z);
          }
        }
        // 单件家具：贴墙内皮／净空角；接近中线出引导并吸居中。Shift 暂关。
        if (this.magnetActive(event) && drag.items.length === 1 && drag.items[0]!.kind === "furniture") {
          const only = drag.items[0]!;
          const furn = this.furnitureList(floor, only.annex)[only.index];
          if (furn) {
            const ctx = this.furnitureMagnetContext(floor, only.annex);
            const room = findRoomContaining(furn, ctx.rooms);
            const guides = snapFurnitureDuringDrag(furn, ctx.xs, ctx.zs, {
              corners: ctx.corners,
              room,
              floorIndex: floor,
              partitions: ctx.partitions,
              furniture: ctx.furniture,
              excludeFurnitureIndex: only.index,
              allowCenter: true,
              collisionWalls: ctx.collisionWalls,
              previous: previousFurniture[0] ?? only.orig,
            });
            this.setDragGuides(furn.x, furn.z, guides.guideXs, guides.guideZs);
          }
        } else if (this.magnetActive(event) && drag.items.every(item => item.kind === "furniture")) {
          // 多件一起拖仍保持相对位置；任一件撞墙／未选家具时整组停在上一有效位置。
          const moved = drag.items.map(item => item.kind === "furniture" ? this.furnitureList(floor, item.annex)[item.index]! : null);
          const selected = new Set(moved);
          const clear = drag.items.every((item, i) => {
            if (item.kind !== "furniture" || !moved[i]) return true;
            const ctx = this.furnitureMagnetContext(floor, item.annex);
            return furniturePositionIsClear(moved[i]!, ctx.collisionWalls, ctx.furniture.filter(peer => !selected.has(peer)));
          });
          if (!clear) moved.forEach((f, i) => {
            const previous = previousFurniture[i];
            if (f && previous) { f.x = previous.x; f.z = previous.z; }
          });
        } else if (this.magnetActive(event) && drag.items.length === 1 && drag.items[0]!.kind === "room") {
          const only = drag.items[0]!;
          const found = this.findRoomRef(only.id, floor, only.annex);
          if (found) {
            const before = { x: found.room.x, z: found.room.z };
            this.snapRoomEdges(found.room, floor, 150);
            if (found.room.x !== before.x || found.room.z !== before.z) {
              this.setDragGuides(found.room.x + found.room.w / 2, found.room.z + found.room.d / 2, [found.room.x, found.room.x + found.room.w], [found.room.z, found.room.z + found.room.d]);
            }
          }
        }
        // 房内家具按房间最终位移（含磁吸）从拖始快照对齐；墙体不随房间移动。
        for (const item of drag.items) {
          if (item.kind !== "room") continue;
          const found = this.findRoomRef(item.id, floor, item.annex);
          if (!found) continue;
          const rdx = found.room.x - item.orig.x;
          const rdz = found.room.z - item.orig.z;
          const rooms = item.annex ? drag.annexRoomsOrig : drag.roomsOrig;
          const furn = item.annex ? this.draft.annexFurniture : this.floorData(floor).furniture;
          const furnOrig = item.annex ? drag.annexFurnitureOrig : drag.furnitureOrig;
          const skip = new Set(
            drag.items
              .filter((it): it is Extract<GroupMoveItem, { kind: "furniture" }> =>
                it.kind === "furniture" && it.annex === item.annex,
              )
              .map((it) => it.index),
          );
          translateFurnitureInsideRoom(item.orig, rdx, rdz, furn, furnOrig, rooms, skip);
        }
        this.validateGroupRoomMove(floor, drag);
        this.host.redraw();
      } else if (this.drag.type === "room-handle") {
        const drag = this.drag;
        const found = this.findRoomRef(drag.id, floor, drag.annex);
        if (!found) return;
        const room = found.room;
        if ((drag.orig.outline?.length ?? 0) > 4 || room.kind === "void" || room.kind === "stair") return;
        const next = resizeRoomFromCorner(drag.orig, drag.corner, x, z);
        const walls = drag.annex ? this.draft.annexPartitions : this.floorData(floor).partitions;
        const rooms = this.roomList(floor, drag.annex);
        walls.forEach((w,i) => restoreRecord(w, drag.partitionsOrig[i]!));
        rooms.forEach((r,i) => restoreRecord(r, drag.roomsOrig[i]!));
        const bounded = clampRoomToEnvelope({ ...drag.orig, ...next }, this.planBody(floor, drag.annex), 0);
        const result = syncInteriorWallsToRoom(drag.orig, bounded, walls, rooms, this.planBody(floor, drag.annex));
        if (result.ok) {
          Object.assign(room, bounded);
          room.label = [room.x + room.w/2, room.z + room.d/2];
          delete room.outline;
          this.syncRoomBoundaries(floor, drag.annex, drag.partitionsOrig, drag.roomsOrig, false);
        }
        this.host.redraw();
      } else if (this.drag.type === "furniture-handle") {
        const drag = this.drag;
        const item = this.furnitureList(floor, drag.annex)[drag.index];
        if (!item) return;
        const o = drag.orig;
        const next = resizeFurnitureFromCorner(o, drag.corner, x, z, 300, {
          dlx: drag.grabDlx,
          dlz: drag.grabDlz,
        });
        item.w = next.w;
        item.d = next.d;
        item.x = next.x;
        item.z = next.z;
        item.rotation = o.rotation;
        this.anchorFurnitureResize(item, o, floor, drag.annex);
        this.host.redraw();
      } else if (this.drag.type === "furniture-rotate") {
        const drag = this.drag;
        const item = this.furnitureList(floor, drag.annex)[drag.index];
        if (!item) return;
        const angle = Math.atan2(z - drag.orig.z, x - drag.orig.x);
        let next = drag.origRotation + (angle - drag.startAngle);
        if (!event.shiftKey) next = snapRotation(next, 15);
        else next = normalizeRotation(next);
        item.rotation = next;
        item.x = drag.orig.x;
        item.z = drag.orig.z;
        this.anchorFurnitureResize(item, drag.orig, floor, drag.annex);
        this.host.redraw();
      } else if (this.drag.type === "wall") {
        const walls = this.drag.annex ? this.draft.annexPartitions : this.floorData(floor).partitions;
        const wall = walls[this.drag.index];
        if (!wall) return;
        const wallDrag = this.drag;
        walls.forEach((w, i) => restoreRecord(w, wallDrag.wallsOrig[i]!));
        this.roomList(floor, wallDrag.annex).forEach((r, i) => restoreRecord(r, wallDrag.roomsOrig[i]!));
        // 隔墙始终水平／竖直：平移只走垂直于墙的方向，拉端点只沿原轴向伸缩。
        const axis = wallAxis(this.drag.orig);
        this.dragGuides = null;
        if (this.drag.end === "move") {
          let dx = x - this.drag.startX;
          let dz = z - this.drag.startZ;
          if (axis === "h") dx = 0;
          else dz = 0;
          wall.a = [snapMeter(this.drag.orig.a[0] + dx), snapMeter(this.drag.orig.a[1] + dz)];
          wall.b = [snapMeter(this.drag.orig.b[0] + dx), snapMeter(this.drag.orig.b[1] + dz)];
          forceOrthoWall(wall);
        } else {
          const fixed = this.drag.end === "a" ? this.drag.orig.b : this.drag.orig.a;
          const other: Point =
            axis === "h" ? [snapMeter(x), fixed[1]] : [fixed[0], snapMeter(z)];
          if (Math.hypot(other[0] - fixed[0], other[1] - fixed[1]) < 300) {
            this.host.redraw();
            return;
          }
          if (this.drag.end === "a") {
            wall.a = other;
            wall.b = [...fixed] as Point;
          } else {
            wall.a = [...fixed] as Point;
            wall.b = other;
          }
          forceOrthoWall(wall);
        }

        let alignment: WallLineAlignment | undefined;
        const moved = wall.a.some((value, i) => value !== wallDrag.orig.a[i]) || wall.b.some((value, i) => value !== wallDrag.orig.b[i]);
        if (moved && this.magnetActive(event)) {
          const guides = snapWallDuringDrag(
            wall,
            this.drag.end,
            this.wallMagnetCandidates(floor, this.drag.index, this.drag.annex),
            { xs: [], zs: [] },
          );

          if (this.drag.end === "move" && (guides.guideXs.length || guides.guideZs.length)) {
            alignment = { wallIndex: this.drag.index, target: wallLinePosition(wall) };
          }

          const midX = (wall.a[0] + wall.b[0]) / 2;
          const midZ = (wall.a[1] + wall.b[1]) / 2;
          this.setDragGuides(midX, midZ, guides.guideXs, guides.guideZs);
        }
        if (!this.finishWallEdit(floor, this.drag.annex, this.drag.wallsOrig, [this.drag.index], this.drag.roomsOrig, false, alignment)) this.dragGuides = null;
        this.host.redraw();
      } else if (this.drag.type === "door") {
        const drag = this.drag;
        const opening = this.getOpeningRef(drag.index, drag.annex, drag.exterior);
        if (!opening) return;
        const len = Math.hypot(drag.wallB[0] - drag.wallA[0], drag.wallB[1] - drag.wallA[1]) || 1;
        const ux = (drag.wallB[0] - drag.wallA[0]) / len;
        const uz = (drag.wallB[1] - drag.wallA[1]) / len;
        const along = (x - drag.startX) * ux + (z - drag.startZ) * uz;
        opening.offset = snapMeter(Math.min(len - opening.width, Math.max(0, drag.startOffset + along)));
        this.host.redraw();
      } else if (this.drag.type === "door-handle") {
        const drag = this.drag;
        const opening = this.getOpeningRef(drag.index, drag.annex, drag.exterior);
        if (!opening) return;
        const len = Math.hypot(drag.wallB[0] - drag.wallA[0], drag.wallB[1] - drag.wallA[1]) || 1;
        const along = alongWall(drag.wallA, drag.wallB, x, z);
        const o = drag.origOpening;
        if (drag.end === "start") {
          const end = o.offset + o.width;
          const next = snapMeter(Math.max(0, Math.min(end - 300, along)));
          opening.offset = next;
          opening.width = snapMeter(end - next);
        } else {
          const next = snapMeter(Math.max(o.offset + 300, Math.min(len, along)));
          opening.offset = o.offset;
          opening.width = snapMeter(next - o.offset);
        }
        this.host.redraw();
      } else if (this.drag.type === "portico") {
        const dx = x - this.drag.startX;
        if (this.drag.mode === "move") {
          this.draft.portico.x = snapMeter(this.drag.origX + dx);
        } else if (this.drag.mode === "resize-e") {
          this.draft.portico.w = Math.max(2400, snapMeter(this.drag.origW + dx));
        } else {
          const nextX = snapMeter(this.drag.origX + dx);
          const nextW = Math.max(2400, snapMeter(this.drag.origW - dx));
          this.draft.portico.x = nextX;
          this.draft.portico.w = nextW;
        }
        this.host.redraw();
      } else if (this.drag.type === "stair") {
        const dx = x - this.drag.startX;
        const dz = z - this.drag.startZ;
        const room = this.draft.stairLayout.room;
        room.x = snapMeter(this.drag.origRoom.x + dx);
        room.z = snapMeter(this.drag.origRoom.z + dz);
        this.draft.stairLayout.x = snapMeter(this.drag.origX + dx);
        this.draft.stairLayout.z = snapMeter(this.drag.origZ + dz);
        this.draft.stairLayout.hole.x = snapMeter(this.drag.origHole.x + dx);
        this.draft.stairLayout.hole.z = snapMeter(this.drag.origHole.z + dz);
        this.syncStairRooms();
        // 拖移中也贴附近墙体内侧（与房间一致；松手再吸一次作兜底）
        if (this.magnetActive(event) && this.snapStairEdges(150)) {
          this.setDragGuides(
            room.x + room.w / 2,
            room.z + room.d / 2,
            [room.x, room.x + room.w],
            [room.z, room.z + room.d],
          );
        }
        this.host.redraw();
      } else if (this.drag.type === "stair-handle") {
        const drag = this.drag;
        const o = drag.origRoom;
        const previous = structuredClone(this.draft.stairLayout);
        const room = this.draft.stairLayout.room;
        // 选框贴踏步包络，定位框可能仍含墙厚；保留抓取偏移，避免起拖跳到鼠标。
        const cornerX = o.x + (drag.corner.includes("e") ? o.w : 0);
        const cornerZ = o.z + (drag.corner.includes("s") ? o.d : 0);
        const next = resizeRoomFromCorner(o, drag.corner, cornerX + x - drag.startX, cornerZ + z - drag.startZ, 2400);
        room.x = next.x;
        room.z = next.z;
        room.w = next.w;
        room.d = next.d;
        if (!this.anchorStairResize(o)) restoreRecord(this.draft.stairLayout, previous);
        this.syncStairRooms();
        this.host.redraw();
      }
    };

    const onPointerUp = (event: PointerEvent) => {
      if (!this.drag) {
        detachWindowDrag();
        return;
      }
      const ended = this.drag;
      const floorNow = this.selectionFloor();
      this.drag = null;
      this.dragGuides = null;
      detachWindowDrag();
      const changedDuringDrag = this.contentKey() !== this.dragStartKey;
      if (ended.type === "living-void" && ended.blocked) this.host.toast(ended.blocked);
      // 房间拖移：磁吸开启时可采纳分区；尺寸拉角按墙体事务同步。
      if (changedDuringDrag && ended.type === "room-handle") {
        const found = this.findRoomRef(ended.id, floorNow, ended.annex);
        if (found) this.syncRoomBoundaries(floorNow, ended.annex, ended.partitionsOrig, ended.roomsOrig);
      } else if (changedDuringDrag && ended.type === "group-move") {
        for (const item of ended.items) {
          if (item.kind === "room") {
            const found = this.findRoomRef(item.id, floorNow, item.annex);
            if (found) {
              if (this.magnetActive(event)) this.snapRoomEdges(found.room, floorNow);
              // 磁吸开启才采纳分区，关闭或Shift时保持手动轮廓
              if (this.magnetActive(event) && this.tryFillRoomToRegion(found.room, floorNow, !!item.annex)) {
                this.host.toast("房间已撑满围合区");
              }
              const rdx = found.room.x - item.orig.x;
              const rdz = found.room.z - item.orig.z;
              const rooms = item.annex ? ended.annexRoomsOrig : ended.roomsOrig;
              const furn = item.annex ? this.draft.annexFurniture : this.floorData(floorNow).furniture;
              const furnOrig = item.annex ? ended.annexFurnitureOrig : ended.furnitureOrig;
              const skip = new Set(
                ended.items
                  .filter((it): it is Extract<GroupMoveItem, { kind: "furniture" }> =>
                    it.kind === "furniture" && it.annex === item.annex,
                  )
                  .map((it) => it.index),
              );
              translateFurnitureInsideRoom(item.orig, rdx, rdz, furn, furnOrig, rooms, skip);
            }
          } else {
            this.clearFurnitureFromWalls(floorNow, item.annex, item.index);
          }
        }
        this.validateGroupRoomMove(floorNow, ended, true);
      } else if (changedDuringDrag && (ended.type === "furniture-handle" || ended.type === "furniture-rotate")) {
        this.clearFurnitureFromWalls(floorNow, ended.annex, ended.index);
      } else if (changedDuringDrag && ended.type === "wall") {
        const walls = ended.annex ? this.draft.annexPartitions : this.floorData(floorNow).partitions;
        const wall = walls[ended.index];
        if (wall) {
          this.afterWallsChanged(floorNow, !!ended.annex, wall);
        }
      } else if (
        changedDuringDrag &&
        (ended.type === "stair" || ended.type === "stair-handle") &&
        this.magnetActive(event)
      ) {
        if (this.snapStairEdges(ended.type === "stair-handle" ? 200 : 150)) {
          this.host.toast("楼梯间已贴附近墙体内侧");
        }
      }
      // 仅点选、未真正改几何时不入撤销栈（否则点一次撤销像没反应）。
      if (this.contentKey() !== this.dragStartKey) this.commit();
      else this.host.redraw();
    };

    svg.addEventListener("pointerdown", onPointerDown);
    if (this.wallDraft && (svg.dataset.planBuilding === "all" || (svg.dataset.planBuilding ?? "main") === this.activePlanBuilding)) {
      this.attachWallPreview();
      this.paintDrawGuide(svg);
    }

    return () => {
      svg.removeEventListener("pointerdown", onPointerDown);
      // 拖拽／画墙预览挂在 window，重绘 unbind 时勿摘掉。
      if (!this.drag) detachWindowDrag();
    };
  }

  /** 只取同栋建筑的其它墙；自身旧坐标及另一栋楼不能作为对齐目标。 */
  private wallMagnetCandidates(floor: number, index: number, annex: boolean): WallContactTarget[] {
    return this.wallAlignCandidates(floor, index, annex);
  }

  /** 房内净空及整层实体墙面，未成房区域也按真实墙厚避让。 */
  private furnitureMagnetContext(floor: number, annex = false) {
    const { xs, zs } = this.roomSnapAxes(floor);
    const roomPartitions = annex
      ? this.draft.annexPartitions
      : this.floorData(floor).partitions;
    const partitions = [
      ...this.floorData(floor).partitions,
      ...(floor === 0 ? this.draft.annexPartitions : []),
    ];
    for (const facade of facades(floor)) {
      partitions.push({ a: [...facade.a] as Point, b: [...facade.b] as Point, role: "bearing" });
    }
    if (floor === 0) for (const facade of facades(3)) {
      partitions.push({ a: [...facade.a] as Point, b: [...facade.b] as Point, role: "bearing" });
    }
    const rooms = annex
      ? this.draft.annexRooms
      : floor === 0
        ? [...this.floorData(0).rooms, ...this.draft.annexRooms]
        : this.floorData(floor).rooms;
    const furniture = this.furnitureList(floor, annex);
    const bounds =
      floor === 0
        ? [
            {
              x0: site.annex.x,
              x1: site.annex.x + site.annex.w,
              z0: site.annex.z,
              z1: site.annex.z + site.annex.d,
            },
            {
              x0: site.main.x,
              x1: site.main.x + site.main.w,
              z0: site.main.z,
              z1: site.main.z + site.main.d,
            },
          ]
        : [
            {
              x0: site.main.x,
              x1: site.main.x + site.main.w,
              z0: this.floorData(floor).front,
              z1: site.main.z + site.main.d,
            },
          ];
    const corners = collectCornerSnapPoints({ partitions, rooms, bounds });
    return {
      xs,
      zs,
      corners,
      rooms,
      partitions: roomPartitions,
      collisionWalls: partitions,
      furniture,
    };
  }

  private setDragGuides(ax: number, az: number, xs: number[], zs: number[]) {
    if (!xs.length && !zs.length) {
      this.dragGuides = null;
      return;
    }
    this.dragGuides = { ax, az, xs, zs };
  }

  /** 房间框沿用外皮口径，不吸到外墙中线；主辅楼分开收集，避免隔空吸附。 */
  private roomSnapAxes(floor: number, excludeRoomId?: string, forRoom?: Room) {
    const isAnnex = floor === 0 && (
      (forRoom && this.draft.annexRooms.some((r) => r.id === forRoom.id)) ||
      (excludeRoomId != null && this.draft.annexRooms.some((r) => r.id === excludeRoomId))
    );
    const bodies = excludeRoomId || forRoom
      ? [isAnnex ? site.annex : { ...site.main, z: this.floorData(floor).front, d: site.main.z + site.main.d - this.floorData(floor).front }]
      : [
          { ...site.main, z: this.floorData(floor).front, d: site.main.z + site.main.d - this.floorData(floor).front },
          ...(floor === 0 ? [site.annex] : []),
        ];
    const partitions = excludeRoomId || forRoom
      ? isAnnex ? this.draft.annexPartitions : this.floorData(floor).partitions
      : [...this.floorData(floor).partitions, ...(floor === 0 ? this.draft.annexPartitions : [])];
    const rooms = excludeRoomId || forRoom
      ? isAnnex ? this.draft.annexRooms : this.floorData(floor).rooms
      : [...this.floorData(floor).rooms, ...(floor === 0 ? this.draft.annexRooms : [])];
    return collectRoomSnapAxes({
      partitions, rooms, excludeRoomId, forRoom,
      bounds: bodies.map((b) => ({ x0: b.x, x1: b.x + b.w, z0: b.z, z1: b.z + b.d })),
    });
  }

  /** 只在鼠标附近贴墙体内侧，不能松手后跨数米移动整间房，也不能吸到墙中／外侧。 */
  private snapRoomEdges(room: Room, floor: number, maxGap = 150) {
    if ((room.outline?.length ?? 0) > 4 || room.kind === "void" || room.kind === "stair") return false;
    const before = { x: room.x, z: room.z };
    const annex = this.draft.annexRooms.some((r) => r.id === room.id);
    const partitions = annex ? this.draft.annexPartitions : this.floorData(floor).partitions;
    const { xs, zs } = this.roomSnapAxes(floor, room.id, room);
    const original = structuredClone(room);
    snapRoomToNearestWalls(room, xs, zs, maxGap, partitions);
    this.translateRoom(room, original, room.x - before.x, room.z - before.z);
    return room.x !== before.x || room.z !== before.z;
  }

  /**
   * 房间边若已靠近楼体外皮却差几毫米／十来毫米，吸到外皮精确坐标并推内墙。
   * 避免面板宽 3900、外圈标线却是 3888。
   */
  private healRoomEnvelope(room: Room, floor: number, annex: boolean): boolean {
    const body = annex
      ? site.annex
      : {
          ...site.main,
          z: this.floorData(floor).front,
          d: site.main.z + site.main.d - this.floorData(floor).front,
        };
    const rooms = annex ? this.draft.annexRooms : this.floorData(floor).rooms;
    const walls = annex ? this.draft.annexPartitions : this.floorData(floor).partitions;
    const roomOrig = {
      ...room,
      label: room.label ? ([...room.label] as [number, number]) : undefined,
    };
    const clamped = clampRoomToEnvelope(room, body);
    if (
      Math.abs(clamped.x - room.x) < 0.5 &&
      Math.abs(clamped.z - room.z) < 0.5 &&
      Math.abs(clamped.w - room.w) < 0.5 &&
      Math.abs(clamped.d - room.d) < 0.5
    ) {
      return false;
    }
    if (!syncInteriorWallsToRoom(roomOrig, clamped, walls, rooms, body).ok) return false;
    room.x = clamped.x;
    room.z = clamped.z;
    room.w = clamped.w;
    room.d = clamped.d;
    room.label = [room.x + room.w / 2, room.z + room.d / 2];
    return true;
  }

  /**
   * 楼梯间框吸附到附近墙体内侧（与房间同一套内侧轴），并带着踏步／洞口整体平移。
   * 返回是否发生了位移。
   */
  private snapStairEdges(maxGap = 150): boolean {
    const s = this.draft.stairLayout;
    const room = s.room;
    const before = { x: room.x, z: room.z, sx: s.x, sz: s.z, hx: s.hole.x, hz: s.hole.z };
    const floor = this.host.getFloor();
    const partitions = this.floorData(floor).partitions;
    const { xs, zs } = this.roomSnapAxes(floor, undefined, room as Room);
    snapRoomToNearestWalls(room as Room, xs, zs, maxGap, partitions);
    const dx = room.x - before.x;
    const dz = room.z - before.z;
    if (Math.abs(dx) < 0.5 && Math.abs(dz) < 0.5) return false;
    s.x = snapMeter(before.sx + dx);
    s.z = snapMeter(before.sz + dz);
    s.hole.x = snapMeter(before.hx + dx);
    s.hole.z = snapMeter(before.hz + dz);
    this.syncStairRooms();
    return true;
  }

  private anchorFurnitureResize(item: Furniture, original: Furniture, floor: number, annex: boolean): boolean {
    const bounds = (f: Furniture) => {
      const b = furnitureWorldBounds(f);
      return { x: b.x0, z: b.z0, w: b.x1 - b.x0, d: b.z1 - b.z0 };
    };
    const body = this.planBody(floor, annex), inset = construction.outsideWall + 20;
    const next = bounds(item);
    const anchored = anchorResizedBox(bounds(original), next,
      { x: body.x + inset, z: body.z + inset, w: body.w - 2 * inset, d: body.d - 2 * inset },
      annex ? this.draft.annexPartitions : this.floorData(floor).partitions,
      { gap: this.magnetSnap ? 120 : 1, finish: 20 });
    if (!anchored) { restoreRecord(item, original); return false; }
    item.x = snapMeter(item.x + anchored.x - next.x);
    item.z = snapMeter(item.z + anchored.z - next.z);
    return true;
  }

  private anchorStairResize(original: LayoutDraft["stairLayout"]["room"]): boolean {
    const s = this.draft.stairLayout;
    const front = Math.max(...this.draft.floors.map(f => f.front));
    const anchored = anchorResizedBox(original, s.room,
      { ...site.main, z: front, d: site.main.z + site.main.d - front },
      this.draft.floors.flatMap(f => f.partitions), { gap: this.magnetSnap ? 150 : 1, wallLines: true });
    if (!anchored) return false;
    Object.assign(s.room, anchored);
    return true;
  }

  updateSelectedShowerOption(field: "showerShape" | "showerOpening", value: string) {
    const sel = this.selection;
    if (sel?.kind !== "furniture") return;
    const item = this.furnitureList(sel.floor, !!sel.annex)[sel.index];
    if (!item || !isShower(item)) return;
    if (field === "showerShape") {
      if (!Object.hasOwn(showerShapes, value)) return;
      item.showerShape = value as NonNullable<Furniture["showerShape"]>;
    } else {
      const amount = Number(value);
      if (!Number.isFinite(amount) || amount < 0 || amount > 100) return;
      item.showerOpening = amount;
    }
    return this.commit();
  }

  updateSelectedShowerDoorSide(value: string) {
    const sel = this.selection;
    if (sel?.kind !== "furniture" || !["front", "left", "right"].includes(value)) return;
    const item = this.furnitureList(sel.floor, !!sel.annex)[sel.index];
    if (!item || (item.kind !== "shower" && item.kind !== "fp-shower")) return;
    if ((item.showerDoorSide ?? "front") === value) return;
    item.showerDoorSide = value as NonNullable<Furniture["showerDoorSide"]>;
    this.commit();
  }

  updateSelectedRailingStyle(value: string) {
    if (!isRailingStyle(value) || this.selections.length !== 1) return;
    const sel = this.selection;
    let kind: "stair" | "living";
    if (sel?.kind === "stair") kind = "stair";
    else if (sel?.kind === "room" && sel.floor === 1 && !sel.annex && this.findRoomRef(sel.id, 1, false)?.room.kind === "void") kind = "living";
    else return;
    const target = kind === "stair" ? this.draft.stairLayout : this.draft.livingVoid;
    const style = canonicalRailingStyle(value);
    if (resolvedRailingStyle(target.railingStyle, kind) === style) return;
    target.railingStyle = style;
    return this.commit();
  }

  updateLivingVoidField(field: string, value: string) {
    const sel = this.selection;
    if (sel?.kind !== "room" || sel.floor !== 1 || sel.annex || this.findRoomRef(sel.id, 1, false)?.room.kind !== "void") return;
    const current = this.draft.livingVoid;
    if (field === "mode" && value === "custom") {
      current.mode = "custom";
      return this.commit();
    }
    if (field !== "source" && !(field === "mode" && value === "follow")) return;
    const source = field === "source" ? this.draft.floors[0]!.rooms.find(room => room.id === value) : livingVoidSource(this.draft);
    if (!source || source.kind === "stair" || source.kind === "void" || (source.outline?.length ?? 0) > 4) {
      this.host.toast("请先选择一楼的矩形客厅房间"); this.host.redraw(); return;
    }
    const conflict = livingVoidConflict(this.draft, source);
    if (conflict) { this.host.toast(conflict); this.host.redraw(); return; }
    setLivingVoid(this.draft, { ...current, ...voidBox(source), mode: "follow", sourceRoomId: source.id });
    return this.commit();
  }

  updateSelectedNumber(field: string, value: number) {
    if (!Number.isFinite(value)) return;
    const floor = this.selectionFloor();
    const sel = this.selection;
    if (!sel) return;
    if (sel.kind === "room") {
      const found = this.findRoomRef(sel.id, floor, !!sel.annex);
      if (!found) return;
      const room = found.room;
      if (field === "x" || field === "z" || field === "w" || field === "d") {
        if (room.kind === "void" && floor === 1 && !found.annex) {
          const original = this.draft.livingVoid;
          const box = { ...voidBox(original), [field]: snapMeter(value) };
          // 保留贴外墙的一边，适用于主辅楼换位后的东侧挑空。
          if (field === "w" && Math.abs(original.x + original.w - site.main.x - site.main.w) < 1) box.x = original.x + original.w - box.w;
          if (field === "d" && Math.abs(original.z + original.d - site.main.z - site.main.d) < 1) box.z = original.z + original.d - box.d;
          const conflict = livingVoidConflict(this.draft, box);
          if (conflict) { this.host.toast(conflict); this.host.redraw(); return; }
          setLivingVoid(this.draft, { ...original, ...box, mode: "custom" });
          return this.commit();
        }
        const next = field === "w" || field === "d" ? Math.max(800, value) : value;
        if (room.kind === "void" || room.kind === "stair") {
          this.host.toast("挑空与楼梯请通过对应模型参数调整，保持各层洞口一致");
          return;
        }
        const original = structuredClone(room);
        const body = this.planBody(floor, found.annex);
        if (field === "x" || field === "z") {
          const bounded = this.roomTranslation(original, field === "x" ? next : room.x, field === "z" ? next : room.z, floor, found.annex);
          const furniture = this.furnitureList(floor, found.annex);
          const furnitureOrig = structuredClone(furniture);
          const roomsOrig = structuredClone(this.roomList(floor, found.annex));
          this.translateRoom(room, original, bounded.x-original.x, bounded.z-original.z);
          const protection = validateProtectedRoomOverlaps(roomsOrig, this.roomList(floor, found.annex));
          if (!protection.ok) {
            restoreRecord(room, original);
            this.host.toast(protection.reason ?? "房间不能新增覆盖楼梯或挑空");
            this.host.redraw();
            return;
          }
          translateFurnitureInsideRoom(original, room.x-original.x, room.z-original.z, furniture, furnitureOrig, roomsOrig);
        } else {
          if ((room.outline?.length ?? 0) > 4) {
            this.host.toast("凹形房间请调整各段墙线；外包络宽深不能代表各边尺寸");
            return;
          }
          const rooms = this.roomList(floor, found.annex);
          const walls = found.annex ? this.draft.annexPartitions : this.floorData(floor).partitions;
          const wallsOrig = structuredClone(walls);
          const roomsOrig = structuredClone(rooms);
          const anchored = anchorRoomSizeAgainstEnvelope(room, field, next, body, this.magnetSnap ? 120 : 0);
          if (!this.magnetSnap) {
            // 无磁吸时不改无关轴坐标；仍保留恰好贴外墙时的锁边约束。
            if (field === "d") { anchored.x = original.x; anchored.w = original.w; }
            else { anchored.z = original.z; anchored.d = original.d; }
          }
          if (Math.abs(anchored[field] - snapMeter(next)) > 1) {
            this.host.toast("请求尺寸超出本层外墙包络，未修改");
            return;
          }
          const result = syncInteriorWallsToRoom(original, anchored, walls, rooms, body);
          if (!result.ok) { this.host.toast(result.reason ?? "房间尺寸与相邻边界冲突"); return; }
          Object.assign(room, anchored);
          delete room.outline;
          room.label = [room.x+room.w/2, room.z+room.d/2];
          if (!this.syncRoomBoundaries(floor, found.annex, wallsOrig, roomsOrig)) return;
          this.host.toast("已同步房间与相接墙线；尺寸为墙线控制尺寸");
        }
      }
    } else if (sel.kind === "furniture") {
      const item = this.furnitureList(floor, !!sel.annex)[sel.index];
      if (!item) return;
      const original = structuredClone(item);
      if (field === "mountHeight" && item.kind === "fp-hunan-shrine") {
        const height = (sel.annex ? site.annex.height : this.floorData(floor).height) - (floor === 0 ? site.entranceRise : 0);
        if (value < 0 || value + SHRINE_HEIGHT > height) {
          this.host.toast(`挂装底高须在0至${Math.max(0, height - SHRINE_HEIGHT)}之间，神龛不能超出本层净高`);
          this.host.redraw(); return;
        }
        item.mountHeight = snapMeter(value);
      }
      if (field === "x" || field === "z") item[field] = snapMeter(value);
      if (field === "w" || field === "d") {
        const next = Math.max(minimumFurnitureSize(item.kind)[field], snapMeter(value));
        if (isRoundFurniture(item.kind)) {
          item.w = next;
          item.d = next;
        } else {
          item[field] = next;
        }
        if (!this.anchorFurnitureResize(item, original, floor, !!sel.annex)) {
          this.host.toast("当前墙体之间放不下该家具尺寸，已保留原尺寸");
          this.host.redraw();
          return;
        }
      }
      if (field === "rotationDeg") item.rotation = degToRotation(value);
      if (field === "rotation") item.rotation = normalizeRotation(value);
      if ((field === "rotationDeg" || field === "rotation") && !this.anchorFurnitureResize(item, original, floor, !!sel.annex)) {
        this.host.toast("当前墙体之间放不下旋转后的家具，已保留原状态");
        this.host.redraw();
        return;
      }
    } else if (sel.kind === "door") {
      const opening = this.getOpeningRef(sel.index, !!sel.annex, !!sel.exterior);
      if (!opening) return;
      if (field === "windowHeight" || field === "windowSill") {
        const profile = this.selectedWindowProfile();
        if (!profile) return;
        const height = field === "windowHeight" ? snapMeter(value) : profile.height;
        const sill = field === "windowSill" ? snapMeter(value) : profile.sill;
        // 用候选尺寸重新识别挑空通高窗，避免新增普通窗被原单层高度锁死。
        // 共用实体派生规则，仍要求整段窗宽对应挑空、上下墙面对齐且无冲突洞口。
        let limits = profile;
        if (sel.exterior && profile.mode === "ordinary") {
          const candidate = exteriorWindowProfile({
            ...this.draft,
            exteriorOpenings: this.draft.exteriorOpenings.map(item => item.opening === profile.opening
              ? { ...item, opening: { ...item.opening, height, sill } } : item),
          }, sel.index);
          if (candidate?.mode === "continuous" && candidate.sourceIndex === sel.index) limits = { ...candidate, opening: profile.opening };
        }
        if (height < 200 || height > 20000 || sill < 0 || sill > limits.maxSill || sill + height > limits.maxTop) {
          const overFascia = !!limits.fasciaLimited && sill + height > limits.maxTop;
          this.host.toast(overFascia
            ? `窗顶不能高于飘檐下沿线（最高${formatMm(limits.maxTop)}）；已保留原尺寸`
            : `窗高至少200，窗台不得低于地面，窗顶不能超过${formatMm(limits.maxTop)}；已保留原尺寸`);
          this.host.redraw();
          return;
        }
        profile.opening.height = height;
        profile.opening.sill = sill;
        this.commit();
        return true;
      }
      const endpoints = this.getSelectedOpeningWall();
      if (!endpoints) return;
      const length = Math.hypot(endpoints.b[0]-endpoints.a[0], endpoints.b[1]-endpoints.a[1]);
      if (field === "offset") opening.offset = snapMeter(Math.max(0, Math.min(length-opening.width, value)));
      if (field === "width" || field === "length") {
        const width = snapMeter(Math.max(300, value));
        if (width > length) { this.host.toast("门窗洞口宽度不能大于所在墙段"); return; }
        opening.width = width;
        opening.offset = snapMeter(Math.max(0, Math.min(length-width, opening.offset)));
      }
    } else if (sel.kind === "wall") {
      const walls = sel.annex ? this.draft.annexPartitions : this.floorData(floor).partitions;
      const wall = walls[sel.index];
      if (!wall) return;
      if (field === "wallPosition" || field === "wallDistanceLow" || field === "wallDistanceHigh") {
        let position = snapMeter(value);
        if (field !== "wallPosition") {
          const side = field === "wallDistanceLow" ? "low" : "high";
          const reference = parallelWallDistances(wall, this.wallAlignCandidates(floor, sel.index, !!sel.annex))[side];
          if (!reference || value <= 0) {
            this.host.toast("请输入大于0的有效墙线距；同线请用对齐按钮");
            return;
          }
          position = snapMeter(reference.at + (side === "low" ? value : -value));
        }
        if (!this.moveSelectedWallTo(position)) return;
      }
      if (field === "length") {
        const originals = structuredClone(walls);
        const roomsOrig = structuredClone(this.roomList(floor, !!sel.annex));
        if (wall.door && value < wall.door.width) { this.host.toast("墙长不能小于门窗洞口宽度"); return; }
        setWallLength(wall, value, "center");
        const old = originals[sel.index]!;
        const horizontal = wallAxis(old) === "h";
        const box = (w: Wall) => ({ x: Math.min(w.a[0], w.b[0]), z: Math.min(w.a[1], w.b[1]), w: Math.abs(w.b[0] - w.a[0]), d: Math.abs(w.b[1] - w.a[1]) });
        const proposed = box(wall);
        const body = this.planBody(floor, !!sel.annex);
        const anchored = anchorResizedBox(box(old), proposed, body, originals.filter((_, i) => i !== sel.index),
          { gap: this.magnetSnap ? 150 : 1, wallLines: true });
        if (!anchored) {
          restoreRecord(wall, old);
          this.host.toast("当前墙体之间放不下该墙长，已保留原尺寸");
          this.host.redraw();
          return;
        }
        const axis = horizontal ? 0 : 1, delta = horizontal ? anchored.x - proposed.x : anchored.z - proposed.z;
        wall.a[axis] = snapMeter(wall.a[axis] + delta);
        wall.b[axis] = snapMeter(wall.b[axis] + delta);
        if (!this.finishWallEdit(floor, !!sel.annex, originals, [sel.index], roomsOrig)) return;
        this.afterWallsChanged(floor, !!sel.annex, wall);
      }
    } else if (sel.kind === "portico") {
      if (field === "x" || field === "w" || field === "projection") this.draft.portico[field] = snapMeter(value);
    } else if (sel.kind === "stair") {
      const s = this.draft.stairLayout;
      const original = structuredClone(s);
      const fitted = fitStairToRoom(s, this.draft.floors);
      if (s.model === "triple") {
        const beforeShape = stairShape(fitted);
        const specification = ["flight", "tread", "middleTread", "landing", "rise", "risers"].includes(field);
        if (specification) {
          // 从当前显示的净尺寸起调，不能用缩框前的旧规格计算增量。
          s.flight = Math.max(600, fitted.flight);
          s.tread = Math.max(150, Math.min(400, fitted.tread));
          s.middleTread = Math.max(150, Math.min(400, fitted.middleTread ?? fitted.tread));
          s.landing = Math.max(s.flight, fitted.landing);
          s.risers = fitted.risers;
        }
        if (field === "x" || field === "z") s.room[field] = snapMeter(s.room[field] + value - fitted[field]);
        if (field === "flight") { s.flight = Math.max(600, Math.min(2000, value)); s.landing = Math.max(s.landing, s.flight); }
        if (field === "tread") s.tread = Math.max(150, Math.min(400, value));
        if (field === "middleTread") s.middleTread = Math.max(150, Math.min(400, value));
        if (field === "landing") s.landing = Math.max(s.flight, Math.min(2000, value));
        if (field === "rise" || field === "risers") {
          const count = field === "rise" ? stairStoryHeight(this.draft.floors, floor) / Math.max(1, value) : value;
          s.risers = Math.max(12, Math.min(40, Math.round(count)));
        }
        const afterShape = stairShape(s);
        if (specification) {
          const dw = afterShape.footprint.w - beforeShape.footprint.w, dd = afterShape.footprint.d - beforeShape.footprint.d;
          s.room.w += dw; s.room.d += dd;
          s.room.x = snapMeter(s.room.x - dw / 2); s.room.z = snapMeter(s.room.z - dd / 2);
        }
        if (field === "roomW") s.room.w = Math.max(2400, snapMeter(value));
        if (field === "roomD") s.room.d = Math.max(2400, snapMeter(value));
        if (field !== "x" && field !== "z" && !this.anchorStairResize(original.room)) {
          restoreRecord(s, original); this.host.toast("当前墙体之间放不下该楼梯尺寸，已保留原尺寸"); this.host.redraw(); return;
        }
        this.syncStairRooms(); this.commit(); return true;
      }
      const resize = (axis: "w" | "d", target: number, factor: number, measured: "flight" | "tread") => {
        // 拉宽／收窄可能刚好脱离墙皮，不能只按编辑前的扣墙量换算一次。
        for (let i = 0; i < 4; i++) {
          const current = fitStairToRoom(s, this.draft.floors)[measured];
          if (Math.abs(target - current) < 0.5) break;
          const next = Math.max(1000, Math.min(10000, snapMeter(s.room[axis] + factor * (target - current))));
          if (next === s.room[axis]) break;
          const delta = next - s.room[axis];
          s.room[axis] = next;
          // 以梯间中心保持当前位置；后续 syncStairRooms 会带动踏步与楼板洞口。
          if (axis === "w") s.room.x = snapMeter(s.room.x - delta / 2);
          else s.room.z = snapMeter(s.room.z - delta / 2);
          if (!this.anchorStairResize(original.room)) break;
        }
      };
      if (field === "x" || field === "z") {
        // 起点是贴边排布的派生值；改坐标须移动整个梯间，不能把踏步单独挪出框。
        s.room[field] = snapMeter(s.room[field] + value - fitted[field]);
      }
      if (field === "flight") {
        const axis = s.axis === "z" ? "w" : "d";
        resize(axis, Math.max(600, Math.min(2000, value)), 2, "flight");
      }
      if (field === "gap") s.gap = Math.max(100, snapMeter(value));
      if (field === "tread") {
        const axis = s.axis === "z" ? "d" : "w";
        const shape = stairShape(fitted);
        const count = Math.max(shape.lowerTreads, shape.upperTreads);
        resize(axis, Math.max(150, Math.min(400, value)), count, "tread");
      }
      if (field === "rise" || field === "risers") {
        const count = field === "rise" ? stairStoryHeight(this.draft.floors, floor) / Math.max(1, value) : value;
        s.risers = Math.max(10, Math.min(40, Math.round(count)));
        // 改踢面数时保持当前踏面进深，沿上行轴扩展梯间以容纳实际踏步。
        const axis = s.axis === "z" ? "d" : "w";
        const after = Math.ceil(s.risers / 2) - 1;
        resize(axis, fitted.tread, after, "tread");
      }
      if (field === "landing") s.landing = Math.max(500, snapMeter(value));
      if (field === "roomW") s.room.w = Math.max(2400, snapMeter(value));
      if (field === "roomD") s.room.d = Math.max(2400, snapMeter(value));
      if (field !== "x" && field !== "z" && !this.anchorStairResize(original.room)) {
        restoreRecord(s, original);
        this.host.toast("当前墙体之间放不下该楼梯尺寸，已保留原尺寸");
        this.host.redraw();
        return;
      }
      this.syncStairRooms();
    }
    this.commit();
    return true;
  }

  /**
   * 换轴时以楼梯间中心为不动点对调宽／进深，再按新边界排布踏步和洞口。
   */
  setStairAxis(next: "x" | "z") {
    this.setStairDirection(next === "x" ? "east" : "south");
  }

  setStairDirection(next: "east" | "west" | "south" | "north") {
    if (this.selection?.kind !== "stair") return;
    const s = this.draft.stairLayout;
    const original = structuredClone(s);
    const axis = next === "east" || next === "west" ? "x" : "z";
    const direction = next === "east" || next === "south" ? "positive" : "negative";
    if (s.axis === axis && (s.direction ?? "positive") === direction) return;
    if (s.axis !== axis) {
      const room = s.room;
      const rcx = room.x + room.w / 2, rcz = room.z + room.d / 2;
      [room.w, room.d] = [room.d, room.w];
      room.x = snapMeter(rcx - room.w / 2);
      room.z = snapMeter(rcz - room.d / 2);
    }
    s.axis = axis;
    s.direction = direction;
    if (!this.anchorStairResize(original.room)) {
      restoreRecord(s, original);
      this.host.toast("当前墙体之间放不下换向后的楼梯，已保留原状态");
      this.host.redraw();
      return;
    }
    this.syncStairRooms();
    this.commit();
    const label = { east: "西→东", west: "东→西", south: "北→南", north: "南→北" }[next];
    this.host.toast(`楼梯下跑已改为${label}上行`);
  }

  setStairModel(model: "double" | "triple") {
    if (this.selection?.kind !== "stair" || (this.draft.stairLayout.model ?? "double") === model) return;
    const s = this.draft.stairLayout, original = structuredClone(s);
    Object.assign(s, stairModelDefaults(s, model, this.draft.floors));
    if (!this.anchorStairResize(original.room)) {
      restoreRecord(s, original); this.host.toast("当前墙体之间放不下该楼梯模型，请先调整楼梯位置或预留空间"); this.host.redraw(); return;
    }
    this.stairModel = model;
    this.syncStairRooms(); this.commit();
  }

  setStairLowerSide(side: "min" | "max") {
    if (this.selection?.kind !== "stair") return;
    this.draft.stairLayout.lowerSide = side;
    this.syncStairRooms();
    this.commit();
  }

  updateSelectedName(name: string) {
    const sel = this.selection;
    if (!sel) return;
    const next = name.slice(0, 40);
    if (sel.kind === "room") {
      const found = this.findRoomRef(sel.id, this.selectionFloor(), !!sel.annex);
      if (!found) return;
      found.room.name = next;
      this.commit();
      return;
    }
    if (sel.kind === "furniture") {
      const item = this.furnitureList(this.selectionFloor(), !!sel.annex)[sel.index];
      if (!item) return;
      item.label = next;
      this.commit();
    }
  }

  rotateSelectedFurniture(deltaDeg: number) {
    if (this.selection?.kind !== "furniture") return;
    const item = this.furnitureList(this.selectionFloor(), !!this.selection.annex)[this.selection.index];
    if (!item) return;
    const original = structuredClone(item);
    item.rotation = snapRotation((item.rotation ?? 0) + degToRotation(deltaDeg), 15);
    if (!this.anchorFurnitureResize(item, original, this.selectionFloor(), !!this.selection.annex)) {
      this.host.toast("当前墙体之间放不下旋转后的家具，已保留原状态");
      this.host.redraw();
      return;
    }
    this.commit();
  }

  /** 当前选中门窗所在墙段两端。 */
  getSelectedOpeningWall(): { a: Point; b: Point } | null {
    const sel = this.selection;
    if (!sel || sel.kind !== "door") return null;
    if (sel.exterior) {
      const item = this.draft.exteriorOpenings[sel.index];
      if (!item) return null;
      const facade = openingFacade(item.floor, item.facadeIndex, item.opening.offset + item.opening.width / 2);
      if (!facade) return null;
      return { a: [...facade.a] as Point, b: [...facade.b] as Point };
    }
    const data = this.draft.floors[sel.floor];
    const walls = sel.annex ? this.draft.annexPartitions : (data?.partitions ?? []);
    const wall = walls[sel.index];
    if (!wall) return null;
    return { a: [...wall.a] as Point, b: [...wall.b] as Point };
  }

  /**
   * 开间站点用的布局楼层。facades(3) 是辅楼外墙键，没有 draft.floors[3]。
   */
  private bayLayoutFloor(floor: number, annex: boolean): { layoutFloor: number; useAnnex: boolean } {
    if (floor === 3 || annex) return { layoutFloor: 0, useAnnex: true };
    return { layoutFloor: floor, useAnnex: floor === 0 };
  }

  private bayForWall(a: Point, b: Point, opening: WallOpening, floor: number, annex: boolean, hostThickness: number) {
    const { layoutFloor, useAnnex } = this.bayLayoutFloor(floor, annex);
    const data = this.draft.floors[layoutFloor];
    const partitions = [
      ...(data?.partitions ?? []),
      ...(useAnnex ? this.draft.annexPartitions : []),
    ];
    const rooms = useAnnex
      ? [...(this.draft.floors[0]?.rooms ?? []), ...this.draft.annexRooms]
      : (data?.rooms ?? []);
    return bayBetweenWalls(a, b, opening, partitions, rooms, hostThickness);
  }

  getSelectedOpeningBay(): OpeningBay | null {
    const sel = this.selection;
    if (!sel || sel.kind !== "door") return null;
    const opening = this.getOpeningRef(sel.index, !!sel.annex, !!sel.exterior);
    const wall = this.getSelectedOpeningWall();
    if (!opening || !wall) return null;
    const floor = sel.exterior
      ? (this.draft.exteriorOpenings[sel.index]?.floor ?? this.selectionFloor())
      : sel.floor;
    const annex = !!sel.annex || floor === 3;
    const selectedWall = sel.exterior ? null : (sel.annex ? this.draft.annexPartitions : this.draft.floors[sel.floor]?.partitions)?.[sel.index];
    const thickness = selectedWall && wallRoleOf(selectedWall) !== "bearing" ? construction.partition : construction.outsideWall;
    return this.bayForWall(wall.a, wall.b, opening, floor, annex, thickness);
  }

  getSelectedFurnitureMargins(): RoomMargins | null {
    const sel = this.selection;
    if (!sel || sel.kind !== "furniture") return null;
    const item = this.furnitureList(sel.floor, !!sel.annex)[sel.index];
    if (!item) return null;
    const rooms =
      sel.floor === 0
        ? [...this.floorData(0).rooms, ...this.draft.annexRooms]
        : this.floorData(sel.floor).rooms;
    const partitions = sel.annex
      ? this.draft.annexPartitions
      : this.floorData(sel.floor).partitions;
    const room = findRoomContaining(item, rooms);
    if (!room) return null;
    return roomMargins(item, room, sel.floor, partitions);
  }

  /** 拖完家具后退出墙厚，按套内净空（扣墙）贴墙内皮。 */
  private clearFurnitureFromWalls(floor: number, annex: boolean, index: number) {
    const item = this.furnitureList(floor, annex)[index];
    if (!item) return;
    const rooms = annex
      ? this.draft.annexRooms
      : floor === 0
        ? [...this.floorData(0).rooms, ...this.draft.annexRooms]
        : this.floorData(floor).rooms;
    const partitions = annex ? this.draft.annexPartitions : this.floorData(floor).partitions;
    const room = findRoomContaining(item, rooms);
    if (room) pullFurnitureClearOfWalls(item, room, annex ? 0 : floor, undefined, partitions);
  }

  getSelectedPorticoAlign(): PorticoBayAlign | null {
    if (this.selection?.kind !== "portico") return null;
    return porticoBayAlign(this.draft.portico, this.floorData(0).rooms);
  }

  /** 平面淡标：开间端点、家具所在房间，或门厅对应中开间。 */
  getAlignGuide():
    | { kind: "bay"; a: Point; b: Point; bayStart: number; bayEnd: number }
    | { kind: "room"; x: number; z: number; w: number; d: number }
    | null {
    if (this.selections.length !== 1) return null;
    const sel = this.selection;
    if (!sel) return null;
    if (sel.kind === "door") {
      const wall = this.getSelectedOpeningWall();
      const bay = this.getSelectedOpeningBay();
      if (!wall || !bay) return null;
      return { kind: "bay", a: wall.a, b: wall.b, bayStart: bay.bayStart, bayEnd: bay.bayEnd };
    }
    if (sel.kind === "furniture") {
      const m = this.getSelectedFurnitureMargins();
      if (!m) return null;
      return { kind: "room", x: m.room.x, z: m.room.z, w: m.room.w, d: m.room.d };
    }
    if (sel.kind === "portico") {
      const align = this.getSelectedPorticoAlign();
      if (!align) return null;
      // 淡标中开间在前墙一带的投影宽度，便于对照门厅左右探出。
      const frontZ = this.floorData(0).front;
      return {
        kind: "room",
        x: align.bayStart,
        z: frontZ - this.draft.portico.projection - 150,
        w: align.bayWidth,
        d: this.draft.portico.projection + 300,
      };
    }
    return null;
  }

  centerSelectedOpeningInBay() {
    const sel = this.selection;
    if (!sel || sel.kind !== "door") return;
    const opening = this.getOpeningRef(sel.index, !!sel.annex, !!sel.exterior);
    const bay = this.getSelectedOpeningBay();
    if (!opening || !bay) {
      this.host.toast("无法计算当前开间");
      return;
    }
    if (opening.width > bay.bayWidth) {
      this.host.toast("当前开间净宽不足，无法居中");
      return;
    }
    opening.offset = centerOpeningInBay(bay, opening.width);
    this.commit();
    this.host.toast("已按开间居中");
  }

  centerSelectedFurnitureInRoom() {
    const sel = this.selection;
    if (!sel || sel.kind !== "furniture") return;
    const item = this.furnitureList(sel.floor, !!sel.annex)[sel.index];
    if (!item) return;
    if (!furnitureUsesWallCenter(item.kind)) {
      this.host.toast("桌椅等可灵活摆放，不提供靠墙居中");
      return;
    }
    const m = this.getSelectedFurnitureMargins();
    if (!m) {
      this.host.toast("未找到所在房间，无法靠墙居中");
      return;
    }
    const floor = sel.floor;
    const partitions = sel.annex
      ? this.draft.annexPartitions
      : this.floorData(floor).partitions;
    const before = nearestRoomWall(item, m.room, floor, partitions);
    centerFurnitureAgainstNearestWall(item, m.room, floor, undefined, partitions);
    this.commit();
    this.host.toast(`已靠${roomWallLabels[before.side]}居中（套内墙内皮）`);
  }

  centerSelectedPorticoInBay() {
    if (this.selection?.kind !== "portico") return;
    centerPorticoInBay(this.draft.portico, this.floorData(0).rooms);
    this.commit();
    this.host.toast("门厅已按中开间居中");
  }

  /** 当前层可对齐候选墙：其它隔墙＋外墙轮廓（不含自身）。 */
  private wallAlignCandidates(floor: number, excludeIndex: number, annex: boolean): WallContactTarget[] {
    const walls = annex ? this.draft.annexPartitions : this.floorData(floor).partitions;
    return [...walls.filter((_, i) => i !== excludeIndex),
      ...exteriorWallTargets(annex ? 3 : floor, this.floorData(floor).front)];
  }

  /** 数值定位与显式同线对齐共用墙体／房间事务，失败时完整回滚。 */
  private moveSelectedWallTo(position: number): boolean {
    const sel = this.selection;
    if (!sel || sel.kind !== "wall" || !Number.isFinite(position)) return false;
    const walls = sel.annex ? this.draft.annexPartitions : this.floorData(sel.floor).partitions;
    const wall = walls[sel.index];
    if (!wall) return false;
    const originals = structuredClone(walls), roomsOrig = structuredClone(this.roomList(sel.floor, !!sel.annex));
    const normal = wallAxis(wall) === "h" ? 1 : 0;
    wall.a[normal] = wall.b[normal] = snapMeter(position);
    if (!this.finishWallEdit(sel.floor, !!sel.annex, originals, [sel.index], roomsOrig, true,
      { wallIndex: sel.index, target: snapMeter(position) })) return false;
    this.afterWallsChanged(sel.floor, !!sel.annex, wall);
    return true;
  }

  alignSelectedWallLine() {
    const sel = this.selection;
    if (!sel || sel.kind !== "wall") return;
    const walls = sel.annex ? this.draft.annexPartitions : this.floorData(sel.floor).partitions;
    const wall = walls[sel.index];
    if (!wall) return;
    const parallel = this.wallAlignCandidates(sel.floor, sel.index, !!sel.annex)
      .filter(candidate => wallAxis(candidate) === wallAxis(wall)).map(wallLinePosition);
    const target = nearestAnchor(wallLinePosition(wall), parallel, MAGNET_SNAP_GAP);
    if (target === null) { this.host.toast("附近120以内没有同向墙线，请先拖近目标墙线"); return; }
    if (!this.moveSelectedWallTo(target)) { this.host.redraw(); return; }
    this.commit();
    this.host.toast(wallAxis(wall) === "h" ? "已与附近横墙水平对齐" : "已与附近竖墙垂直对齐");
  }

  alignSelectedWall(side: WallAlignSide) {
    const sel = this.selection;
    if (!sel || sel.kind !== "wall") return;
    const floor = this.selectionFloor();
    const walls = sel.annex ? this.draft.annexPartitions : this.floorData(floor).partitions;
    const wall = walls[sel.index];
    if (!wall) return;
    const originals = structuredClone(walls);
    const roomsOrig = structuredClone(this.roomList(floor, !!sel.annex));
    const result = alignWallToNearestSide(
      wall,
      side,
      this.wallAlignCandidates(floor, sel.index, !!sel.annex),
    );
    if (!result.ok) {
      this.host.toast(result.reason);
      return;
    }
    if (!this.finishWallEdit(floor, !!sel.annex, originals, [sel.index], roomsOrig)) return;
    this.afterWallsChanged(floor, !!sel.annex, wall);
    this.commit();
    this.host.toast(`已靠${result.sideLabel}侧最近墙对齐`);
  }

  private getOpeningRef(index: number, annex: boolean, exterior: boolean): WallOpening | null {
    if (exterior) {
      const item = this.draft.exteriorOpenings[index];
      return item ? item.opening : null;
    }
    const walls = annex ? this.draft.annexPartitions : this.floorData(this.selectionFloor()).partitions;
    return walls[index]?.door ?? null;
  }

  private selectedWindowProfile(defaults = false) {
    const sel = this.selection;
    if (sel?.kind !== "door") return null;
    const opening = this.getOpeningRef(sel.index, !!sel.annex, !!sel.exterior);
    if (opening?.kind !== "window") return null;
    if (sel.exterior) {
      const current = exteriorWindowProfile(this.draft, sel.index);
      if (!current) return null;
      const target = this.draft.exteriorOpenings[current.sourceIndex].opening;
      if (!defaults) return { ...current, opening: target };
      const items = this.draft.exteriorOpenings.map((item, index) => {
        if (index !== current.sourceIndex) return item;
        const copy = { ...item.opening }; delete copy.height; delete copy.sill;
        return { ...item, opening: copy };
      });
      const profile = exteriorWindowProfile({ ...this.draft, exteriorOpenings: items }, sel.index);
      return profile ? { ...profile, opening: target } : null;
    }
    const floor = this.selectionFloor(), annex = !!sel.annex;
    const part = (annex ? this.draft.annexPartitions : this.floorData(floor).partitions)[sel.index];
    const wall = defaults ? { ...part, door: { ...opening, height: undefined, sill: undefined } } : part;
    const storyHeight = (annex ? site.annex.height : this.floorData(floor).height) - (floor === 0 ? site.entranceRise : 0);
    const stair = !annex && draftHasStair(this.draft) && floor < this.draft.floors.length - 1 ? fitStairToRoom(this.draft.stairLayout, this.draft.floors) : undefined;
    const profile = partitionProfile(wall, storyHeight, stair, partitionCeilingGap(floor, annex));
    return { opening, floor, mode: "ordinary" as const, sill: profile.opening!.sill, height: profile.opening!.height,
      maxTop: profile.height - 80, maxSill: profile.height - 280, fasciaLimited: false };
  }

  /** 新窗使用统一普通窗默认值；檐下先降低窗台，保持默认窗高。 */
  private initializeSelectedWindowDimensions() {
    const profile = this.selectedWindowProfile();
    if (!profile) return;
    const height = Math.min(this.selection?.kind === "door" && this.selection.exterior ? 1800 : 1500, profile.maxTop);
    Object.assign(profile.opening, { height, sill: Math.min(900, profile.maxTop - height, profile.maxSill) });
  }

  resetSelectedWindowDimensions() {
    const profile = this.selectedWindowProfile();
    if (!profile) return;
    if (profile.mode === "ordinary") {
      const defaults = this.selectedWindowProfile(true)!;
      Object.assign(profile.opening, { height: defaults.height, sill: defaults.sill });
    } else {
      delete profile.opening.height; delete profile.opening.sill;
    }
    this.commit();
    this.host.toast("已恢复窗户默认高度与窗台高度");
  }

  private syncStairRooms() {
    if (!draftHasStair(this.draft)) return;
    const s = this.draft.stairLayout;
    const fitted = fitStairToRoom(s, this.draft.floors);
    s.x = fitted.x;
    s.z = fitted.z;
    Object.assign(s.hole, fitted.hole);
    ensureStairRooms(this.draft);
  }

  /** 删除整套楼梯（三层房间框）；踏步参数留在 stairLayout 供再次拖入。 */
  private deleteStairModel() {
    removeStairFromDraft(this.draft);
    this.selection = null;
    this.commit();
    this.host.toast("已删除楼梯；可在「房间」里再拖入楼梯");
  }

  updateOpeningField(field: string, value: string) {
    if (this.selection?.kind !== "door") return;
    const opening = this.getOpeningRef(
      this.selection.index,
      !!this.selection.annex,
      !!this.selection.exterior,
    );
    if (!opening) return;
    if (field === "kind" && OPENING_KINDS.includes(value as OpeningKind)) {
      opening.kind = value as OpeningKind;
      delete opening.height; delete opening.sill;
      if (opening.kind === "window") this.initializeSelectedWindowDimensions();
    } else if (field === "hinge" && (value === "start" || value === "end")) {
      opening.hinge = value;
    } else if (field === "side" && (value === "in" || value === "out")) {
      opening.side = value;
    } else return;
    this.commit();
  }

  updateWallField(field: string, value: string) {
    if (this.selection?.kind !== "wall") return;
    const floor = this.selectionFloor();
    const walls = this.selection.annex ? this.draft.annexPartitions : this.floorData(floor).partitions;
    const wall = walls[this.selection.index];
    if (!wall) return;
    if (field === "role" && (value === "bearing" || value === "partition" || value === "virtual")) {
      wall.role = value as WallRole;
      if (value === "virtual") delete wall.door;
      this.afterWallsChanged(floor, !!this.selection.annex, wall);
      this.commit();
    }
  }

  /** 复制当前可复制选中项（家具／房间／隔墙）；门厅、楼梯、外墙洞口不复制。 */
  copySelection() {
    if (!this.selections.length) {
      this.host.toast("请先选中要复制的模型");
      return;
    }
    const floor = this.selectionFloor();
    const furniture: Furniture[] = [];
    const annexFurniture: Furniture[] = [];
    const rooms: Room[] = [];
    const annexRooms: Room[] = [];
    const walls: Wall[] = [];
    const annexWalls: Wall[] = [];
    let skipped = false;
    for (const s of this.selections) {
      if (s.kind === "furniture" && s.floor === floor) {
        const item = this.furnitureList(floor, !!s.annex)[s.index];
        if (item) (s.annex ? annexFurniture : furniture).push(structuredClone(item));
      } else if (s.kind === "room" && s.floor === floor) {
        const found = this.findRoomRef(s.id, floor, !!s.annex);
        if (found?.room.kind === "void") skipped = true;
        else if (found) (found.annex ? annexRooms : rooms).push(structuredClone(found.room));
      } else if (s.kind === "wall" && s.floor === floor) {
        const list = s.annex ? this.draft.annexPartitions : this.floorData(floor).partitions;
        const wall = list[s.index];
        if (wall) (s.annex ? annexWalls : walls).push(structuredClone(wall));
      } else {
        skipped = true;
      }
    }
    if (
      !furniture.length &&
      !annexFurniture.length &&
      !rooms.length &&
      !annexRooms.length &&
      !walls.length &&
      !annexWalls.length
    ) {
      this.clipboard = null;
      this.host.toast(skipped ? "门厅、楼梯、挑空和外墙洞口不支持复制" : "没有可复制的内容");
      return;
    }
    this.clipboard = { furniture, annexFurniture, rooms, annexRooms, walls, annexWalls };
    this.pasteCount = 0;
    const n =
      furniture.length +
      annexFurniture.length +
      rooms.length +
      annexRooms.length +
      walls.length +
      annexWalls.length;
    this.host.toast(skipped ? `已复制 ${n} 项（部分类型已跳过）` : `已复制 ${n} 项`);
  }

  /** 粘贴剪贴板内容到当前层，相对原位偏移，并选中新对象。 */
  pasteClipboard() {
    if (!this.clipboard) {
      this.host.toast("剪贴板为空，请先复制");
      return;
    }
    const { furniture, annexFurniture, rooms, annexRooms, walls, annexWalls } = this.clipboard;
    if (
      !furniture.length &&
      !annexFurniture.length &&
      !rooms.length &&
      !annexRooms.length &&
      !walls.length &&
      !annexWalls.length
    ) {
      this.host.toast("剪贴板为空，请先复制");
      return;
    }
    this.pasteCount += 1;
    const dx = snapMeter(PASTE_STEP * this.pasteCount);
    const dz = snapMeter(PASTE_STEP * this.pasteCount);
    const floor = this.host.getFloor();
    const next: SelectionItem[] = [];

    const pasteFurniture = (srcList: Furniture[], annex: boolean) => {
      if (annex && floor !== 0) return;
      const target = this.furnitureList(floor, annex);
      for (const src of srcList) {
        const item = structuredClone(src);
        item.x = snapMeter(item.x + dx);
        item.z = snapMeter(item.z + dz);
        target.push(item);
        next.push({
          kind: "furniture",
          index: target.length - 1,
          floor,
          annex: annex || undefined,
        });
      }
    };
    pasteFurniture(furniture, false);
    pasteFurniture(annexFurniture, true);

    const pasteRooms = (srcList: Room[], annex: boolean) => {
      if (annex && floor !== 0) return;
      const target = this.roomList(floor, annex);
      for (const src of srcList) {
        const room = structuredClone(src);
        room.id = newRoomId("room", target);
        delete room.boundary;
        if (room.outline) room.outline = room.outline.map(([x,z]) => [snapMeter(x+dx), snapMeter(z+dz)]);
        room.x = snapMeter(room.x + dx);
        room.z = snapMeter(room.z + dz);
        if (room.label) {
          room.label = [snapMeter(room.label[0] + dx), snapMeter(room.label[1] + dz)];
        }
        target.push(room);
        next.push({ kind: "room", id: room.id, floor, annex: annex || undefined });
      }
    };
    pasteRooms(rooms, false);
    pasteRooms(annexRooms, true);

    const pasteWalls = (srcList: Wall[], annex: boolean) => {
      if (annex && floor !== 0) return;
      const target = annex ? this.draft.annexPartitions : this.floorData(floor).partitions;
      for (const src of srcList) {
        const wall = structuredClone(src);
        delete wall.id;
        wall.a = [snapMeter(wall.a[0] + dx), snapMeter(wall.a[1] + dz)];
        wall.b = [snapMeter(wall.b[0] + dx), snapMeter(wall.b[1] + dz)];
        target.push(wall);
        next.push({ kind: "wall", index: target.length - 1, floor, annex: annex || undefined });
      }
    };
    pasteWalls(walls, false);
    pasteWalls(annexWalls, true);

    this.selections = next;
    this.tool = "select";
    if (!this.commit()) {
      this.selection = null;
      this.host.redraw();
      return;
    }
    this.host.toast(`已粘贴 ${next.length} 项`);
  }

  deleteSelection() {
    if (!this.selections.length) return;
    const floor = this.selectionFloor();
    if (this.selections.length > 1) {
      const selected = this.selections.filter(s => !("floor" in s) || s.floor === floor);
      const rooms = selected.filter((s): s is Extract<SelectionItem, { kind: "room" }> => s.kind === "room");
      const deletesStair = rooms.some((s) => {
        const found = this.findRoomRef(s.id, floor, !!s.annex);
        return found?.room.kind === "stair";
      }) || selected.some((s) => s.kind === "stair");
      if (rooms.some(s => !s.annex && floor === 1 && this.findRoomRef(s.id, floor, false)?.room.kind === "void"))
        setLivingVoid(this.draft, { ...this.draft.livingVoid, w: 0, d: 0, mode: "custom" });
      if (deletesStair) removeStairFromDraft(this.draft);
      // 内洞口先删，墙体后删；每个独立数组都按原始索引倒序，避免下标漂移。
      for (const annex of [false, true]) {
        if (annex && floor !== 0) continue;
        const walls = annex ? this.draft.annexPartitions : this.floorData(floor).partitions;
        for (const s of selected) if (s.kind === "door" && !s.exterior && !!s.annex === annex && walls[s.index]) {
          delete walls[s.index]!.door;
        }
        const wallIndices = [...new Set(selected.flatMap(s => s.kind === "wall" && !!s.annex === annex ? [s.index] : []))].sort((a, b) => b - a);
        for (const index of wallIndices) if (walls[index]) walls.splice(index, 1);
        if (wallIndices.length) this.afterWallsChanged(floor, annex);
        const list = this.roomList(floor, annex);
        for (const s of rooms) if (!!s.annex === annex) {
          const i = list.findIndex(r => r.id === s.id);
          if (i >= 0) list.splice(i, 1);
        }
        const furniture = this.furnitureList(floor, annex);
        const furnitureIndices = [...new Set(selected.flatMap(s => s.kind === "furniture" && !!s.annex === annex ? [s.index] : []))].sort((a, b) => b - a);
        for (const index of furnitureIndices) if (furniture[index]) furniture.splice(index, 1);
      }
      const exteriorIndices = [...new Set(selected.flatMap(s => s.kind === "door" && s.exterior ? [s.index] : []))].sort((a, b) => b - a);
      for (const index of exteriorIndices) if (this.draft.exteriorOpenings[index]) this.draft.exteriorOpenings.splice(index, 1);
      this.selection = null;
      this.commit();
      return;
    }
    const sel = this.selection;
    if (!sel) return;
    if (sel.kind === "stair") {
      this.deleteStairModel();
      return;
    }
    if (sel.kind === "room") {
      const rooms = this.roomList(floor, !!sel.annex);
      const i = rooms.findIndex((r) => r.id === sel.id);
      if (i >= 0) {
        if (rooms[i]!.kind === "stair") {
          this.deleteStairModel();
          return;
        }
        if (rooms[i]!.kind === "void" && floor === 1 && !sel.annex) {
          setLivingVoid(this.draft, { ...this.draft.livingVoid, w: 0, d: 0, mode: "custom" });
          this.selection = null;
          this.commit();
          return;
        }
        rooms.splice(i, 1);
      }
    } else if (sel.kind === "furniture") {
      this.furnitureList(floor, !!sel.annex).splice(sel.index, 1);
    } else if (sel.kind === "wall" || sel.kind === "door") {
      if (sel.kind === "door" && sel.exterior) {
        this.draft.exteriorOpenings.splice(sel.index, 1);
      } else {
        const walls = sel.annex ? this.draft.annexPartitions : this.floorData(floor).partitions;
        if (sel.kind === "door") {
          const wall = walls[sel.index];
          if (wall) delete wall.door;
        } else { walls.splice(sel.index, 1); this.afterWallsChanged(floor, !!sel.annex); }
      }
    } else if (sel.kind === "portico") {
      this.host.toast("门厅不能删除，只能移动或改参数");
      return;
    } else {
      return;
    }
    this.selection = null;
    this.commit();
  }

  inspectorHtml() {
    const sel = this.selection;
    if (!sel) return "";
    const head = (title: string, deletable = true) =>
      `<div class="layout-inspector-head" data-inspector-drag-handle title="拖动标题栏以移动属性面板"><strong class="layout-inspector-title">${title}</strong>${
        deletable
          ? `<button type="button" class="layout-delete-link" data-edit-delete>${this.selections.length > 1 ? "删除所选" : "删除"}</button>`
          : ""
      }</div>`;
    const field = (label: string, control: string) =>
      `<label class="select-label"><span class="layout-field-name">${label}</span>${control}</label>`;
    const railingField = (kind: "stair" | "living", own?: RailingStyle) => field("栏杆造型",
      `<select data-edit-railing="${kind}" aria-label="${kind === "stair" ? "楼梯" : "挑空客厅"}栏杆造型">${Object.entries(railingStyleLabels).map(([value, label]) => `<option value="${value}" ${resolvedRailingStyle(own, kind) === value ? "selected" : ""}>${label}</option>`).join("")}</select>`);
    // 用 text + inputmode=decimal：type=number 在部分键盘／输入法下打不出小数点。
    const num = (id: string, label: string, value: number, step = 1, angle = false) =>
      field(
        label,
        `<input type="text" inputmode="decimal" data-edit-field="${id}" data-edit-step="${step}" value="${angle ? String(Math.round(value * 100) / 100) : formatMm(value)}" autocomplete="off" spellcheck="false"/>`,
      );

    if (this.selections.length > 1) {
      const nFurn = this.selections.filter((s) => s.kind === "furniture").length;
      const nRoom = this.selections.filter((s) => s.kind === "room").length;
      const parts = [
        nFurn ? `家具 ${nFurn}` : "",
        nRoom ? `房间 ${nRoom}` : "",
        this.selections.length - nFurn - nRoom ? `其他 ${this.selections.length - nFurn - nRoom}` : "",
      ].filter(Boolean);
      return `${head(`已选 ${this.selections.length} 项（${parts.join(" · ")}）`)}`;
    }
    const floor = this.selectionFloor();

    if (sel.kind === "room") {
      const found = this.findRoomRef(sel.id, floor, !!sel.annex);
      if (!found) return "";
      const room = found.room;
      if (room.kind === "void" && floor === 1 && !found.annex) {
        const v = this.draft.livingVoid;
        const source = livingVoidSource(this.draft);
        const options = this.draft.floors[0]!.rooms.filter(r => r.kind !== "void" && r.kind !== "stair" && (r.outline?.length ?? 0) <= 4)
          .map(r => `<option value="${escapeHtml(r.id)}" ${r.id === source?.id ? "selected" : ""}>${escapeHtml(r.name)} · ${formatMm(r.w)}×${formatMm(r.d)}</option>`).join("");
        return `${head("二楼客厅挑空")}
          ${field("名称", `<input type="text" id="edit-model-name" value="${escapeHtml(room.name)}"/>`)}
          ${railingField("living", v.railingStyle)}
          <p class="layout-align-hint">造型即时更新，沿挑空临空边自动生成栏杆，避开墙体与楼梯通口。</p>
          ${field("范围方式", `<select data-void-field="mode"><option value="follow" ${v.mode === "follow" ? "selected" : ""}>跟随一楼客厅</option><option value="custom" ${v.mode !== "follow" ? "selected" : ""}>自定义范围</option></select>`)}
          ${field("一楼对应房间", `<select data-void-field="source"><option value="">请选择一楼客厅</option>${options}</select>`)}
          ${num("x", "X 东", v.x)}${num("z", "Z 南", v.z)}${num("w", "挑空宽", v.w)}${num("d", "挑空进深", v.d)}
          <p class="layout-align-hint">挑空面积 ${(v.w * v.d / 1e6).toFixed(2)} ㎡ · 二楼无楼板</p>
          <p class="layout-align-hint">${v.mode === "follow" ? "一楼对应房间改尺寸或位置时，挑空同步更新。" : "自定义范围独立于一楼客厅，可按一间半、两间等范围输入实际宽深。"}拖动区域、拉四角或修改数值会切换为自定义；不移动墙体或家具。超出外墙或新增覆盖二楼房间／楼梯时不修改。</p>`;
      }
      const partitions = found.annex
        ? this.draft.annexPartitions
        : this.floorData(floor).partitions;
      const areas = roomAreas(room, floor, partitions);
      return `${head(found.annex ? "辅楼房间" : "房间")}
        ${field("名称", `<input type="text" id="edit-model-name" value="${escapeHtml(room.name)}"/>`)}
        ${num("x", "X 东", room.x)}${num("z", "Z 南", room.z)}${num("w", "宽", room.w)}${num("d", "进深", room.d)}
        <p class="layout-align-hint">墙线面积 ${areas.building.toFixed(2)} m² · 净空面积 ${areas.interior.toFixed(2)} m²</p>
        <p class="layout-align-hint">${escapeHtml(areas.note)} · ${room.boundary?.status === "unbounded" ? "已失围合，请补墙或重新关联" : room.boundary?.status === "open" ? "开敞分区" : "墙线控制尺寸"}</p>
        <p class="layout-align-hint">${(room.outline?.length ?? 0)>4 ? "凹形房间请分段调整墙线" : "改宽／进深同步相接内墙；外墙锁定，冲突时不修改"}；移动房间只移动分区及所属家具</p>`;
    }
    if (sel.kind === "furniture") {
      const item = this.furnitureList(floor, !!sel.annex)[sel.index];
      if (!item) return "";
      const kindLabel = furnitureLabels[item.kind as FurnitureKind] ?? item.kind;
      const displayName = furnitureDisplayName(item);
      const margins = this.getSelectedFurnitureMargins();
      const wallCenter = furnitureUsesWallCenter(item.kind);
      let align = `<p class="layout-align-hint">未落入房间轮廓，无法计算边距</p>`;
      if (margins) {
        if (wallCenter) {
          const wall = nearestRoomWall(item, margins.room);
          align = `<p class="layout-align-hint">最近${roomWallLabels[wall.side]} · 距墙 ${formatMm(wall.gap)} · 沿墙居中偏差 ${formatMm(wall.alongDelta)} · 距左 ${formatMm(margins.left)} · 距右 ${formatMm(margins.right)} · 距北 ${formatMm(margins.front)} · 距南 ${formatMm(margins.back)}</p>
            <div class="layout-align-actions"><button type="button" class="layout-align-link" data-align-center="furniture">靠墙居中</button></div>`;
        } else {
          align = `<p class="layout-align-hint">桌椅灵活摆放 · 距左 ${formatMm(margins.left)} · 距右 ${formatMm(margins.right)} · 距北 ${formatMm(margins.front)} · 距南 ${formatMm(margins.back)}（不提供房间居中）</p>`;
        }
      }
      const sizeHint =
        item.kind === "bed"
          ? `<p class="layout-align-hint">宽／深为占地外轮廓，含两侧床头柜，与房间墙同比例 1:1</p>`
          : `<p class="layout-align-hint">宽／深为占地外轮廓，与房间墙同比例 1:1</p>`;
      const facingHint = item.kind === "shower" || item.kind === "fp-shower"
        ? `<p class="layout-align-hint">方位：后方为花洒侧，平面尖角指向前方；左、右随淋浴房旋转。</p>`
        : furnitureHasFacing(item.kind)
        ? `<p class="layout-align-hint">方位：${escapeHtml(furnitureOrientationHint(item.kind))}。${escapeHtml(FURNITURE_LOCAL_FRAME)}。平面尖角＝前方（人坐／站／看的一侧）。</p>`
        : `<p class="layout-align-hint">方位：${escapeHtml(furnitureOrientationHint(item.kind))}（无固定前后）。</p>`;
      return `${head(`${sel.annex ? "辅楼家具" : "家具"} · ${escapeHtml(kindLabel)}`)}
        ${field("名称", `<input type="text" id="edit-model-name" value="${escapeHtml(displayName)}"/>`)}
        ${num("x", "X", item.x)}${num("z", "Z", item.z)}${num("w", "宽", item.w)}${num("d", "深", item.d)}
        ${num("rotationDeg", "旋转°", rotationToDeg(item.rotation ?? 0), 15, true)}
        ${item.kind === "fp-hunan-shrine" ? `${num("mountHeight", "挂装底高", item.mountHeight ?? SHRINE_MOUNT_HEIGHT)}<p class="layout-align-hint">神龛本体高1280，底高从本层地面起算；后侧贴墙，可搭配落地供桌。</p>` : ""}
        ${item.kind === "fp-tea-table" ? '<p class="layout-align-hint">桌面高750，含茶盘、紫砂壶、公道杯、四只茶杯及烧水壶；座椅需独立放置。</p>' : ""}
        ${isShower(item) ? `${field("淋浴房造型", `<select data-shower-option="showerShape">${Object.entries(showerShapes).map(([key, label]) => `<option value="${key}" ${(item.showerShape ?? "inline") === key ? "selected" : ""}>${label}</option>`).join("")}</select>`)}
        ${field("移门开度", `<select data-shower-option="showerOpening" ${item.showerShape === "open" ? "disabled" : ""}>${[0, 50, 100].map(n => `<option value="${n}" ${(item.showerOpening ?? 0) === n ? "selected" : ""}>${n === 0 ? "关闭" : n === 50 ? "半开" : "全开"}</option>`).join("")}</select>`)}
        ${field("玻璃门位置", `<select data-shower-door-side ${item.showerShape === "quadrant" || item.showerShape === "open" ? "disabled" : ""}><option value="front" ${(item.showerDoorSide ?? "front") === "front" ? "selected" : ""}>花洒对面</option><option value="left" ${item.showerDoorSide === "left" ? "selected" : ""}>花洒左侧</option><option value="right" ${item.showerDoorSide === "right" ? "selected" : ""}>花洒右侧</option></select>`)}<p class="layout-align-hint">左右按模型局部方向；靠墙面需与现有墙体对应，不自动新建墙。开放式仅显示花洒，宽深仍为编辑及避让范围；切换造型保留原宽深与摆放。</p>` : ""}
        ${sizeHint}
        ${facingHint}
        <div class="layout-rotate-row">
          <button type="button" class="secondary-button" data-furn-rotate="-90">左转 90°</button>
          <button type="button" class="secondary-button" data-furn-rotate="90">右转 90°</button>
        </div>
        ${align}`;
    }
    if (sel.kind === "door") {
      const opening = this.getOpeningRef(sel.index, !!sel.annex, !!sel.exterior);
      if (!opening) return "";
      const o = normalizeOpening(opening);
      const kindOpts = OPENING_KINDS
        .map((k) => `<option value="${k}" ${o.kind === k ? "selected" : ""}>${openingLabels[k]}</option>`)
        .join("");
      const hingeDisabled = o.kind !== "door" && o.kind !== "bathroomDoor" ? "disabled" : "";
      const profile = this.selectedWindowProfile(), defaults = profile ? this.selectedWindowProfile(true) : null;
      const heights = profile ? `${num("windowHeight", profile.mode === "continuous" ? "整窗高度" : "窗高", profile.height)}${num("windowSill", "窗台高度", profile.sill)}
        <p class="layout-align-hint">${profile.mode === "continuous" ? `通高整窗，窗台距${profile.floor + 1}层完成地面` : "窗台距本层完成地面"}，单位 mm。${defaults ? `默认高度 ${formatMm(defaults.height)}，默认窗台 ${formatMm(defaults.sill)}。` : ""}</p>
        <div class="layout-align-actions"><button type="button" class="layout-align-link" data-reset-window-height>恢复默认高度</button></div>` : "";
      const bay = this.getSelectedOpeningBay();
      const align = bay
        ? `<p class="layout-align-hint">开间 ${formatMm(bay.bayWidth)}（按相接墙面）· 左 ${formatMm(bay.leftClear)} · 右 ${formatMm(bay.rightClear)} · 居中偏差 ${formatMm(bay.centerDelta)}</p>
          <div class="layout-align-actions"><button type="button" class="layout-align-link" data-align-center="opening">开间居中</button></div>`
        : "";
      return `${head(`${sel.exterior ? "外墙" : "隔墙"} · ${escapeHtml(openingLabels[o.kind!])}`)}
        ${field("类型", `<select data-opening-field="kind">${kindOpts}</select>`)}
        ${num("offset", "沿墙偏移", o.offset)}${num("length", o.kind === "window" ? "窗宽" : "洞口宽度", o.width)}
        ${heights}
        ${o.kind === "passage" ? '<p class="layout-align-hint">仅在墙上留出通行洞口，保留两侧及上方墙体，不安装门扇、门框或玻璃。</p>' : `${field(
          "铰链侧",
          `<select data-opening-field="hinge" ${hingeDisabled}>
          <option value="start" ${o.hinge === "start" ? "selected" : ""}>靠墙段起点</option>
          <option value="end" ${o.hinge === "end" ? "selected" : ""}>靠墙段终点</option>
        </select>`,
        )}
        ${field(
          "扇叶开向",
          `<select data-opening-field="side" ${o.kind === "window" || o.kind === "slidingDoor" ? "disabled" : ""}>
          <option value="out" ${o.side === "out" ? "selected" : ""}>沿墙前进方向左侧</option>
          <option value="in" ${o.side === "in" ? "selected" : ""}>沿墙前进方向右侧</option>
        </select>`,
        )}
        <p class="layout-align-hint">竖墙由北向南：左侧＝西、右侧＝东。横墙由西向东：左侧＝南、右侧＝北。日常「内开入房间」看扇叶落在哪一侧房间。</p>`}
        ${align}`;
    }
    if (sel.kind === "wall") {
      const walls = sel.annex ? this.draft.annexPartitions : this.floorData(floor).partitions;
      const wall = walls[sel.index];
      if (!wall) return "";
      const role = wallRoleOf(wall);
      const axis = wallAxis(wall);
      const distances = parallelWallDistances(wall, this.wallAlignCandidates(floor, sel.index, !!sel.annex));
      const alignBtns =
        axis === "h"
          ? `<button type="button" class="layout-align-link" data-align-wall="left">靠西对齐</button>
             <button type="button" class="layout-align-link" data-align-wall="right">靠东对齐</button>`
          : `<button type="button" class="layout-align-link" data-align-wall="up">靠北对齐</button>
             <button type="button" class="layout-align-link" data-align-wall="down">靠南对齐</button>`;
      return `${head(role === "virtual" ? "虚拟墙 · 区域分界" : role === "bearing" ? "内承重墙 · 示意" : "隔墙 · 示意")}
        ${field(
          "角色",
          `<select data-wall-field="role">
            <option value="bearing" ${role === "bearing" ? "selected" : ""}>承重（深色实线）</option>
            <option value="partition" ${role === "partition" ? "selected" : ""}>隔墙（灰色）</option>
            <option value="virtual" ${role === "virtual" ? "selected" : ""}>虚拟墙（细灰虚线）</option>
          </select>`,
        )}
        ${num("length", "长度", wallLength(wall))}
        ${role !== "virtual" ? '<p class="layout-align-hint">相接外墙按外皮，内墙按中心线定位墙端；未相接的墙端保留原位。</p>' : ""}
        ${num("wallPosition", axis === "h" ? "墙线 Z 定位" : "墙线 X 定位", wallLinePosition(wall))}
        ${distances.low ? num("wallDistanceLow", axis === "h" ? "距北侧墙线" : "距西侧墙线", distances.low.distance) : ""}
        ${distances.high ? num("wallDistanceHigh", axis === "h" ? "距南侧墙线" : "距东侧墙线", distances.high.distance) : ""}
        <p class="layout-align-hint">墙线距与外圈墙线定位同口径；净宽需再扣两侧各半墙厚。输入1500可精确调整，相接同排墙与房间同步。</p>
        <div class="layout-align-actions"><button type="button" class="layout-align-link" data-align-wall-line>${axis === "h" ? "与附近横墙水平对齐" : "与附近竖墙垂直对齐"}</button></div>
        <p class="layout-align-hint">拖近同向墙线120以内自动吸附，并显示贯通引导线；Shift拖动暂关吸附。</p>
        <p class="layout-align-hint">${
          axis === "h"
            ? "横墙：靠西／靠东＝西／东端贴最近竖墙"
            : "竖墙：靠北／靠南＝北／南端贴最近横墙"
        }（按方位，不按图面上下；平移、长度不变）。</p>
        <div class="layout-align-actions">${alignBtns}</div>
        <p class="layout-align-hint">${role === "virtual"
          ? "仅划分开放区域，参与外圈标线；与其它分界围合后显示分区尺寸。不占墙厚、不生成立体墙，也不能开门窗。拖动端点可改方向与长度。"
          : "方案示意，非结构施工认定；外墙另绘，一律按承重。"}</p>`;
    }
    if (sel.kind === "portico") {
      const p = this.draft.portico;
      const align = this.getSelectedPorticoAlign();
      const alignHtml = align
        ? `<p class="layout-align-hint">${escapeHtml(align.bayLabel)}开间 ${formatMm(align.bayWidth)} · 西侧${align.westOverhang >= 0 ? "探出" : "退进"} ${formatMm(Math.abs(align.westOverhang))} · 东侧${align.eastOverhang >= 0 ? "探出" : "退进"} ${formatMm(Math.abs(align.eastOverhang))} · 居中偏差 ${formatMm(align.centerDelta)}</p>
          <div class="layout-align-actions"><button type="button" class="layout-align-link" data-align-center="portico">开间居中</button></div>`
        : "";
      return `${head("门厅", false)}
        ${num("x", "西端 X", p.x)}${num("w", "宽度", p.w)}${num("projection", "外伸", p.projection)}
        ${alignHtml}`;
    }
    if (sel.kind === "stair") {
      const s = fitStairToRoom(this.draft.stairLayout, this.draft.floors);
      const shape = stairShape(s);
      const rise = stairStoryHeight(this.draft.floors, this.selectionFloor()) / shape.risers;
      const well = stairWellBounds(s);
      const outside = well.x < site.main.x - 1 || well.x + well.w > site.main.x + site.main.w + 1 ||
        well.z < this.floorData(this.host.getFloor()).front - 1 || well.z + well.d > site.main.z + site.main.d + 1;
      return `${head(s.model === "triple" ? "三跑楼梯" : "双跑楼梯", true)}
        ${field("楼梯模型", `<select data-stair-field="model"><option value="double" ${s.model !== "triple" ? "selected" : ""}>双跑楼梯</option><option value="triple" ${s.model === "triple" ? "selected" : ""}>三跑楼梯（U形）</option></select>`)}
        ${railingField("stair", s.railingStyle)}
        <p class="layout-align-hint">造型即时应用于各层梯段、平台和楼层洞口栏杆。</p>
        ${field(
          "下跑上行方向",
          `<select data-stair-field="direction">
            <option value="east" ${s.axis === "x" && shape.direction === "positive" ? "selected" : ""}>西→东上行</option>
            <option value="west" ${s.axis === "x" && shape.direction === "negative" ? "selected" : ""}>东→西上行</option>
            <option value="south" ${s.axis === "z" && shape.direction === "positive" ? "selected" : ""}>北→南上行</option>
            <option value="north" ${s.axis === "z" && shape.direction === "negative" ? "selected" : ""}>南→北上行</option>
          </select>`,
        )}
        ${field("起步侧", `<select data-stair-field="lowerSide">
          <option value="max" ${shape.lowerSide === "max" ? "selected" : ""}>${s.axis === "z" ? "图左 · 东侧上踏步" : "南侧上踏步"}</option>
          <option value="min" ${shape.lowerSide === "min" ? "selected" : ""}>${s.axis === "z" ? "图右 · 西侧上踏步" : "北侧上踏步"}</option>
        </select>`)}
        <p class="layout-align-hint">一层虚线表示上方返跑，梯下可布置家具，须核对连续净高。楼梯模型不含墙体，侧墙请用「隔墙」工具自画；踏步按已有墙内侧取净空。</p>
        <p class="layout-align-hint">踏步与平台按墙内侧净空布置；选中框为实际模型包络，选中时标注梯间宽深。改踏步宽／深会联动梯间尺寸。删除会同时去掉三层楼梯。</p>
        <p class="layout-align-hint">踏步高按本层实际升高均分，自动取整数踢面数；当前 ${shape.risers} 级，实际每级 ${rise.toFixed(1)} mm。其它楼层随各层升高均分。</p>
        ${outside ? '<p class="layout-align-hint">当前梯间范围跨出主体外皮，请核对位置或梯间预留；尺寸仍按实际范围显示。</p>' : ""}
        ${num("x", "踏步包络 X", s.x)}${num("z", "踏步包络 Z", s.z)}
        ${num("flight", "踏步宽（梯段宽）", s.flight)}${s.model === "triple" ? `<p class="layout-align-hint">U形三跑 · 两个转角平台；踢面分配 ${shape.lowerRisers}＋${shape.model === "triple" ? shape.middleRisers : 0}＋${shape.upperRisers}。平台不小于梯段宽，踏面深与平台尺寸联动宽深。</p>` : num("gap", "梯间缝", s.gap)}
        ${num("rise", "踏步高", rise)}${num("risers", "总踢面数", shape.risers)}
        ${num("tread", s.model === "triple" ? "两侧踏面进深" : "踏面进深（踏步深）", s.tread)}${s.model === "triple" ? num("middleTread", "中跑踏面进深", s.middleTread ?? s.tread) : ""}${num("landing", "休息平台深", s.landing)}
        ${num("roomW", "楼梯间宽", s.room.w)}${num("roomD", "楼梯间进深", s.room.d)}`;
    }
    return "";
  }
}
