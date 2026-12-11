/**
 * 共用户型交互会话：点选、多选、跟手拖、磁吸引导、画墙橡皮筋。
 * 通过 DocumentPort 读写项目草稿，不绑定某一侧的 LayoutDraft schema。
 */
import { paintGuide, type DrawGuide } from "./guides.ts";
import type {
  DocumentPort, EditorFloorSnapshot, EditorPoint, EditorRoom,
} from "./document.ts";
import { snapFurnitureDrag, snapOrthoWallEnd, wallEdgeAnchors, MAGNET_SNAP_GAP } from "./snap.ts";

export type SessionTool = "select" | "wall" | "room" | "door" | "furniture";
export type SessionSelection =
  | { kind: "wall"; id: string }
  | { kind: "room"; id: string }
  | { kind: "furniture"; id: string }
  | { kind: "opening"; wallId: string; id: string }
  | null;

/** 共享方向键步进（mm）。两端键盘处理应引用这里，避免各写一套。 */
export const NUDGE_STEP_MM = 10;
export const NUDGE_SHIFT_STEP_MM = 100;

type DragState = {
  pointerId: number;
  start: EditorPoint;
  clientX: number;
  clientY: number;
  keys: string[];
  grip: string;
  moved: boolean;
  origins: Map<string, { x: number; z: number; transform: string; el: SVGElement }>;
};

function round(n: number) {
  return Math.round(n);
}

function nearest(value: number, anchors: number[], gap = MAGNET_SNAP_GAP) {
  let best: number | undefined;
  for (const a of anchors) {
    const d = Math.abs(a - value);
    if (d <= gap && (best === undefined || d < Math.abs(best - value))) best = a;
  }
  return best;
}

export type PlanSessionOptions = {
  port: DocumentPort;
  host: HTMLElement;
  /** 双排平面 SVG 使用 y=−z */
  flipZ?: boolean;
  /** 为 false 时忽略指针（例如平移／测距工具或未进入编辑）。 */
  active?: () => boolean;
  worldPoint: (event: MouseEvent) => EditorPoint | null;
  onSelection?: (key: string | null, additive: boolean) => void;
  placeFurniture?: (point: EditorPoint, kind: string) => void;
  placeOpening?: (point: EditorPoint, kind: string) => void;
  placeRoom?: (a: EditorPoint, b?: EditorPoint, kind?: string) => void;
  addWall?: (a: EditorPoint, b: EditorPoint, role: string) => void;
  furnitureKind?: () => string;
  wallRole?: () => string;
  openingKind?: () => string;
  roomKind?: () => string;
};

export class PlanSession {
  tool: SessionTool = "select";
  magnetSnap = true;
  selection: SessionSelection = null;
  multi = new Set<string>();
  private wallStart: EditorPoint | null = null;
  private drag: DragState | null = null;
  private suppressClick = false;
  private unbind: (() => void) | null = null;
  private readonly flipZ: boolean;
  private readonly options: PlanSessionOptions;

  constructor(options: PlanSessionOptions) {
    this.options = options;
    this.flipZ = options.flipZ ?? false;
  }

  get port() { return this.options.port; }

  setTool(tool: SessionTool) {
    this.tool = tool;
    this.wallStart = null;
    paintGuide(this.options.host, null);
  }

  selectKey(key: string | null, additive = false, silent = false) {
    if (!additive) this.multi.clear();
    if (!key) {
      this.selection = null;
      if (!silent) this.options.onSelection?.(null, false);
      return;
    }
    if (additive) {
      if (this.multi.has(key)) this.multi.delete(key);
      else this.multi.add(key);
    } else this.multi.add(key);
    this.selection = this.parseKey(key);
    if (!silent) this.options.onSelection?.(key, additive);
  }

