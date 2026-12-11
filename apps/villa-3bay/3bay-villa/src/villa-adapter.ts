/**
 * 实景 DocumentPort：LayoutDraft ↔ 中性几何；辅楼并行数组在 Adapter 内折叠为同一快照（annex 房间带 unit=annex）。
 * 2D 指针经 PlanSession 写回；applyEditorFloorSnapshot 与 LayoutEditor.applyEditorFloor 共用。
 */
import type {
  DocumentPort, EditorCapabilities, EditorFloorSnapshot, EditorFurniture, EditorRoom, EditorWall,
} from "../../../../packages/plan-editor/src/document.ts";

import type { Furniture, Room, Wall } from "./data.ts";
import type { LayoutDraft } from "./layout-draft.ts";
import { site } from "./data.ts";
import { OPENING_KINDS, type OpeningKind } from "./openings.ts";

export const villaCapabilities: EditorCapabilities = {
  annex: true,
  livingVoid: true,
  portico: true,
  units: false,
  exteriorManaged: true,
};

export type VillaPortHost = {
  getDraft(): LayoutDraft;
  getFloor(): number;
  commitDraft(draft: LayoutDraft): void;
  redraw(): void;
  toast(message: string): void;
  applyEditorFloor?(snapshot: EditorFloorSnapshot): boolean;
};

export function wallEditorId(wall: Wall, index: number, annex: boolean) {
  return wall.id ?? `${annex ? "annex" : "main"}-wall-${index}`;
}

export function partitionDoorEditorId(wallIndex: number, annex: boolean) {
  return `door-${annex ? "a" : "m"}-${wallIndex}`;
}

function wallToEditor(wall: Wall, index: number, annex: boolean): EditorWall {
  const door = wall.door;
  return {
    id: wallEditorId(wall, index, annex),
    a: { x: wall.a[0], z: wall.a[1] },
    b: { x: wall.b[0], z: wall.b[1] },
    role: wall.role,
    editable: true,
    openings: door
      ? [{
          id: partitionDoorEditorId(index, annex),
          at: door.offset + door.width / 2,
          width: door.width,
          bottom: door.sill,
          height: door.height,
          kind: door.kind ?? "door",
          hinge: door.hinge,
          side: door.side,
        }]
      : [],
  };
}

function roomToEditor(room: Room, annex: boolean): EditorRoom {
  return {
    id: room.id,
    label: room.name,
    x: room.x,
    z: room.z,
    w: room.w,
    d: room.d,
    kind: room.kind,
    outline: room.outline?.map(([x, z]) => ({ x, z })),
    unit: annex ? "annex" : "main",
  };
}

function furnitureToEditor(item: Furniture, index: number, annex: boolean): EditorFurniture {
  return {
    id: `${annex ? "annex" : "main"}-furn-${index}`,
    kind: item.kind,
    x: item.x,
    z: item.z,
    w: item.w,
    d: item.d,
    rotation: item.rotation,
    label: item.label,
  };
}

