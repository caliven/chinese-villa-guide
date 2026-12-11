export { PlanCanvas, fitCanvasView, zoomCanvasView, measuredPoint, type CanvasView } from "./plan-canvas.ts";
export { patchPlanDrawing } from "./plan-dom.ts";
export {
  planDesignerHtml, libraryCardsHtml, designerIcon,
  villaDesignerLabels, duplexDesignerLabels,
  type LibraryCategory, type LibraryItem, type DesignerLabels, type FurniturePreview,
} from "./plan-designer.ts";
export { floorplanFurniture, floorplanCategories, getFloorplanFurniture } from "./floorplan-catalog.ts";
export {
  loadingOverlayHtml,
  withLoadingOverlay,
  LOADING_SCENE_BUILD,
  LOADING_SCENE_UPDATE,
  LOADING_PLAN,
} from "./loading-overlay.ts";
export { escapeHtml, formatMm } from "./escape.ts";
export { renderDrawGuide, paintGuide, type DrawGuide } from "./guides.ts";
export {
  PlanSession, roomFromRect, rectFromRoom,
  type PlanSessionOptions, type SessionTool, type SessionSelection,
} from "./plan-session.ts";
export {
  snapFurnitureDrag, snapOrthoWallEnd, wallEdgeAnchors, findRoomAt,
  MAGNET_SNAP_GAP, MAGNET_CENTER_GAP, MAGNET_GUIDE_PREVIEW_GAP,
} from "./snap.ts";
export type {
  DocumentPort, EditorCapabilities, EditorFloorSnapshot, EditorFurniture, EditorOpening,
  EditorPoint, EditorRoom, EditorWall, EditorWallRole,
} from "./document.ts";
export {
  roomSelectionChrome, furnitureSelectionChrome,
  type SelectionRect, type Corner, type RoomSelectionOptions,
} from "./selection-chrome.ts";
export { NUDGE_STEP_MM, NUDGE_SHIFT_STEP_MM } from "./plan-session.ts";
