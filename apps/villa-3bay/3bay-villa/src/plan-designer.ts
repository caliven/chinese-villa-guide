import { isHalfStoreyScheme } from "./construction-scheme";
import { createFurniture, type FurnitureKind } from "./furniture-catalog";
import { furnitureSymbol, planRoomColors, type PlanSource } from "./plan";
import { roomAreas } from "./design-data";
import { escapeHtml } from "./project-meta";
import {
  planDesignerHtml as sharedPlanDesignerHtml,
  libraryCardsHtml as sharedLibraryCardsHtml,
  villaDesignerLabels,
  designerIcon,
  type DesignerLabels,
  type LibraryCategory,
  type LibraryItem,
} from "../../../../packages/plan-editor/src/plan-designer.ts";


export type { LibraryCategory, LibraryItem };
export { designerIcon };

function labels(): DesignerLabels {
  return {
    ...villaDesignerLabels,
    statusLink: isHalfStoreyScheme ? "一二层与半层户型联动" : "三层户型联动",
    northHint: "南 ↑ · 西 →",
  };
}

export function planDesignerHtml(floorNames: string[]) {
  return sharedPlanDesignerHtml(floorNames, labels());
}

export function libraryCardsHtml(category: LibraryCategory, items: LibraryItem[]) {
  return sharedLibraryCardsHtml(category, items, {
    createFurniture: (kind, x, z) => createFurniture(kind as FurnitureKind, x, z),
    furnitureSymbolHtml: f => furnitureSymbol(f as Parameters<typeof furnitureSymbol>[0]),
  });
}

export function designerRoomListHtml(
  source: PlanSource,
  level: number,
  selectedId?: string,
  selectedAnnex = false,
) {
  const rows = (annex: boolean) => {
    const rooms = annex ? source.annexRooms : source.floor.rooms;
    const partitions = annex ? source.annexPartitions : source.floor.partitions;
    return rooms
      .filter((room) => room.kind !== "void")
      .map(
        (room) =>
          `<button type="button" class="designer-room-row${room.id === selectedId && annex === selectedAnnex ? " active" : ""}" data-designer-room="${escapeHtml(room.id)}" data-designer-annex="${annex}" title="选择${escapeHtml(room.name)}并编辑属性"><i style="background:${planRoomColors[room.kind]}"></i><span>${escapeHtml(room.name)}</span><b>${roomAreas(room, level, partitions).interior.toFixed(2)}</b></button>`,
      )
      .join("");
  };
  return `<div class="designer-room-group">主楼 · ${escapeHtml(source.floor.name)}</div>${rows(false) || '<p class="designer-note">暂无房间，绘制墙体后可自动生成。</p>'}${level === 0 ? `<div class="designer-room-group">辅楼 · 一层</div>${rows(true)}` : ""}`;
}