/** 按 Port writeFloor 规则把快照写进草稿（不负责 commit／撤销）。 */
export function applyEditorFloorSnapshot(draft: LayoutDraft, snapshot: EditorFloorSnapshot): void {
  const floor = draft.floors[snapshot.level];
  const mainRooms = snapshot.rooms.filter(r => r.unit !== "annex");
  const annexRooms = snapshot.rooms.filter(r => r.unit === "annex");
  const mainFurn = snapshot.furniture.filter(f => !f.id.startsWith("annex-"));
  const annexFurn = snapshot.furniture.filter(f => f.id.startsWith("annex-"));
  const mainWalls = snapshot.walls.filter(w => !w.id.startsWith("annex-"));
  const annexWalls = snapshot.walls.filter(w => w.id.startsWith("annex-"));

  const applyRooms = (list: typeof snapshot.rooms, target: Room[]) => {
    for (const r of list) {
      const found = target.find(t => t.id === r.id);
      if (!found) continue;
      found.x = r.x;
      found.z = r.z;
      found.w = r.w;
      found.d = r.d;
      if (r.outline) found.outline = r.outline.map(p => [p.x, p.z] as [number, number]);
    }
  };
  applyRooms(mainRooms, floor.rooms);
  if (snapshot.level === 0) applyRooms(annexRooms, draft.annexRooms);

  const applyFurniture = (list: typeof snapshot.furniture, target: Furniture[], prefix: string) => {
    for (const f of list) {
      const index = Number(f.id.slice(prefix.length));
      const item = target[index];
      if (!item) continue;
      item.x = f.x;
      item.z = f.z;
      item.w = f.w;
      item.d = f.d;
      if (f.rotation !== undefined) item.rotation = f.rotation;
    }
  };
  applyFurniture(mainFurn, floor.furniture, "main-furn-");
  if (snapshot.level === 0) applyFurniture(annexFurn, draft.annexFurniture, "annex-furn-");

  const applyWalls = (list: typeof snapshot.walls, target: Wall[], prefix: string) => {
    for (const w of list) {
      const index = Number(w.id.slice(prefix.length));
      const wall = target[index];
      if (!wall) continue;
      wall.a = [w.a.x, w.a.z];
      wall.b = [w.b.x, w.b.z];
      if (w.role) wall.role = w.role;
      const opening = w.openings?.[0];
      if (opening) {
        const kind = OPENING_KINDS.includes(opening.kind as OpeningKind) ? opening.kind as OpeningKind : "door";
        wall.door = {
          offset: opening.at - opening.width / 2,
          width: opening.width,
          kind,
          ...(opening.bottom != null ? { sill: opening.bottom } : {}),
          ...(opening.height != null ? { height: opening.height } : {}),
          hinge: opening.hinge === "end" ? "end" : "start",
          side: opening.side === "in" ? "in" : "out",
        };
      } else {
        delete wall.door;
      }
    }
  };
  applyWalls(mainWalls, floor.partitions, "main-wall-");
  if (snapshot.level === 0) applyWalls(annexWalls, draft.annexPartitions, "annex-wall-");
}

export function createVillaDocumentPort(host: VillaPortHost): DocumentPort {
  return {
    capabilities: villaCapabilities,
    getFloor: () => host.getFloor(),
    toast: message => host.toast(message),
    redraw: () => host.redraw(),
    envelope(level: number) {
      void level;
      const main = site.main;
      return { x0: main.x, x1: main.x + main.w, z0: main.z, z1: main.z + main.d };
    },
    readFloor(level: number): EditorFloorSnapshot {
      const draft = host.getDraft();
      const floor = draft.floors[level];
      const annex = level === 0;
      return {
        level,
        walls: [
          ...floor.partitions.map((w, i) => wallToEditor(w, i, false)),
          ...(annex ? draft.annexPartitions.map((w, i) => wallToEditor(w, i, true)) : []),
        ],
        rooms: [
          ...floor.rooms.map(r => roomToEditor(r, false)),
          ...(annex ? draft.annexRooms.map(r => roomToEditor(r, true)) : []),
        ],
        furniture: [
          ...floor.furniture.map((f, i) => furnitureToEditor(f, i, false)),
          ...(annex ? draft.annexFurniture.map((f, i) => furnitureToEditor(f, i, true)) : []),
        ],
      };
    },
    writeFloor(snapshot: EditorFloorSnapshot): boolean {
      if (host.applyEditorFloor) return host.applyEditorFloor(snapshot);
      try {
        const next = structuredClone(host.getDraft());
        applyEditorFloorSnapshot(next, snapshot);
        host.commitDraft(next);
        return true;
      } catch (error) {
        host.toast(error instanceof Error ? error.message : "无法保存本次修改");
        return false;
      }
    },
  };
}