/**
 * 双排 DocumentPort：FloorEdits ↔ 中性几何；scope 过滤可见子集。
 */
import type {
  DocumentPort, EditorCapabilities, EditorFloorSnapshot, EditorFurniture, EditorRoom, EditorWall,
} from "../../../packages/plan-editor/src/document.ts";
import { rectFromRoom } from "../../../packages/plan-editor/src/plan-session.ts";

import {
  basePoint, lengthOf, thicknessOf, type LayoutDraft, type OpeningEdit, type PlacedFurniture, type Scope, type Unit, type Villa,
} from "./layout.ts";
import { scopeBounds } from "./model.ts";
import { roomToDraft } from "./editor-geometry.ts";
import type { FurnitureKind } from "./furniture-catalog.ts";


export const duplexCapabilities: EditorCapabilities = {
  annex: false,
  livingVoid: false,
  portico: false,
  units: true,
  exteriorManaged: true,
};

export type DuplexPortHost = {
  getDraft(): LayoutDraft;
  getVilla(): Villa;
  getFloor(): number;
  getScope(): Scope;
  /** 写回草稿并刷新；keepSelection 时勿清选中。 */
  commitDraft(draft: LayoutDraft): void;
  redraw(): void;
  toast(message: string): void;
};

function inX(x: number, x0: number, x1: number) {
  return x >= x0 - 1 && x <= x1 + 1;
}

function toEditorRoom(room: Villa["floors"][number]["rooms"][number]): EditorRoom {
  return {
    id: room.id,
    label: room.label,
    x: room.rect.x0,
    z: room.rect.z0,
    w: room.rect.x1 - room.rect.x0,
    d: room.rect.z1 - room.rect.z0,
    kind: room.kind,
    outline: room.outline,
    unit: room.unit,
  };
}

function toEditorFurniture(item: PlacedFurniture): EditorFurniture {
  return {
    id: item.id,
    kind: item.kind,
    x: item.x,
    z: item.z,
    w: item.w,
    d: item.d,
    rotation: item.rotation,
    label: item.label,
  };
}

function toEditorWall(wall: Villa["floors"][number]["walls"][number]): EditorWall {
  return {
    id: wall.id,
    a: { ...wall.a },
    b: { ...wall.b },
    role: wall.role,
    thickness: thicknessOf(wall) || undefined,
    exterior: wall.exterior,
    editable: wall.editable !== false && !wall.fixed && !wall.exterior,
    openings: wall.openings.map(o => ({
      id: o.id,
      at: o.at,
      width: o.width,
      bottom: o.bottom,
      height: o.height,
      kind: o.kind,
      label: o.label,
      hinge: o.hinge,
      side: o.side,
    })),
  };
}

