import { createFurniture, type FurnitureKind } from "./furniture-catalog.ts";
import { floorplanFurnitureSymbol } from "./floorplan-furniture.ts";
import {
  planDesignerHtml as sharedPlanDesignerHtml,
  libraryCardsHtml as sharedLibraryCardsHtml,
  duplexDesignerLabels,
  designerIcon,
  type LibraryCategory,
  type LibraryItem,
} from "../../../packages/plan-editor/src/plan-designer.ts";


export type { LibraryCategory, LibraryItem };
export { designerIcon };

export function planDesignerHtml(floorNames: string[]) {
  return sharedPlanDesignerHtml(floorNames, duplexDesignerLabels);
}

export function libraryCardsHtml(category: LibraryCategory, items: LibraryItem[]) {
  return sharedLibraryCardsHtml(category, items, {
    createFurniture: (kind, x, z) => createFurniture(kind as FurnitureKind, x, z),
    furnitureSymbolHtml: f => floorplanFurnitureSymbol(f as Parameters<typeof floorplanFurnitureSymbol>[0]) ?? "",
  });
}