  private parseKey(key: string): SessionSelection {
    const [kind, ...rest] = key.split(":");
    const id = rest.join(":");
    if (kind === "wall") return { kind: "wall", id };
    if (kind === "room") return { kind: "room", id };
    if (kind === "furniture") return { kind: "furniture", id };
    if (kind === "opening") {
      // 有 wallId/openingId 时拆开；无斜杠则整段当作洞口 id（五开间新建门窗）。
      const slash = id.indexOf("/");
      if (slash < 0) return { kind: "opening", wallId: "", id };
      return { kind: "opening", wallId: id.slice(0, slash), id: id.slice(slash + 1) };
    }
    return null;
  }

  private keyOf(sel: NonNullable<SessionSelection>) {
    if (sel.kind === "opening") {
      return sel.wallId ? `opening:${sel.wallId}/${sel.id}` : `opening:${sel.id}`;
    }
    return `${sel.kind}:${sel.id}`;
  }

  bind(svg: SVGSVGElement) {
    this.unbind?.();
    const host = this.options.host;
    const onDown = (event: PointerEvent) => this.pointerDown(event);
    const onMove = (event: PointerEvent) => this.pointerMove(event);
    const onUp = (event: PointerEvent) => this.pointerUp(event);
    const onClick = (event: MouseEvent) => this.click(event);
    const onCancel = () => { this.clearDragPreview(); this.drag = null; paintGuide(host, null); };
    host.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onCancel);
    host.addEventListener("click", onClick);
    this.unbind = () => {
      host.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onCancel);
      host.removeEventListener("click", onClick);
    };
    void svg;
  }

  dispose() {
    this.unbind?.();
    this.unbind = null;
    paintGuide(this.options.host, null);
  }

  private activeKeys() {
    if (this.multi.size) return [...this.multi];
    if (this.selection) return [this.keyOf(this.selection)];
    return [] as string[];
  }

  private pointerDown(event: PointerEvent) {
    if (this.options.active && !this.options.active()) return;
    if (event.button !== 0 || !event.isPrimary) return;
    const point = this.options.worldPoint(event);
    if (!point) return;
    // 点画布后移走工具栏焦点，方向键才能微调。
    const active = document.activeElement as HTMLElement | null;
    if (active && active !== document.body && !["INPUT", "TEXTAREA", "SELECT"].includes(active.tagName) && !active.isContentEditable) {
      active.blur();
    }
    if (this.tool === "wall") {
      const floor = this.port.readFloor(this.port.getFloor());
      const magnet = this.magnetSnap && !event.shiftKey;
      if (!this.wallStart) {
        const { xs, zs } = wallEdgeAnchors(floor.walls);
        const x = magnet ? nearest(point.x, xs) ?? round(point.x / 50) * 50 : round(point.x);
        const z = magnet ? nearest(point.z, zs) ?? round(point.z / 50) * 50 : round(point.z);
        this.wallStart = { x, z };
        paintGuide(this.options.host, { ax: x, az: z, guideXs: [x], guideZs: [z], flipZ: this.flipZ, hint: "移动定水平或竖直方向，再点完成；Esc 取消" });
        this.port.toast("移动定水平或竖直方向，再点完成；Esc 取消");
        return;
      }
      const end = snapOrthoWallEnd(this.wallStart, point, floor.walls, magnet);
      if (Math.hypot(end.x - this.wallStart.x, end.z - this.wallStart.z) >= 300) {
        this.options.addWall?.(this.wallStart, end, this.options.wallRole?.() ?? "partition");
      }
      this.wallStart = null;
      paintGuide(this.options.host, null);
      return;
    }

    const el = (event.target as Element | null)?.closest?.<SVGElement>("[data-edit]");
    const key = el?.dataset.edit ?? null;
    const grip = (event.target as Element | null)?.closest?.<SVGElement>("[data-handle]")?.dataset.handle
      ?? (event.target as Element | null)?.closest?.<SVGElement>("[data-edit]")?.dataset.corner
      ?? "";
    if (this.tool === "select" && key) {
      const additive = event.shiftKey || event.metaKey || event.ctrlKey;
      if (!additive && !this.multi.has(key)) this.selectKey(key, false);
      else if (additive) this.selectKey(key, true);
      const keys = this.multi.has(key) ? this.activeKeys() : [key];
      const origins = new Map<string, { x: number; z: number; transform: string; el: SVGElement }>();
      for (const k of keys) {
        const node = this.options.host.querySelector<SVGElement>(`[data-edit="${CSS.escape(k)}"]`);
        if (!node) continue;
        const floor = this.port.readFloor(this.port.getFloor());
        const furn = floor.furniture.find(f => `furniture:${f.id}` === k);
        const room = floor.rooms.find(r => `room:${r.id}` === k);
        origins.set(k, {
          x: furn?.x ?? (room ? room.x + room.w / 2 : point.x),
          z: furn?.z ?? (room ? room.z + room.d / 2 : point.z),
          transform: node.getAttribute("transform") ?? "",
          el: node,
        });
      }
      this.drag = {
        pointerId: event.pointerId, start: point, clientX: event.clientX, clientY: event.clientY,
        keys, grip, moved: false, origins,
      };
      try { this.options.host.setPointerCapture(event.pointerId); } catch { /* ignore */ }
    }
  }

  private pointerMove(event: PointerEvent) {
    const point = this.options.worldPoint(event);
    if (!point) return;
    if (this.tool === "wall" && this.wallStart) {
      const floor = this.port.readFloor(this.port.getFloor());
      const end = snapOrthoWallEnd(this.wallStart, point, floor.walls, this.magnetSnap && !event.shiftKey);
      paintGuide(this.options.host, {
        ax: this.wallStart.x, az: this.wallStart.z, bx: end.x, bz: end.z,
        guideXs: end.guideXs, guideZs: end.guideZs, flipZ: this.flipZ,
        length: Math.hypot(end.x - this.wallStart.x, end.z - this.wallStart.z),
      });
      return;
    }
    const drag = this.drag;
    if (!drag || drag.pointerId !== event.pointerId) return;
    if (!drag.moved && Math.hypot(event.clientX - drag.clientX, event.clientY - drag.clientY) < 5) return;
    drag.moved = true;
    const dx = point.x - drag.start.x, dz = point.z - drag.start.z;
    let guide: DrawGuide | null = null;
    for (const [key, origin] of drag.origins) {
      if (drag.grip) continue;
      let x = origin.x + dx, z = origin.z + dz;
      if (key.startsWith("furniture:") && this.magnetSnap && !event.shiftKey && drag.keys.length === 1) {
        const floor = this.port.readFloor(this.port.getFloor());
        const furn = floor.furniture.find(f => `furniture:${f.id}` === key);
        if (furn) {
          const snapped = snapFurnitureDrag({ ...furn, x, z }, floor.walls, floor.rooms, true);
          x = snapped.point.x; z = snapped.point.z;
          guide = { ax: x, az: z, guideXs: snapped.guideXs, guideZs: snapped.guideZs, flipZ: this.flipZ };
        }
      }
      origin.el.setAttribute("transform", `translate(${x - origin.x} ${this.flipZ ? -(z - origin.z) : (z - origin.z)}) ${origin.transform}`);
      origin.el.classList.add("is-dragging");
    }
    paintGuide(this.options.host, guide);
  }

  private pointerUp(event: PointerEvent) {
    const drag = this.drag;
    if (!drag || drag.pointerId !== event.pointerId) return;
    this.drag = null;
    try { this.options.host.releasePointerCapture(event.pointerId); } catch { /* ignore */ }
    const point = this.options.worldPoint(event);
    this.clearDragPreview(drag);
    paintGuide(this.options.host, null);
    if (!point || !drag.moved) return;
    this.suppressClick = true;
    setTimeout(() => { this.suppressClick = false; }, 0);
    this.commitDrag(drag, point, this.magnetSnap && !event.shiftKey);
  }

  private clearDragPreview(drag = this.drag) {
    if (!drag) return;
    for (const origin of drag.origins.values()) {
      origin.el.setAttribute("transform", origin.transform);
      origin.el.classList.remove("is-dragging");
    }
  }

  private commitDrag(drag: DragState, point: EditorPoint, magnet: boolean) {
    const level = this.port.getFloor();
    const snap = this.port.readFloor(level);
    const dx0 = point.x - drag.start.x, dz0 = point.z - drag.start.z;
    const next: EditorFloorSnapshot = {
      level,
      walls: snap.walls.map(w => ({ ...w, openings: w.openings?.map(o => ({ ...o })) })),
      rooms: snap.rooms.map(r => ({ ...r })),
      furniture: snap.furniture.map(f => ({ ...f })),
    };
    for (const key of drag.keys) {
      const origin = drag.origins.get(key);
      if (!origin) continue;
      if (key.startsWith("furniture:")) {
        const item = next.furniture.find(f => `furniture:${f.id}` === key);
        if (!item) continue;
        if (drag.grip === "rotate") {
          item.rotation = Math.atan2(point.x - item.x, point.z - item.z);
          continue;
        }
        if (drag.grip.startsWith("corner:")) {
          const angle = item.rotation ?? 0;
          const dx = point.x - item.x, dz = point.z - item.z;
          const localX = dx * Math.cos(angle) - dz * Math.sin(angle);
          const localZ = dx * Math.sin(angle) + dz * Math.cos(angle);
          item.w = Math.max(120, 2 * round(Math.abs(localX)));
          item.d = Math.max(120, 2 * round(Math.abs(localZ)));
          continue;
        }
        let x = origin.x + dx0, z = origin.z + dz0;
        if (magnet && drag.keys.length === 1) {
          const snapped = snapFurnitureDrag({ ...item, x, z }, next.walls, next.rooms, true);
          x = snapped.point.x; z = snapped.point.z;
        }
        item.x = x; item.z = z;
      } else if (key.startsWith("room:")) {
        const room = next.rooms.find(r => `room:${r.id}` === key);
        if (!room) continue;
        const corner = drag.grip.startsWith("corner:") ? drag.grip.slice("corner:".length) : "";
        if (corner === "nw" || corner === "ne" || corner === "sw" || corner === "se" || drag.grip === "room-resize") {
          const x0 = room.x, z0 = room.z, x1 = room.x + room.w, z1 = room.z + room.d;
          let nextX0 = x0, nextZ0 = z0, nextX1 = x1, nextZ1 = z1;
          if (corner === "nw" || corner === "sw") nextX0 = round(x0 + dx0);
          if (corner === "ne" || corner === "se" || drag.grip === "room-resize") nextX1 = round(x1 + dx0);
          if (corner === "sw" || corner === "se" || drag.grip === "room-resize") nextZ0 = round(z0 + dz0);
          if (corner === "nw" || corner === "ne") nextZ1 = round(z1 + dz0);
          const min = 300;
          if (nextX1 - nextX0 < min) {
            if (corner === "nw" || corner === "sw") nextX0 = nextX1 - min;
            else nextX1 = nextX0 + min;
          }
          if (nextZ1 - nextZ0 < min) {
            if (corner === "sw" || corner === "se" || drag.grip === "room-resize") nextZ0 = nextZ1 - min;
            else nextZ1 = nextZ0 + min;
          }
          room.x = Math.min(nextX0, nextX1);
          room.z = Math.min(nextZ0, nextZ1);
          room.w = Math.abs(nextX1 - nextX0);
          room.d = Math.abs(nextZ1 - nextZ0);
        } else {
          room.x = round(room.x + dx0);
          room.z = round(room.z + dz0);
        }
      } else if (key.startsWith("wall:") && drag.grip) {
        const wall = next.walls.find(w => `wall:${w.id}` === key);
        if (!wall || wall.editable === false) continue;
        if (drag.grip === "a") wall.a = { x: round(wall.a.x + dx0), z: round(wall.a.z + dz0) };
        if (drag.grip === "b") wall.b = { x: round(wall.b.x + dx0), z: round(wall.b.z + dz0) };
      } else if (key.startsWith("opening:")) {
        const payload = key.slice("opening:".length);
        // 兼容 opening:wallId/openingId（约定）与 opening:<完整洞口 id>（五开间默认 id 含墙名）。
        let wall = next.walls.find(w => w.openings?.some(o => o.id === payload));
        let opening = wall?.openings?.find(o => o.id === payload);
        if (!wall || !opening) {
          const slash = payload.indexOf("/");
          const wallId = slash >= 0 ? payload.slice(0, slash) : "";
          const openingId = slash >= 0 ? payload.slice(slash + 1) : payload;
          wall = next.walls.find(w => w.id === wallId)
            ?? next.walls.find(w => w.openings?.some(o => o.id === openingId));
          opening = wall?.openings?.find(o => o.id === openingId || o.id === payload);
        }
        if (!wall || !opening) continue;
        const span = Math.hypot(wall.b.x - wall.a.x, wall.b.z - wall.a.z) || 1;
        const along = (dx0 * (wall.b.x - wall.a.x) + dz0 * (wall.b.z - wall.a.z)) / span;
        let start = opening.at - opening.width / 2;
        let end = opening.at + opening.width / 2;
        if (drag.grip === "start") start += along;
        else if (drag.grip === "end") end += along;
        else { start += along; end += along; }
        const width = Math.max(200, round(end - start));
        const at = Math.min(Math.max((start + end) / 2, width / 2 + 80), span - width / 2 - 80);
        opening.width = width;
        opening.at = at;
      }
    }
    if (!this.port.writeFloor(next)) this.port.toast("无法保存本次移动");
    else this.port.redraw();
  }

  private click(event: MouseEvent) {
    if (this.suppressClick) return;
    if (this.options.active && !this.options.active()) return;
    if (this.tool === "select") {
      // 仅在点到 [data-edit] 时选中。不要在 key==null 时 clear：
      // pointerdown 选中后常会 redraw 换掉 SVG，随后 click 的 target 已脱离文档，
      // closest 得到 null，若此处 clear 会把刚选中的模型清掉（三／五开间皆中招）。
      // 点空白取消选中由 PlanCanvas 空点平移松手 → clearSelection 处理。
      const key = (event.target as Element | null)?.closest?.<HTMLElement>("[data-edit]")?.dataset.edit ?? null;
      if (key) this.selectKey(key, event.shiftKey || event.metaKey || event.ctrlKey);
      return;
    }
    const point = this.options.worldPoint(event);
    if (!point) return;
    if (this.tool === "furniture") this.options.placeFurniture?.(point, this.options.furnitureKind?.() ?? "fp-bed-double-1800");
    else if (this.tool === "door") this.options.placeOpening?.(point, this.options.openingKind?.() ?? "door");
    else if (this.tool === "room") this.options.placeRoom?.(point, undefined, this.options.roomKind?.() ?? "living");
  }

  cancelWallDraft() {
    this.wallStart = null;
    paintGuide(this.options.host, null);
  }

  nudge(dx: number, dz: number) {
    const keys = this.activeKeys();
    if (!keys.length) return;
    const level = this.port.getFloor();
    const snap = this.port.readFloor(level);
    const next: EditorFloorSnapshot = {
      level,
      walls: snap.walls.map(w => ({ ...w })),
      rooms: snap.rooms.map(r => ({ ...r })),
      furniture: snap.furniture.map(f => ({ ...f })),
    };
    for (const key of keys) {
      if (key.startsWith("furniture:")) {
        const f = next.furniture.find(item => `furniture:${item.id}` === key);
        if (f) { f.x += dx; f.z += dz; }
      } else if (key.startsWith("room:")) {
        const r = next.rooms.find(item => `room:${item.id}` === key);
        if (r) { r.x += dx; r.z += dz; }
      }
    }
    if (this.port.writeFloor(next)) this.port.redraw();
  }
}

export function roomFromRect(id: string, label: string, x0: number, z0: number, x1: number, z1: number, extra: Partial<EditorRoom> = {}): EditorRoom {
  return { id, label, x: Math.min(x0, x1), z: Math.min(z0, z1), w: Math.abs(x1 - x0), d: Math.abs(z1 - z0), ...extra };
}

export function rectFromRoom(room: EditorRoom) {
  return { x0: room.x, z0: room.z, x1: room.x + room.w, z1: room.z + room.d };
}