export function createDuplexDocumentPort(host: DuplexPortHost): DocumentPort {
  const envelope = (level: number) => {
    const villa = host.getVilla();
    const [x0, x1] = scopeBounds(villa, level, host.getScope());
    const frontOut = level === 0 && villa.dimensions.facade.steppedFront
      ? Math.max(0, villa.dimensions.facade.columnProjection)
      : 0;
    return { x0, x1, z0: -frontOut, z1: villa.dimensions.depth };
  };

  return {
    capabilities: duplexCapabilities,
    getFloor: () => host.getFloor(),
    toast: message => host.toast(message),
    redraw: () => host.redraw(),
    envelope,
    readFloor(level: number): EditorFloorSnapshot {
      const villa = host.getVilla();
      const floor = villa.floors[level];
      const scope = host.getScope();
      const [x0, x1] = scopeBounds(villa, level, scope);
      const roomOk = (unit: string) => scope === "all" || unit === scope || unit === "shared";
      return {
        level,
        walls: floor.walls.filter(w => inX((w.a.x + w.b.x) / 2, x0, x1)).map(toEditorWall),
        rooms: floor.rooms.filter(r => roomOk(r.unit)).map(toEditorRoom),
        furniture: floor.furniture.filter(f => inX(f.x, x0, x1)).map(toEditorFurniture),
      };
    },
    writeFloor(snapshot: EditorFloorSnapshot): boolean {
      try {
        const villa = host.getVilla();
        const level = snapshot.level;
        const floor = villa.floors[level];
        const dims = villa.dimensions;
        const scope = host.getScope();
        const [x0, x1] = scopeBounds(villa, level, scope);
        const next = structuredClone(host.getDraft());
        const edits = next.floors[level];

        const keepFurniture = scope === "all"
          ? [] as PlacedFurniture[]
          : floor.furniture.filter(f => !inX(f.x, x0, x1));
        edits.furniture = [
          ...keepFurniture.map(f => ({ ...f, ...basePoint(f, dims) })),
          ...snapshot.furniture.map(f => {
            const prev = floor.furniture.find(p => p.id === f.id);
            const base: PlacedFurniture = prev
              ? { ...prev }
              : {
                  id: f.id,
                  kind: f.kind as FurnitureKind,
                  label: f.label ?? f.kind,
                  x: f.x,
                  z: f.z,
                  w: f.w,
                  d: f.d,
                  rotation: f.rotation,
                  mountHeight: 0,
                };
            return {
              ...base,
              ...basePoint({ x: f.x, z: f.z }, dims),
              w: f.w,
              d: f.d,
              rotation: f.rotation,
              label: f.label ?? base.label,
            };
          }),
        ];

        // 整层写回时以快照为准；局部 scope 保留其他户房间（shared 已在快照中）。
        const keepRooms = scope === "all"
          ? []
          : floor.rooms.filter(r => r.unit !== scope && r.unit !== "shared");

        const snapRooms = snapshot.rooms.map(r => {
          const prev = floor.rooms.find(p => p.id === r.id);
          const box = rectFromRoom(r);
          return roomToDraft({
            id: r.id,
            label: r.label,
            unit: (r.unit as Unit | "shared") ?? prev?.unit ?? (r.x < 0 ? "left" : "right"),
            rect: { x0: box.x0, z0: box.z0, x1: box.x1, z1: box.z1 },
            kind: r.kind ?? prev?.kind,
            outline: r.outline ?? prev?.outline,
            bedroom: r.kind === "bedroom" || r.kind === "elder" || prev?.bedroom,
            terrace: r.kind === "terrace" || prev?.terrace,
            railing: prev?.railing,
          }, dims);
        });
        edits.rooms = [
          ...keepRooms.map(r => roomToDraft(r, dims)),
          ...snapRooms,
        ];

        for (const wall of snapshot.walls) {
          const resolved = floor.walls.find(w => w.id === wall.id);
          if (!resolved) continue;
          if (wall.editable !== false && resolved.editable !== false && !resolved.fixed && !resolved.exterior) {
            const part = {
              id: wall.id,
              a: basePoint(wall.a, dims),
              b: basePoint(wall.b, dims),
              role: wall.role,
              thickness: wall.thickness,
            };
            const from = edits.partitions.findIndex((p, i) => (p.id ?? `added-${i}`) === wall.id);
            if (from >= 0) edits.partitions[from] = part;
            else {
              if (!edits.removedWalls.includes(wall.id)) edits.removedWalls.push(wall.id);
              edits.partitions.push(part);
            }
          }
          if (wall.openings) {
            const span = lengthOf(wall.a, wall.b) || 1;
            const prev = resolved.openings;
            const changed = wall.openings.some(o => {
              const before = prev.find(p => p.id === o.id);
              return !before || before.at !== o.at || before.width !== o.width;
            }) || wall.openings.length !== prev.length;
            if (changed) {
              const items: OpeningEdit[] = wall.openings.map(o => {
                const before = prev.find(p => p.id === o.id);
                return {
                  id: o.id,
                  fraction: o.at / span,
                  width: o.width,
                  bottom: o.bottom ?? before?.bottom ?? 0,
                  height: o.height ?? before?.height ?? 2200,
                  kind: (o.kind ?? before?.kind ?? "door") as OpeningEdit["kind"],
                  label: o.label ?? before?.label ?? "",
                  hinge: o.hinge ?? before?.hinge,
                  side: o.side ?? before?.side,
                };
              });
              edits.openings = (edits.openings ?? []).filter(entry => entry.wallId !== wall.id);
              edits.openings.push({ wallId: wall.id, items });
            }
          }
        }

        host.commitDraft(next);
        return true;
      } catch (error) {
        host.toast(error instanceof Error ? error.message : "无法保存本次修改");
        return false;
      }
    },
  };
}
