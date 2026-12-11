import "./villa-base.css";
import "./plan-designer.css";
import "./style.css";
import "./special-drawings.css";
import { PlanCanvas } from "./plan-canvas";
import { patchPlanDrawing } from "./plan-dom";
import { withLoadingOverlay } from "./loading-overlay";
import { NUDGE_SHIFT_STEP_MM, NUDGE_STEP_MM, PlanSession, type SessionTool } from "../../../packages/plan-editor/src/plan-session.ts";

import { escapeHtml, formatMm } from "./units";
import {
  blankDraft, defaultDimensions, firstFloorFootprintAreaM2, floorNames, lengthOf, newDraft, openingPoint, parseDimensions, resolveVilla, widthOf,
  type LayoutDraft, type Point, type Scope, type Unit, type VillaDimensions,
} from "./layout";
import { buildFloorModel, scopeBounds } from "./model";
import { bearingFromOldHouseOffset, formatBearingOffset, oldHouseBearing, oldHouseDirection, type SiteMode } from "./orientation";
import { buildSiteModel, plotEastDepthForFront, plotMetrics, proposedPlacement } from "./site-model";
import { parseSite, plotKeys, siteKeys, surveyRuns } from "./site-settings";
import { floorPlan, type PlanOptions } from "./plan";
import { appHtml, icon, tabs, type Tab } from "./ui";
import { VillaViewer, type CameraName } from "./viewer";
import { createVersionControls, layoutVersionDialogHtml } from "./version-controls.ts";
import { bindCourtyardDimensions, renderSpecialDrawing, specialDrawingSvg, type SpecialDrawing, type RoofView, type ElevationView } from "./special-drawings.ts";
import { LayoutChange, entityTitle, findEntity, roomKinds, type Entity } from "./layout-edit.ts";
import { createDuplexPlugin, duplexMeta } from "./plugin.ts";
import { markSchemeDirty } from "../../../packages/villa-shell/src/events.ts";
import {
  installVillaAssetBase,
  uninstallVillaAssetBase,
  rewriteMountedAssetAttrs,
} from "../../../packages/villa-shell/src/asset-base.ts";
import {
  isShellHostRuntime,
  setHostDimensionsDrawerOpen,
} from "../../../packages/villa-shell/src/dimensions-dock.ts";
import { centerOf } from "./editor-geometry.ts";
import { canRemove, inspectorHtml, roomListHtml } from "./editor-inspector.ts";
import { libraryCardsHtml, type LibraryCategory } from "./plan-designer.ts";
import { floorplanFurniture } from "./floorplan-catalog.ts";
import { type FurnitureKind } from "./furniture-catalog.ts";
import { OPENING_KINDS, openingLabels, type OpeningKind } from "./openings.ts";
import type { WallRole } from "./layout.ts";

export type VillaMountHandle = {
  openDimensions: () => void;
  setTab: (tab: string) => void;
  unmount: () => void;
  getDocumentPort?: () => import("../../../packages/plan-editor/src/document.ts").DocumentPort | null;
};

/** 挂到宿主内容区或独立 #app。宿主设置 globalThis.__VILLA_SHELL_HOST__=true 后由壳调用。 */
export async function mountDuplexApp(
  root: HTMLElement,
  options: { tab?: string; assetBase?: string } = {},
): Promise<VillaMountHandle> {
const $ = <T extends HTMLElement = HTMLElement>(id: string) => {
  const scoped = root.querySelector<HTMLElement>(`#${CSS.escape(id)}`);
  return (scoped ?? document.getElementById(id)) as T;
};

const shellEmbed =
  Boolean((globalThis as { __VILLA_SHELL_HOST__?: boolean }).__VILLA_SHELL_HOST__) ||
  new URLSearchParams(location.search).get("embed") === "1";
if (shellEmbed) document.body.classList.add("shell-embed");
if (options.assetBase) installVillaAssetBase(options.assetBase);

root.innerHTML = appHtml({ shellEmbed }) + layoutVersionDialogHtml + `<dialog id="room-notes-dialog" class="layout-version-dialog" aria-labelledby="room-notes-title">
  <form id="room-notes-form">
    <h2 id="room-notes-title">房间深化意见</h2>
    <ul id="room-notes-list"></ul>
    <label class="select-label">新增本层意见<textarea id="room-note-text" maxlength="1000" rows="4" required></textarea></label>
    <div class="layout-version-dialog-actions"><button type="button" class="secondary-button" id="room-notes-close">关闭</button>
      <button type="submit" class="secondary-button">添加到户型草稿</button></div>
  </form>
</dialog>`;

let activeTab: Tab = "model";
let siteMode: SiteMode = "proposed";
let scope: Scope = "all";
let activeFloor = 0;
let planMode: "2d" | "3d" = "2d";
let editing = false;
let tool: "select" | LibraryCategory = "select";
let libraryCategory: LibraryCategory = "furniture";
let modelKind = "partition";
let search = "";
let categoryFilter = "全部";
let snap = true;
let special: SpecialDrawing | null = null;
let roofView: RoofView = "roof";
let elevationView: ElevationView = "front";
let specialZoom = 1;
let wallCut = true;
let exploded = false;
let modelAssemblyMode = false;
let modelExploded = false;
let night = false;
let cameraMode: "orbit" | "top" = "orbit";
const display = { dims:true, labels:true, furniture:true, hideRoundTables:false, grid:true, wallWidths:false, chairClearance:true, useClearance:false };
let selected: string | null = null;
const multiSelection = new Set<string>();
let copiedSelection: Entity | undefined;
let start: Point | null = null;
let dimensions = defaultDimensions;
let draft = blankDraft();
let villa = resolveVilla(dimensions, draft);
const undo: LayoutDraft[] = [];
const redo: LayoutDraft[] = [];
let siteViewer: Promise<VillaViewer | undefined> | undefined;
let floorViewer: Promise<VillaViewer | undefined> | undefined;
let siteRender = 0;
let floorRender = 0;

const drawingHost = $("plan-drawing");
bindCourtyardDimensions(drawingHost);
const planVisible = () => activeTab === "floor" && planMode === "2d";
const canvas = new PlanCanvas(drawingHost, {
  active: () => planVisible() && !special,
  selecting: () => !editing || tool === "select",
  clearSelection: () => selectEntity(null),
  viewChanged: percent => {
    $("plan-zoom-reset").textContent = `${percent}%`;
    const svg = drawingHost.querySelector<SVGSVGElement>("svg");
    const unit = svg && svg.viewBox.baseVal.width / (svg.clientWidth || 1);
    if (!unit) return;
    const scale = unit * 75;
    const mm = [100, 250, 500, 1000, 2000, 5000, 10000].find(n => n >= scale) ?? 20000;
    $("editor-scale-value").textContent = `${mm} mm`;
    $("editor-scale-line").style.width = `${mm / unit}px`;
  },
});

let planSession: PlanSession | null = null;

function selectButtons(group: string, value: string) {
  for (const button of document.querySelectorAll<HTMLButtonElement>(`[data-${group}]`)) {
    const active = button.getAttribute(`data-${group}`) === value;
    button.classList.toggle("active", active);
    button.setAttribute("aria-pressed", String(active));
  }
}

function drawPlan() {
  if (special) {
    patchPlanDrawing(drawingHost, renderSpecialDrawing(villa, special, roofView, elevationView));
    applySpecialZoom();
  } else {
    const options: PlanOptions = { ...display, selected, multiSelection, start: null, editing, tool };
    patchPlanDrawing(drawingHost, floorPlan(villa, activeFloor, scope, options));
    const svg = drawingHost.querySelector("svg");
    if (svg) {
      canvas.sync(svg, ["all", "left", "right"].indexOf(scope) * floorNames.length + activeFloor);
      if (editing) planSession?.bind(svg);
    }
  }
  syncInspector();
}

function syncInspector() {
  const item = special ? undefined : findEntity(villa, activeFloor, selected);
  const props = $("layout-inspector");
  props.hidden = !item;
  $("designer-inspector-empty").hidden = Boolean(item);
  if (item) {
    const html = inspectorHtml(item, editing);
    if (props.dataset.rendered !== html) { props.innerHTML = html; props.dataset.rendered = html; }
  }
  const bar = $("editor-selection-bar");
  bar.hidden = !item || !editing;
  if (item) {
    $("editor-selection-title").textContent = multiSelection.size > 1 ? `已选 ${multiSelection.size} 项` : entityTitle(item);
    bar.querySelector<HTMLElement>('[data-editor-action="delete"]')!.hidden = !canRemove(item);
    bar.querySelector<HTMLElement>('[data-editor-action="duplicate"]')!.hidden = item.type === "stair" || !canRemove(item);
    for (const el of bar.querySelectorAll<HTMLElement>('[data-editor-action^="rotate"]')) el.hidden = item.type !== "furniture";
  }
  const floor = villa.floors[activeFloor];
  const rooms = floor.rooms.filter(room => scope === "all" || room.unit === scope);
  $("designer-room-list").innerHTML = roomListHtml(floor, scope, selected);
  $("designer-plan-stats").innerHTML = `<div><small>本层家具</small><b>${floor.furniture.length}</b></div>
    <div><small>卧室</small><b>${rooms.filter(room => room.bedroom).length}</b></div>`;
  $("designer-building-area").textContent = `层高 ${floor.height} mm · 首层投影（含中开间外凸） ${firstFloorFootprintAreaM2(dimensions).toFixed(1)} ㎡`;
  $("layout-undo").toggleAttribute("disabled", !editing || undo.length === 0);
  $("layout-redo").toggleAttribute("disabled", !editing || redo.length === 0);
  $("layout-save").toggleAttribute("disabled", !editing || versions.busy);
}

function syncLibrary() {
  const category = libraryCategory;
  const label = { wall: "墙体库", room: "房间库", door: "门窗库", furniture: "家具库" }[category];
  $("layout-palette-label").textContent = label;
  $("designer-library-filters").hidden = category !== "furniture";
  const choices = category === "wall" ? [["partition","隔墙"],["bearing","承重墙"],["virtual","虚拟墙"]]
    : category === "room" ? roomKinds : category === "door" ? OPENING_KINDS.map(kind => [kind,openingLabels[kind]])
    : floorplanFurniture.filter(f => categoryFilter === "全部" || f.category === categoryFilter).map(f => [f.id,f.name]);
  const items = choices.filter(([,text]) => !search || text.toLowerCase().includes(search))
    .map(([value,text]) => ({ value,text,active:tool === category && modelKind === value }));
  $("layout-palette-chips").innerHTML = libraryCardsHtml(category, items);
  $("designer-library-count").textContent = String(items.length);
  $("designer-library-empty").hidden = items.length !== 0;
  $("layout-palette-hint").textContent = tool === "select"
    ? "编辑：⌘S 保存 · Esc 取消／连按两下回「选择」· 右键同取消 · 吸附可关 · Shift 多选 · 方向键微调"
    : category === "wall" ? "点两端绘制，或从素材库拖入；Esc 取消"
    : category === "door" ? "点击墙线放置；放完自动回「选择」· Esc 取消"
    : "选择模型后点击画布或拖入；放完自动回「选择」· Esc 取消";
  selectButtons("edit-tool", tool);
  for (const button of document.querySelectorAll<HTMLElement>("[data-edit-tool][aria-expanded]")) {
    button.setAttribute("aria-expanded", String(button.dataset.editTool === tool));
  }
}

let selectingFromSession = false;

/** 仅切换选中高亮，避免每次点选都整页重生成 SVG（卡顿主因）。 */
function applySelectionHighlight() {
  const svg = drawingHost.querySelector("svg");
  if (!svg) return false;
  const active = new Set<string>(multiSelection);
  if (selected) active.add(selected);
  for (const el of svg.querySelectorAll<SVGElement>("[data-edit]")) {
    el.classList.toggle("is-selected", active.has(el.dataset.edit ?? ""));
  }
  return true;
}

async function selectEntity(key: string | null, additive = false) {
  if (!additive || !key) multiSelection.clear();
  if (key && additive) {
    if (selected) multiSelection.add(selected);
    if (multiSelection.has(key) && key !== selected) multiSelection.delete(key);
    else multiSelection.add(key);
  }
  selected = key;
  if (planSession && !selectingFromSession) planSession.selectKey(key, additive, true);
  if (planMode === "3d") {
    syncInspector();
    (await floorViewer)?.setSelection(selected);
  } else if (planVisible() && !special) {
    // 编辑态需要手柄／选中框 markup，仍全量重绘；浏览态只改 class。
    if (editing) drawPlan();
    else {
      if (!applySelectionHighlight()) drawPlan();
      else syncInspector();
    }
  }
}

async function mountViewer(host: string, loading: string, cutaway: boolean) {
  const overlay = $(loading);
  const compass = cutaway ? null : document.getElementById("compass-arrow");
  try {
    return await withLoadingOverlay(overlay, overlay.querySelector("[data-loading-text]")!.textContent!,
      () => new VillaViewer($(host), cutaway, compass
        ? angle => compass.setAttribute("transform", `rotate(${angle} 26 26)`)
        : undefined));
  } catch (error) {
    console.error(error);
    overlay.querySelector("[data-loading-text]")!.textContent = "当前浏览器无法显示三维模型。";
    overlay.classList.add("is-error");
    overlay.hidden = false;
  }
}

function syncAssemblyChrome() {
  const assemblyAvailable = activeTab === "model" && siteMode === "proposed" && !proposedPlacement(villa).issue;
  const inAssemblyMode = assemblyAvailable && modelAssemblyMode;
  const modeButton = $<HTMLButtonElement>("assembly-mode");
  const assemblyButton = $<HTMLButtonElement>("model-explode");
  modeButton.hidden = !assemblyAvailable;
  const modeAction = inAssemblyMode ? "退出拆分模式" : "进入拆分模式";
  modeButton.innerHTML = icon(inAssemblyMode ? "assembly-exit" : "assembly-enter");
  modeButton.title = modeAction;
  modeButton.setAttribute("aria-label", modeAction);
  modeButton.setAttribute("aria-pressed", String(inAssemblyMode));
  // 展开／合拢仅在拆分模式内提供，退出模式始终保留独立入口。
  assemblyButton.hidden = !inAssemblyMode;
  const assemblyAction = modelExploded ? "合拢模型" : "展开模型";
  assemblyButton.innerHTML = icon(modelExploded ? "assembly-collapse" : "assembly-explode");
  assemblyButton.title = assemblyAction;
  assemblyButton.setAttribute("aria-label", assemblyAction);
  assemblyButton.setAttribute("aria-pressed", String(inAssemblyMode && modelExploded));
}

async function refreshSite() {
  const render = ++siteRender;
  const checked = (id: string) => $<HTMLInputElement>(id).checked;
  const existing = siteMode === "existing";
  const { pose, issue, rearGap, westGap } = proposedPlacement(villa);
  if (existing || issue) {
    modelAssemblyMode = false;
    modelExploded = false;
  }
  const showContext = checked("site-context") && !modelAssemblyMode;
  const showPlot = checked("site-plot") && (showContext || existing || Boolean(issue)) && !modelAssemblyMode;
  $("roof").toggleAttribute("disabled", existing || Boolean(issue));
  $("site-context").toggleAttribute("disabled", existing || Boolean(issue) || modelAssemblyMode);
  $("site-plot").toggleAttribute("disabled", !showContext && !existing && !issue || modelAssemblyMode);
  const { site } = dimensions;
  const offset = site.houseBearingOffset;
  $("site-bearing").textContent = existing ? `${oldHouseDirection} ${oldHouseBearing}°`
    : `${bearingFromOldHouseOffset(offset)}°（较老宅 ${formatBearingOffset(offset)}）`;
  $("site-reference-label").textContent = existing ? "老宅主体" : issue ? "西侧邻房最小间距" : "西侧邻房实际间距";
  $("site-reference").textContent = existing
    ? `${formatMm(site.houseWidth)} × ${formatMm(site.houseDepth)} mm` : `${formatMm(westGap)} mm`;
  $("site-plot-area").textContent = `${plotMetrics(site).area.toFixed(2)} ㎡`;
  const plotDescription = showPlot ? "金黄色区域为自家宅基地。" : "";
  $("site-description").textContent = plotDescription + (existing ? ""
    : issue ? `新宅未落位。${issue}可在尺寸设置中调整建筑参数。`
    : modelAssemblyMode ? (modelExploded ? "拆分展开中 · 可合拢或退出拆分模式。" : "拆分模式 · 点击展开可拉开各构件。")
    : `新宅外墙至岩坎最近约 ${formatMm(Math.round(rearGap / 10) * 10)} mm。`);
  $("site-width").textContent = `${formatMm(villa.width)} mm`;
  $("site-depth").textContent = `${formatMm(dimensions.depth)} mm`;
  $("site-rise").textContent = `${formatMm(dimensions.entryRise)} mm`;
  $("site-area").innerHTML = `${firstFloorFootprintAreaM2(dimensions).toFixed(1)}<span>m²</span>`;
  syncAssemblyChrome();
  siteViewer ??= mountViewer("viewport", "site-loading", false);
  const viewer = await siteViewer;
  if (viewer && render === siteRender && activeTab === "model") {
    viewer.frameSite(siteMode, pose, site.houseDepth, site.houseHeight);
    viewer.setModel(buildSiteModel(villa, siteMode, checked("roof"), showContext || existing, showPlot));
    viewer.setAssemblyState({ mode: modelAssemblyMode, exploded: modelExploded });
  }
}

async function refreshFloor(reframe = false) {
  const render = ++floorRender;
  if (planMode === "2d") { drawPlan(); return; }
  syncInspector();
  floorViewer ??= mountViewer("designer-scene-host", "plan-loading", true);
  const viewer = await floorViewer;
  if (viewer && activeTab === "floor" && planMode === "3d" && render === floorRender && !viewer.isWalking()) {
    const [left, right] = scopeBounds(villa, activeFloor, scope);
    viewer.setModel(buildFloorModel(villa, scope, activeFloor, {
      cut: wallCut, editor: true, explode: exploded, furniture: display.furniture, labels: display.labels, hideRoundTables:display.hideRoundTables,
    }));
    if (reframe) viewer.frameFloor((left+right)/2, dimensions.depth,
      exploded ? villa.floors[activeFloor].base - villa.floors[0].base : 0);
    viewer.setSelection(selected);
    sync3DEditor(viewer);
  }
}

let floorDragFrame = 0;
let floorDragPending: { key: string; delta: Point; shift: boolean } | null = null;
function sync3DEditor(viewer: VillaViewer) {
  viewer.setFloorEditor(editing ? {
    select: selectEntity,
    draggable: key => {
      const item = findEntity(villa, activeFloor, key);
      return !!item && (item.type === "furniture" || item.type === "room") && !exploded;
    },
    move: (key, delta, shift) => {
      // 同帧内累加位移，避免三维拖动每像素整层重建。
      if (floorDragPending?.key === key) {
        floorDragPending.delta = { x: floorDragPending.delta.x + delta.x, z: floorDragPending.delta.z + delta.z };
        floorDragPending.shift = shift;
      } else floorDragPending = { key, delta: { ...delta }, shift };
      if (floorDragFrame) return;
      floorDragFrame = requestAnimationFrame(() => {
        floorDragFrame = 0;
        const pending = floorDragPending;
        floorDragPending = null;
        if (!pending) return;
        const item = findEntity(villa, activeFloor, pending.key);
        if (item) edit(change => { change.move(item, pending.delta, snap && !pending.shift); return pending.key; });
      });
    },
    ...(tool === "select" || exploded ? {} : { place: (point: Point) => place(point) }),
  } : { select: selectEntity });
}

function showTab(tab: Tab) {
  if (tab !== "floor") void leaveWalk();
  activeTab = tab;
  const url = new URL(location.href);
  if (tab === "model") url.searchParams.delete("tab");
  else url.searchParams.set("tab", tab);
  history.replaceState(null, "", url);
  selectButtons("tab", tab);
  $("model-stage").hidden = tab !== "model";
  $("site-inspector").hidden = tab !== "model";
  $("plan-panel").hidden = tab !== "floor";
  $("originals-panel").hidden = tab !== "originals";
  document.querySelector<HTMLElement>(".stage")!.hidden = tab === "originals";
  document.body.classList.toggle("plan-designer", tab === "floor");
  if (tab === "model") void refreshSite();
  if (tab === "floor") void refreshFloor(true);
  if (tab === "originals") {
    const frame = $<HTMLIFrameElement>("originals-frame");
    if (!frame.hasAttribute("src")) {
      frame.src = isShellHostRuntime()
        ? "/villa-5bay/original-materials/index.html"
        : `${import.meta.env.DEV ? "/" : "./"}original-materials/index.html`;
    }
  }
}

function syncPlanChrome() {
  const three = planMode === "3d";
  const panel = $("plan-panel");
  panel.classList.toggle("is-special-drawing", Boolean(special));
  panel.classList.toggle("is-editing", editing);
  $("toggle-layout-edit").hidden = Boolean(special);
  $("toggle-layout-edit").classList.toggle("active", editing);
  $("toggle-layout-edit").setAttribute("aria-pressed", String(editing));
  $("toggle-layout-edit").textContent = editing ? "退出编辑" : "编辑布局";
  // 与实景一致：户型页始终显示编辑条／素材库；未编辑时部分按钮禁用。
  $("layout-edit-bar").hidden = Boolean(special);
  $("layout-palette").hidden = Boolean(special);
  $("editor-plan-tools").hidden = three || Boolean(special);
  $("editor-plan-scale").hidden = three || Boolean(special);
  $("designer-scene").hidden = !three;
  $("plan-drawing").hidden = three;
  document.querySelector<HTMLElement>(".plan-zoom-controls")!.hidden = three;
  $("plan-orient-hint").textContent = special === "courtyard" ? "北 ↑" : special === "elevation" ? "正投影" : "入口 ↓";
  selectButtons("plan-mode", planMode);
  selectButtons("floor", special === "courtyard" ? "-1" : special ? "" : String(activeFloor));
  for (const [id, value] of [["roof-plan", special === "roof"], ["elevation-plan", special === "elevation"]] as const) {
    const el = document.querySelector<HTMLElement>(`[data-${id}]`)!;
    el.classList.toggle("active", value);
    el.setAttribute("aria-pressed", String(value));
  }
}

function setPlanMode(mode: typeof planMode) {
  void leaveWalk();
  planMode = mode;
  if (mode === "3d") special = null;
  start = null;
  canvas.setMode("select");
  syncPlanChrome();
  void refreshFloor(true);
}

function setEditing(on: boolean) {
  if (on && special) special = null;
  editing = on;
  tool = "select";
  start = null;
  planSession?.setTool("select");
  planSession?.cancelWallDraft();
  if (!on) {
    selected = null;
    multiSelection.clear();
    planSession?.dispose();
  }
  syncPlanChrome();
  syncLibrary();
  void refreshFloor();
}

function changeDrawing(drawing: SpecialDrawing | null) {
  void leaveWalk();
  if (special !== drawing) specialZoom = 1;
  special = drawing;
  if (drawing) { planMode = "2d"; editing = false; tool = "select"; }
  start = null;
  selected = null;
  multiSelection.clear();
  canvas.setMode("select");
  syncPlanChrome();
  void refreshFloor(true);
}

const inputs = (ids: string[]) => ids.map(id => $<HTMLInputElement>(id));
const bayInputs = inputs(["bay-1", "bay-2", "bay-3", "bay-4", "bay-5"]);
const heightInputs = inputs(["height-1", "height-2", "height-3"]);
const extras = inputs(["depth", "rise", "eave", "crown"]);
const facadeInputs = inputs([
  "facade-column-proj",
  "facade-recess-side",
  "facade-recess-outer",
  "facade-column-w",
  "facade-column-d",
  "facade-mid-eave",
]);
const siteInputs = inputs(siteKeys.map(key => `site-param-${key}`));
const frontWidthInput = $<HTMLInputElement>("plot-front-width");
let frontWidthEdited = false;

function readParamNumber(input: HTMLInputElement) {
  const text = input.value.trim().replace(/[，．。,]/g, ".").replace(/[−－]/g, "-");
  const value = Number(text);
  if (!text || !Number.isFinite(value)) throw new Error(`请填写有效数字：${input.closest("label")?.childNodes[0]?.textContent?.toString().trim() || input.id}`);
  return Math.round(value);
}

function readSiteInputs() {
  const site = parseSite(Object.fromEntries(siteKeys.map((key, i) => [key, readParamNumber(siteInputs[i])])));
  if (!frontWidthEdited) return site;
  return parseSite({ ...site, plotEastDepth: plotEastDepthForFront(site, readParamNumber(frontWidthInput)) });
}

function updateDimensionsMeta(area?: number) {
  try {
    const draftSize = {
      bays: bayInputs.map(input => Number(input.value)),
      depth: Number(extras[0].value),
      site: readSiteInputs(),
    };
    const width = draftSize.bays.every(Number.isFinite) ? draftSize.bays.reduce((sum, bay) => sum + bay, 0) : widthOf(dimensions);
    $("dimensions-meta-width").textContent = formatMm(Number.isFinite(width) ? width : widthOf(dimensions));
    $("dimensions-meta-depth").textContent = formatMm(Number.isFinite(draftSize.depth) ? draftSize.depth : dimensions.depth);
    $("dimensions-meta-bearing").textContent = formatBearingOffset(
      Number.isFinite(draftSize.site.houseBearingOffset) ? draftSize.site.houseBearingOffset : dimensions.site.houseBearingOffset);
    if (area != null) $("dimensions-meta-plot").textContent = area.toFixed(1);
    else {
      try { $("dimensions-meta-plot").textContent = plotMetrics(draftSize.site).area.toFixed(1); }
      catch { $("dimensions-meta-plot").textContent = "—"; }
    }
  } catch {
    $("dimensions-meta-width").textContent = formatMm(widthOf(dimensions));
    $("dimensions-meta-depth").textContent = formatMm(dimensions.depth);
    $("dimensions-meta-bearing").textContent = formatBearingOffset(dimensions.site.houseBearingOffset);
    try { $("dimensions-meta-plot").textContent = plotMetrics(dimensions.site).area.toFixed(1); }
    catch { $("dimensions-meta-plot").textContent = "—"; }
  }
}

function showSurveyRuns() {
  try {
    const settings = readSiteInputs();
    const { east, diagonal } = surveyRuns(settings);
    const { frontWidth, westDepth, eastDepth, area } = plotMetrics(settings);
    if (!frontWidthEdited) frontWidthInput.value = String(Math.round(frontWidth));
    const roadLimited = settings.plotWestDepth - westDepth >= 0.5 || settings.plotEastDepth - eastDepth >= 0.5;
    $("plot-runs").textContent = `实际边长（mm） 后界 ${formatMm(settings.plotRearWidth)} · 西侧 ${formatMm(westDepth)} · 东侧 ${formatMm(eastDepth)} · 临路斜边 ${formatMm(frontWidth)}。面积 ${area.toFixed(2)} ㎡。${roadLimited ? "进深已按路肩收限。" : ""}`;
    $("survey-runs").textContent = `图纸联动尺寸：东侧至老宅后墙 ${formatMm(east)}，临路斜边约 ${formatMm(diagonal)} mm。`;
    updateDimensionsMeta(area);
  } catch (error) {
    $("survey-runs").textContent = "填入有效的场地尺寸后显示联动读数。";
    $("plot-runs").textContent = error instanceof Error ? error.message : "请检查宅基地边长。";
    updateDimensionsMeta();
  }
}

function fillDimensions() {
  frontWidthEdited = false;
  const values = [...dimensions.bays, ...dimensions.heights, dimensions.depth, dimensions.entryRise, dimensions.eave, dimensions.crownRise];
  [...bayInputs, ...heightInputs, ...extras].forEach((input, i) => { input.value = String(values[i]); });
  const f = dimensions.facade;
  const facadeValues = [f.columnProjection, f.recessSide, f.recessOuter, f.columnWidth, f.columnDepth, f.midEave];
  facadeInputs.forEach((input, i) => { input.value = String(facadeValues[i]); });
  siteInputs.forEach((input, i) => { input.value = String(dimensions.site[siteKeys[i]]); });
  showSurveyRuns();
}

function readDimensions() {
  const [depth, entryRise, eave, crownRise] = extras.map(readParamNumber);
  const [columnProjection, recessSide, recessOuter, columnWidth, columnDepth, midEave] = facadeInputs.map(readParamNumber);
  return parseDimensions({
    bays: bayInputs.map(readParamNumber),
    heights: heightInputs.map(readParamNumber),
    depth,
    entryRise,
    eave,
    crownRise,
    facade: {
      steppedFront: true,
      columnProjection,
      recessSide,
      recessOuter,
      columnWidth,
      columnDepth,
      midEave,
    },
    site: readSiteInputs(),
  });
}

function update(nextDimensions: VillaDimensions, nextDraft: LayoutDraft, keepSelection = false) {
  const resolved = resolveVilla(nextDimensions, nextDraft);
  const resized = nextDimensions !== dimensions;
  dimensions = nextDimensions;
  draft = nextDraft;
  villa = resolved;
  start = null;
  if (!keepSelection) { selected = null; multiSelection.clear(); }
  if (activeTab === "floor") {
    void refreshFloor(resized);
    if (resized && planVisible() && !special) canvas.fit();
  }
  if (activeTab === "model") void refreshSite();
}

/** 与三开间一致：连按两下 Esc（450ms 内）取消选中并回到「选择」。 */
const LAYOUT_DOUBLE_ESC_MS = 450;
let lastLayoutEscAt = 0;

function edit(action: (change: LayoutChange) => string | null | undefined): string | null | undefined | false {
  if (versions.busy || !editing || special) return false;
  try {
    const change = new LayoutChange(draft, villa, activeFloor, scope);
    const selection = action(change);
    if (JSON.stringify(change.draft) === JSON.stringify(draft)) return false;
    const previous = draft;
    update(dimensions, change.draft, true);
    undo.push(previous);
    if (undo.length > 60) undo.shift();
    redo.length = 0;
    selected = selection === undefined ? selected : selection;
    multiSelection.clear();
    if (selected) multiSelection.add(selected);
    if (planSession) planSession.selectKey(selected, false, true);
    void refreshFloor();
    versions.tell("户型", "户型已修改，可保存版本。");
    return selected;
  } catch (error) {
    start = null;
    versions.tellError("户型", error);
    delete $("layout-inspector").dataset.rendered;
    if (planVisible()) drawPlan(); else syncInspector();
    return false;
  }
}

const versions = createVersionControls({
  getDimensions: () => dimensions,
  getDraft: () => draft,
  readDimensions,
  apply: (nextDimensions, nextDraft, { resetHistory, fillDimensions: refill }) => {
    update(nextDimensions, nextDraft);
    if (resetHistory) { undo.length = redo.length = 0; syncInspector(); }
    if (refill) fillDimensions();
  },
  onLayoutCreated: () => setEditing(true),
  canSaveLayout: () => editing,
});

function applyDimensions() {
  if (versions.busy) return;
  const panel = $("dimensions-panel");
  const busy = $("dimensions-busy");
  const error = $("dimensions-error");
  panel.classList.add("is-busy");
  busy.hidden = false;
  error.hidden = true;
  try {
    update(readDimensions(), draft);
    fillDimensions();
    versions.markSelected("尺寸", "");
    versions.tell("尺寸", "已应用建筑与场地尺寸，可保存版本。");
  } catch (err) {
    versions.tellError("尺寸", err);
    error.hidden = false;
    error.textContent = err instanceof Error ? err.message : "应用失败。";
    const message = err instanceof Error ? err.message : "";
    const pane = message.includes("开间") || message.includes("进深") || message.includes("层高") || message.includes("出檐") || message.includes("官帽")
      ? $("size-pane-building")
      : message.includes("宅基地") || message.includes("临路") ? $("size-pane-plot")
        : message.includes("朝向") || message.includes("西侧") || message.includes("屋后") ? $("size-pane-placement")
          : undefined;
    if (pane) selectSizeTab($(pane.getAttribute("aria-labelledby")!) as HTMLButtonElement);
  } finally {
    panel.classList.remove("is-busy");
    busy.hidden = true;
  }
}
$("dimensions-apply").addEventListener("click", () => applyDimensions());
for (const [index, input] of bayInputs.entries()) {
  input.addEventListener("input", () => { bayInputs[4 - index].value = input.value; });
}
for (const [i, input] of siteInputs.entries()) input.addEventListener("input", () => {
  if (plotKeys.some(key => key === siteKeys[i])) frontWidthEdited = false;
  showSurveyRuns();
});
frontWidthInput.addEventListener("input", () => { frontWidthEdited = true; showSurveyRuns(); });
frontWidthInput.addEventListener("change", () => {
  try {
    $<HTMLInputElement>("site-param-plotEastDepth").value = String(readSiteInputs().plotEastDepth);
    frontWidthEdited = false;
    showSurveyRuns();
  } catch { /* 保留输入，显示边长校验结果。 */ }
});

const sizeTabs = Array.from($("dimensions-panel").querySelectorAll<HTMLButtonElement>("[data-size-tab]"));
function selectSizeTab(tab: HTMLButtonElement) {
  const id = tab.dataset.sizeTab;
  for (const button of sizeTabs) {
    const selected = button === tab;
    button.classList.toggle("active", selected);
    button.setAttribute("aria-selected", String(selected));
    button.tabIndex = selected ? 0 : -1;
  }
  for (const pane of $("dimensions-panel").querySelectorAll<HTMLElement>("[data-size-pane]")) {
    const on = pane.dataset.sizePane === id;
    pane.classList.toggle("active", on);
    pane.hidden = !on;
  }
}
for (const [i, tab] of sizeTabs.entries()) {
  tab.addEventListener("click", () => selectSizeTab(tab));
  tab.addEventListener("keydown", event => {
    const count = sizeTabs.length;
    const indices: Record<string, number> = { ArrowLeft: (i + count - 1) % count, ArrowRight: (i + 1) % count, Home: 0, End: count - 1 };
    if (!Object.hasOwn(indices, event.key)) return;
    event.preventDefault();
    const next = sizeTabs[indices[event.key]];
    selectSizeTab(next);
    next.focus();
  });
}

let paramsPanelTrigger: HTMLElement | null = null;
function positionParamsFloat() {
  const panel = $("params-float");
  if (!panel || panel.hasAttribute("hidden")) return;
  const margin = 12;
  const preferredWidth = Math.min(810, window.innerWidth - margin * 2);
  if (shellEmbed) {
    panel.style.top = `${margin}px`;
    panel.style.left = `${Math.max(margin, window.innerWidth - preferredWidth - margin)}px`;
    panel.style.width = `${preferredWidth}px`;
    panel.style.maxHeight = `${Math.round(Math.max(240, window.innerHeight - margin * 2))}px`;
    return;
  }
  const toggle = $("open-params-panel");
  const header = document.querySelector(".app-header");
  if (!header) return;
  const headerRect = header.getBoundingClientRect();
  const toggleRect = toggle.getBoundingClientRect();
  const right = Math.min(window.innerWidth - margin, toggleRect.right);
  const left = Math.max(margin, right - preferredWidth);
  panel.style.top = `${Math.round(headerRect.bottom)}px`;
  panel.style.left = `${Math.round(left)}px`;
  panel.style.width = `${Math.round(Math.min(preferredWidth, window.innerWidth - left - margin))}px`;
  panel.style.maxHeight = `${Math.round(Math.max(240, window.innerHeight - headerRect.bottom - margin))}px`;
}

function setParamsPanelOpen(open: boolean) {
  const panel = document.getElementById("params-float");
  if (!panel) return;
  const toggle = document.getElementById("open-params-panel");
  if (open) {
    const active = document.activeElement;
    paramsPanelTrigger = active instanceof HTMLElement ? active : toggle;
  }
  toggle?.classList.toggle("active", open);
  toggle?.setAttribute("aria-pressed", String(open));
  if (isShellHostRuntime()) {
    setHostDimensionsDrawerOpen(open);
    fillDimensions();
    if (open) {
      const firstField = panel.querySelector<HTMLInputElement>("input:not([type=file])");
      firstField?.focus({ preventScroll: true });
    } else {
      paramsPanelTrigger?.focus({ preventScroll: true });
      paramsPanelTrigger = null;
    }
    return;
  }
  panel.hidden = !open;
  if (open) {
    fillDimensions();
    positionParamsFloat();
    const firstField = panel.querySelector<HTMLInputElement>("input:not([type=file])");
    firstField?.focus({ preventScroll: true });
  } else {
    paramsPanelTrigger?.focus({ preventScroll: true });
    paramsPanelTrigger = null;
  }
}

document.getElementById("open-params-panel")?.addEventListener("click", () => {
  const panel = document.getElementById("params-float");
  setParamsPanelOpen(Boolean(panel?.hasAttribute("hidden") || panel?.hidden));
});
$("open-params-from-inspector").addEventListener("click", () => setParamsPanelOpen(true));
window.addEventListener("message", event => {
  if (event.data?.type !== "villa-shell-open-dimensions") return;
  setParamsPanelOpen(true);
});
document.getElementById("params-float")?.addEventListener("click", event => {
  if ((event.target as HTMLElement | null)?.closest?.("[data-params-close]")) setParamsPanelOpen(false);
});
document.addEventListener("pointerdown", event => {
  const panel = document.getElementById("params-float");
  if (!panel || panel.hidden || panel.hasAttribute("hidden")) return;
  if (isShellHostRuntime()) {
    // 壳内抽屉：仅点关闭／顶栏按钮，不因点舞台误关
    return;
  }
  const target = event.target as Element | null;
  if (!target || panel.contains(target)) return;
  if (target.closest("#open-params-panel, #open-params-from-inspector")) return;
  setParamsPanelOpen(false);
});
document.addEventListener("keydown", event => {
  const panel = document.getElementById("params-float");
  if (event.key !== "Escape" || !panel || panel.hidden || panel.hasAttribute("hidden")) return;
  event.stopPropagation();
  setParamsPanelOpen(false);
});
window.addEventListener("resize", () => {
  const panel = document.getElementById("params-float");
  if (panel && !panel.hidden && !isShellHostRuntime()) positionParamsFloat();
});
$("dimensions-reset").addEventListener("click", () => {
  if (versions.busy) return;
  if (!window.confirm("确定恢复正式默认尺寸？当前面板中未应用的修改将被替换。")) return;
  try {
    update(defaultDimensions, draft);
    fillDimensions();
    versions.markSelected("尺寸", "");
    versions.tell("尺寸", "已恢复正式默认尺寸，可保存版本。");
  } catch (error) { versions.tellError("尺寸", error); }
});
for (const input of [...bayInputs, ...extras, ...siteInputs.filter((_, i) => siteKeys[i] === "houseBearingOffset")]) {
  input.addEventListener("input", () => updateDimensionsMeta());
}

function worldPoint(event: MouseEvent): Point | null {
  const matrix = drawingHost.querySelector<SVGGElement>(".plan-world")?.getScreenCTM();
  if (!matrix) return null;
  const p = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse());
  return { x: Math.round(p.x), z: Math.round(-p.y) };
}

function place(point: Point, other?: Point, shift = false) {
  const [left, right] = scopeBounds(villa, activeFloor, scope);
  // 一层门厅外凸在 z<0；允许点到凸段墙／地，否则放不了门窗。
  const frontOut = activeFloor === 0 && dimensions.facade.steppedFront
    ? Math.max(0, dimensions.facade.columnProjection)
    : 0;
  if (point.x < left || point.x > right || point.z < -frontOut || point.z > dimensions.depth) return;
  const useSnap = snap && !shift;
  const placing = tool;
  let result: string | null | undefined | false = false;
  if (placing === "wall") {
    result = edit(change => change.addWall(point, other ?? point, modelKind as WallRole, useSnap));
  } else if (placing === "furniture") {
    result = edit(change => change.addFurniture(point, modelKind as FurnitureKind, useSnap));
  } else if (placing === "door") {
    result = edit(change => change.addOpening(point, modelKind as OpeningKind));
  } else if (placing === "room") {
    result = edit(change => change.addRoom(point, modelKind, other));
  }
  // 与三开间一致：放置成功后选中新对象并回到「选择」，避免连点墙再叠一门。
  // edit() 已 refresh，此处勿再全量刷新。
  if (result !== false && placing !== "select") setTool("select", undefined, { refresh: false });
}

const duplexPlugin = createDuplexPlugin({
  getDraft: () => draft,
  getVilla: () => villa,
  getFloor: () => activeFloor,
  getScope: () => scope,
  commitDraft: next => {
    if (versions.busy || !editing || special) return;
    const previous = draft;
    update(dimensions, next, true);
    undo.push(previous);
    if (undo.length > 60) undo.shift();
    redo.length = 0;
    void refreshFloor();
    versions.tell("户型", "户型已修改，可保存版本。");
    markSchemeDirty(duplexMeta.id, "layout");
  },
  redraw: () => { if (planVisible() && !special) drawPlan(); else syncInspector(); },
  toast: message => versions.tell("户型", message),
});
const duplexPort = duplexPlugin.createDocumentPort({
  getFloor: () => activeFloor,
  redraw: () => { if (planVisible() && !special) drawPlan(); else syncInspector(); },
  toast: message => versions.tell("户型", message),
});

planSession = new PlanSession({
  port: duplexPort,
  host: drawingHost,
  flipZ: true,
  active: () => editing && !special && planVisible() && canvas.mode === "select",
  worldPoint,
  onSelection: (key, additive) => {
    selectingFromSession = true;
    void selectEntity(key, additive).finally(() => { selectingFromSession = false; });
  },
  placeFurniture: (point, kind) => {
    modelKind = kind;
    tool = "furniture";
    place(point);
  },
  placeOpening: (point, kind) => {
    modelKind = kind;
    tool = "door";
    place(point);
  },
  placeRoom: (a, b, kind) => {
    if (kind) modelKind = kind;
    tool = "room";
    place(a, b);
  },
  addWall: (a, b, role) => {
    modelKind = role;
    tool = "wall";
    place(a, b);
  },
  furnitureKind: () => modelKind,
  wallRole: () => modelKind,
  openingKind: () => modelKind,
  roomKind: () => modelKind,
});

drawingHost.addEventListener("click", event => {
  const hit = (event.target as Element).closest<HTMLElement>("button,[data-edit]");
  if (special) {
    if (hit?.dataset.roofDrawingView) { roofView = hit.dataset.roofDrawingView as RoofView; drawPlan(); }
    if (hit?.dataset.elevationView) { elevationView = hit.dataset.elevationView as ElevationView; drawPlan(); }
    if (hit?.hasAttribute("data-download-special-drawing")) {
      const { svg, filename } = specialDrawingSvg(villa, special, roofView, elevationView);
      saveFile(new Blob([svg], { type: "image/svg+xml" }), filename);
    }
    return;
  }
  if (!editing && planVisible() && canvas.mode === "select" && hit?.dataset.edit) {
    void selectEntity(hit.dataset.edit, event.shiftKey || event.metaKey || event.ctrlKey);
  }
});

function saveFile(blob: Blob, filename: string) {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href),1000);
}

const dropType = "application/x-duplex-model";
$("layout-palette").addEventListener("dragstart", event => {
  const chip = (event.target as Element).closest<HTMLElement>("[data-palette-kind]");
  if (!chip || !event.dataTransfer) return;
  event.dataTransfer.setData(dropType,`${chip.dataset.paletteCategory}:${chip.dataset.paletteKind}`);
  event.dataTransfer.effectAllowed = "copy";
  $("plan-panel").classList.add("focus-palette-dragging");
});
$("layout-palette").addEventListener("dragend", () => $("plan-panel").classList.remove("focus-palette-dragging"));
for (const host of [drawingHost,$("designer-scene-host")]) {
  host.addEventListener("dragover", event => {
    if (event.dataTransfer?.types.includes(dropType)) event.preventDefault();
  });
  host.addEventListener("drop", async event => {
    const payload = event.dataTransfer?.getData(dropType);
    if (!payload) return;
    event.preventDefault();
    const [category, kind] = payload.split(":");
    setTool(category as LibraryCategory,kind);
    if (host === drawingHost) {
      const point = worldPoint(event);
      if (point) place(point, tool === "wall" ? { x:point.x+1400,z:point.z } : undefined,event.shiftKey);
    } else {
      const point = (await floorViewer)?.floorPoint(event.clientX,event.clientY);
      if (point) place(point,tool === "wall" ? { x:point.x+1400,z:point.z } : undefined,event.shiftKey);
    }
  });
}

function setTool(next: typeof tool, kind?: string, opts?: { refresh?: boolean }) {
  if (special) return;
  // 纯「选择」不自动进入编辑；墙／门窗／房间／家具或点「编辑布局」才进入。
  if (!editing) {
    if (next === "select") {
      tool = "select";
      start = null;
      canvas.setMode("select");
      syncLibrary();
      return;
    }
    setEditing(true);
  }
  tool = next;
  start = null;
  planSession?.setTool((next === "select" ? "select" : next) as SessionTool);
  planSession?.cancelWallDraft();
  if (next !== "select") {
    libraryCategory = next;
    modelKind = kind ?? ({ wall:"partition", room:"living", door:"door", furniture:floorplanFurniture[0].id }[next]);
    if (exploded) { exploded = false; $("designer-explode").setAttribute("aria-pressed","false"); }
  }
  canvas.setMode("select");
  syncLibrary();
  if (opts?.refresh === false) return;
  void refreshFloor();
}

function bindGroup(name: string, action: (value: string) => void) {
  for (const button of document.querySelectorAll<HTMLButtonElement>(`[data-${name}]`)) {
    button.addEventListener("click", () => action(button.getAttribute(`data-${name}`)!));
  }
}

bindGroup("tab", value => showTab(value as Tab));
bindGroup("site-mode", value => { siteMode = value as SiteMode; selectButtons("site-mode", value); void refreshSite(); });
bindGroup("camera", async value => { selectButtons("camera", value); (await siteViewer)?.setCamera(value as CameraName); });
bindGroup("plan-mode", value => setPlanMode(value as typeof planMode));
bindGroup("floor", value => {
  if (value === "-1") changeDrawing("courtyard");
  else { activeFloor = Number(value); changeDrawing(null); }
});
$("designer-scope").addEventListener("change", event => {
  scope = (event.target as HTMLSelectElement).value as Scope;
  changeDrawing(null);
});
document.querySelector("[data-roof-plan]")!.addEventListener("click", () => changeDrawing("roof"));
document.querySelector("[data-elevation-plan]")!.addEventListener("click", () => changeDrawing("elevation"));
bindGroup("canvas-tool", value => canvas.setMode(value as typeof canvas.mode));
bindGroup("edit-tool", value => setTool(value as typeof tool));
bindGroup("auto-rooms", value => {
  if (!editing) setEditing(true);
  edit(change => { change.autoRooms(value as Unit); return null; });
  $("editor-plan-tools").querySelector("details")?.removeAttribute("open");
});
bindGroup("library-group", value => { categoryFilter = value; selectButtons("library-group", value); syncLibrary(); });
$("designer-library-search").addEventListener("input", event => {
  search = (event.target as HTMLInputElement).value.trim().toLowerCase();
  syncLibrary();
});
$("layout-palette-chips").addEventListener("click", event => {
  const model = (event.target as Element).closest<HTMLElement>("[data-palette-kind]");
  if (model) setTool(model.dataset.paletteCategory as LibraryCategory,model.dataset.paletteKind);
});
$("designer-room-list").addEventListener("click", event => {
  const row = (event.target as Element).closest<HTMLElement>("[data-designer-room]");
  if (row) void selectEntity(`room:${row.dataset.designerRoom}`,event.shiftKey);
});

for (const id of ["roof", "site-context", "site-plot"]) $(id).addEventListener("change", () => void refreshSite());
$("model-explode").addEventListener("click", () => {
  modelAssemblyMode = true;
  modelExploded = !modelExploded;
  void refreshSite();
});
$("assembly-mode").addEventListener("click", () => {
  modelAssemblyMode = !modelAssemblyMode;
  modelExploded = modelAssemblyMode;
  void refreshSite();
});
$("reset-camera").addEventListener("click", async () => (await siteViewer)?.setCamera());
$("fullscreen").addEventListener("click", () => {
  if (document.fullscreenElement) void document.exitFullscreen();
  else void document.querySelector<HTMLElement>(".stage")?.requestFullscreen();
});
function applySpecialZoom() {
  const paper = drawingHost.querySelector<HTMLElement>(".duplex-drawing-paper");
  if (paper) paper.style.width = `${Math.round(specialZoom * 100)}%`;
  $("plan-zoom-reset").textContent = `${Math.round(specialZoom*100)}%`;
}
for (const [id,factor] of [["plan-zoom-reset",0],["plan-zoom-in",1.25],["plan-zoom-out",.8]] as const) {
  $(id).addEventListener("click", () => {
    if (special) {
      specialZoom = factor ? Math.max(.5,Math.min(4,specialZoom*factor)) : 1;
      applySpecialZoom();
    } else if (factor) canvas.zoom(1/factor); else canvas.fit();
  });
}
$("plan-focus-toggle").addEventListener("click", () => {
  const enabled = document.body.classList.toggle("plan-editor-focus");
  $("plan-focus-toggle").setAttribute("aria-pressed",String(enabled));
  if (!enabled) $("plan-panel").classList.remove("focus-show-palette","focus-show-properties");
});
$("designer-palette-edge").addEventListener("click", () => $("plan-panel").classList.toggle("focus-show-palette"));
$("toggle-layout-edit").addEventListener("click", () => setEditing(!editing));
$("layout-magnet-snap").addEventListener("click", () => {
  snap = !snap;
  if (planSession) planSession.magnetSnap = snap;
  $("layout-magnet-snap").setAttribute("aria-pressed",String(snap));
  $("layout-magnet-snap").classList.toggle("active",snap);
});
bindGroup("designer-layer", key => {
  const layer = key as "dims" | "labels" | "furniture" | "grid";
  display[layer] = !display[layer];
  document.querySelector(`[data-designer-layer="${key}"]`)!.setAttribute("aria-pressed",String(display[layer]));
  $("plan-panel").classList.toggle("designer-hide-grid", !display.grid);
  void refreshFloor();
});
bindGroup("designer-display", key => {
  const layer = key === "chair-clearance" ? "chairClearance" : "useClearance";
  display[layer] = !display[layer];
  document.querySelector(`[data-designer-display="${key}"]`)!.setAttribute("aria-pressed",String(display[layer]));
  void refreshFloor();
});
$("toggle-wall-width").addEventListener("click", () => {
  display.wallWidths = !display.wallWidths;
  $("toggle-wall-width").setAttribute("aria-pressed",String(display.wallWidths));
  void refreshFloor();
});

function historyStep(from: LayoutDraft[], to: LayoutDraft[]) {
  if (versions.busy || !editing || !from.length) return;
  const next = from.at(-1)!;
  try {
    const previous = draft;
    update(dimensions,next);
    from.pop();
    to.push(previous);
    versions.tell("户型","户型已修改，可保存版本。");
    syncInspector();
  } catch (error) { versions.tellError("户型",error); }
}
$("layout-undo").addEventListener("click", () => historyStep(undo,redo));
$("layout-redo").addEventListener("click", () => historyStep(redo,undo));

function adjust(action: (change: LayoutChange, item: Entity) => string | null | undefined) {
  const item = findEntity(villa,activeFloor,selected);
  if (item) edit(change => action(change,item));
}
$("layout-inspector").addEventListener("change", event => {
  const field = event.target as HTMLInputElement | HTMLSelectElement;
  if (!field.name || !field.validity.valid) return;
  adjust((change,item) => { change.update(item,{ [field.name]:field.value }); return selected; });
});
$("layout-inspector").addEventListener("submit", event => event.preventDefault());
$("layout-inspector").addEventListener("click", event => {
  const alignment = (event.target as HTMLElement).closest<HTMLElement>("[data-wall-align]")?.dataset.wallAlign;
  if (alignment) {
    adjust((change,item) => {
      if (item.type === "wall") change.alignWall(item.item, alignment as "near" | "center" | "far");
      return selected;
    });
    return;
  }
  const center = (event.target as HTMLElement).closest<HTMLElement>("[data-center]")?.dataset.center;
  if (!center) return;
  adjust((change,item) => {
    if (item.type === "opening") change.update(item,{ at:String(lengthOf(item.wall.a,item.wall.b)/2) });
    if (item.type === "furniture") {
      const {x,z} = item.item;
      const room = villa.floors[activeFloor].rooms.find(r => r.kind !== "void" && x >= r.rect.x0 && x <= r.rect.x1 && z >= r.rect.z0 && z <= r.rect.z1);
      if (!room) throw new Error("家具当前未落在可识别的房间内。");
      const c = centerOf(room.rect);
      change.move(item,{ x:c.x-x,z:c.z-z },false);
    }
    return selected;
  });
});
const notes = $<HTMLDialogElement>("room-notes-dialog");
function refreshNotes() {
  $("room-notes-title").textContent = `${floorNames[activeFloor]} · 房间深化意见`;
  $("room-notes-list").innerHTML = (draft.floors[activeFloor].notes ?? []).map(note =>
    `<li>${escapeHtml(note.text)}</li>`).join("");
}
$("designer-dining-mode").addEventListener("change", event => {
  display.hideRoundTables = (event.target as HTMLSelectElement).value === "daily";
  void refreshFloor();
});
$("designer-room-notes").addEventListener("click", () => {
  refreshNotes();
  notes.showModal();
});
$("room-notes-close").addEventListener("click", () => notes.close());
$("room-notes-form").addEventListener("submit", event => {
  event.preventDefault();
  const field = $<HTMLTextAreaElement>("room-note-text"), text = field.value.trim();
  if (!text) return;
  if (!editing) setEditing(true);
  edit(change => { change.roomNote(text); });
  field.value = "";
  refreshNotes();
});

const inspector = $("layout-inspector");
$("designer-inspector-float").addEventListener("click", () => {
  const floating = inspector.classList.toggle("layout-inspector-float");
  $("plan-panel").classList.toggle("focus-show-floating-inspector",floating);
  $("designer-inspector-float").setAttribute("aria-pressed",String(floating));
  inspector.style.removeProperty("left");
  inspector.style.removeProperty("top");
});
inspector.addEventListener("pointerdown", event => {
  if (!inspector.classList.contains("layout-inspector-float") || !(event.target as Element).closest("legend")) return;
  const box = inspector.getBoundingClientRect(), startX = event.clientX, startY = event.clientY;
  inspector.setPointerCapture(event.pointerId);
  const move = (e: PointerEvent) => {
    inspector.style.left = `${Math.max(0,Math.min(innerWidth-box.width,box.left+e.clientX-startX))}px`;
    inspector.style.top = `${Math.max(0,Math.min(innerHeight-60,box.top+e.clientY-startY))}px`;
  };
  inspector.addEventListener("pointermove",move);
  inspector.addEventListener("lostpointercapture",() => inspector.removeEventListener("pointermove",move),{ once:true });
});
function removeSelection() {
  const keys = [...new Set([...multiSelection,selected])];
  const items = keys.map(key => findEntity(villa,activeFloor,key)).filter((entity): entity is Entity => Boolean(entity && canRemove(entity)));
  if (!items.length) return;
  edit(change => {
    const walls = new Set(items.filter(e => e.type === "wall").map(e => e.item.id));
    for (const item of items) if (item.type !== "opening" || !walls.has(item.wall.id)) change.remove(item);
    multiSelection.clear();
    return null;
  });
}

bindGroup("editor-action", action => {
  if (action === "delete") { removeSelection(); return; }
  if (action === "done") return void selectEntity(null);
  if (action === "focus") {
    const object = [...drawingHost.querySelectorAll<SVGElement>("[data-edit]")].find(el => el.dataset.edit === selected);
    if (object && planVisible()) canvas.focus(object.getBoundingClientRect());
    else if (planMode === "3d") void floorViewer?.then(viewer => viewer?.focusSelection());
    return;
  }
  adjust((change,item) => {
    if (action === "duplicate") return change.duplicate(item) ?? selected;
    if (item.type === "furniture") change.update(item,{ angle:String((item.item.rotation ?? 0)*180/Math.PI + (action === "rotate-left" ? -90 : 90)) });
    return selected;
  });
});

bindGroup("designer-camera", async value => {
  await leaveWalk();
  cameraMode = value as typeof cameraMode;
  selectButtons("designer-camera",cameraMode);
  (await floorViewer)?.setFloorCamera(cameraMode);
});
bindGroup("editor-wall-height", value => {
  wallCut = value !== "full";
  selectButtons("editor-wall-height",value);
  void refreshFloor();
});
$("designer-explode").addEventListener("click", async () => {
  await leaveWalk();
  exploded = !exploded;
  if (exploded) tool = "select";
  syncLibrary();
  $("designer-explode").setAttribute("aria-pressed",String(exploded));
  void refreshFloor(true);
});
$("designer-night").addEventListener("click", async () => {
  night = !night;
  $("designer-night").setAttribute("aria-pressed",String(night));
  (await floorViewer)?.setNight(night);
});
$("designer-scene-export").addEventListener("click", async () => {
  await (await floorViewer)?.saveImage(`五开间别墅-${floorNames[activeFloor]}-三维.png`);
});

async function leaveWalk() {
  $("designer-walk-intro").hidden = true;
  (await floorViewer)?.stopWalk();
}
function walkChrome(on: boolean) {
  $("designer-walk-exit-wrap").hidden = !on;
  $("designer-walk-hint").hidden = !on;
  $("designer-walk").setAttribute("aria-pressed",String(on));
}
$("designer-walk").addEventListener("click", async () => {
  if ((await floorViewer)?.isWalking()) void leaveWalk();
  else $("designer-walk-intro").hidden = false;
});
$("designer-walk-cancel").addEventListener("click", () => { $("designer-walk-intro").hidden = true; });
$("designer-walk-exit").addEventListener("click", () => void leaveWalk());
$("designer-walk-start").addEventListener("click", async () => {
  const viewer = await floorViewer;
  if (!viewer) return;
  $("designer-walk-intro").hidden = true;
  const floor = villa.floors[activeFloor];
  const item = findEntity(villa,activeFloor,selected);
  const unit = activeFloor > 0 && scope === "all" ? "right" : scope;
  const entry = floor.walls.find(wall => wall.id === "front");
  const door = entry?.openings.find(o => o.label === (unit === "left" ? "左户正门" : unit === "right" ? "右户正门" : "堂屋正门"));
  const point = item?.type === "room" && item.item.kind !== "void" ? centerOf(item.item.rect)
    : door && entry ? { x:openingPoint(entry,door.at).x, z:900 }
    : { x:unit === "left" ? -villa.width/4 : unit === "right" ? villa.width/4 : 0, z:2800 };
  const on = viewer.startWalk(buildFloorModel(villa,"all",activeFloor,{ walk:true }), { ...point,y:floor.base,directionZ:1 },
    () => { walkChrome(false); void refreshFloor(); });
  walkChrome(on);
  if (!on) versions.tell("户型","当前位置没有可漫游的地面，请选择房间后重试。",true);
});

function cancelLayoutDraft() {
  planSession?.cancelWallDraft();
  if (start) { start = null; drawPlan(); }
}

function returnLayoutToSelect(clearSelection: boolean) {
  cancelLayoutDraft();
  if (clearSelection) void selectEntity(null);
  if (!editing) return;
  if (tool !== "select") setTool("select", undefined, { refresh: false });
  else syncLibrary();
}

document.addEventListener("contextmenu", event => {
  const target = event.target as Element | null;
  if (!target?.closest("#plan-drawing, #designer-scene-host")) return;
  if (!editing || special || activeTab !== "floor") return;
  event.preventDefault();
  returnLayoutToSelect(true);
  lastLayoutEscAt = performance.now();
  versions.tell("户型", "已取消并回到选择工具。");
});

document.addEventListener("keydown", event => {
  if (activeTab !== "floor" || (event.target as Element).closest("input,select,textarea,[contenteditable]")) return;
  if (event.key === "Escape") {
    event.preventDefault();
    if (!$("designer-walk-intro").hidden) { $("designer-walk-intro").hidden = true; return; }
    if (!document.getElementById("params-float")?.hidden) {
      setParamsPanelOpen(false);
      return;
    }
    if (!editing || special) return;
    cancelLayoutDraft();
    const now = performance.now();
    const doubleEsc = now - lastLayoutEscAt <= LAYOUT_DOUBLE_ESC_MS;
    lastLayoutEscAt = now;
    // 连按两下 Esc：取消选中并回「选择」（对齐三开间）。
    if (doubleEsc) {
      returnLayoutToSelect(true);
      return;
    }
    if (selected || multiSelection.size) {
      void selectEntity(null);
      return;
    }
    // 无选中时 Esc 取消当前放置工具。
    if (tool !== "select") setTool("select", undefined, { refresh: false });
    return;
  }
  if (special) return;
  if (event.key === "Delete" || event.key === "Backspace") {
    event.preventDefault();
    removeSelection();
  }
  if ((event.ctrlKey || event.metaKey) && editing && event.key.toLowerCase() === "c") {
    const item = findEntity(villa,activeFloor,selected);
    if (item && item.type !== "stair" && canRemove(item)) {
      event.preventDefault();
      copiedSelection = structuredClone(item);
    }
  }
  if ((event.ctrlKey || event.metaKey) && editing && event.key.toLowerCase() === "v" && copiedSelection) {
    event.preventDefault();
    const value = copiedSelection;
    const item = value.type === "opening" ? findEntity(villa,activeFloor,`opening:${value.item.id}`) : value;
    if (item) {
      const key = edit(change => change.duplicate(item));
      if (key !== false) setTool("select", undefined, { refresh: false });
    }
  }
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "z" && editing) {
    event.preventDefault();
    if (event.shiftKey) historyStep(redo,undo); else historyStep(undo,redo);
  }
  if ((event.ctrlKey || event.metaKey) && ["s","y"].includes(event.key.toLowerCase()) && editing) {
    event.preventDefault();
    if (event.key.toLowerCase() === "s") $("layout-save").click(); else historyStep(redo,undo);
  }
  if (!event.ctrlKey && !event.metaKey && planVisible() && ["v","h","m"].includes(event.key.toLowerCase())) {
    event.preventDefault();
    const mode = ({v:"select",h:"pan",m:"measure"} as const)[event.key.toLowerCase() as "v"|"h"|"m"];
    canvas.setMode(mode);
    // V：画布选择模式 + 布局工具回「选择」（对齐三开间）。
    if (mode === "select" && editing) setTool("select", undefined, { refresh: false });
  }
  if (!event.ctrlKey && !event.metaKey && editing && event.key.toLowerCase() === "r") {
    const item = findEntity(villa, activeFloor, selected);
    if (item?.type === "furniture") {
      event.preventDefault();
      edit(change => {
        change.update(item, { angle: String((item.item.rotation ?? 0) * 180 / Math.PI + (event.shiftKey ? -90 : 90)) });
        return selected;
      });
    }
  }
  const movement = ({ ArrowLeft:{x:-1,z:0}, ArrowRight:{x:1,z:0}, ArrowUp:{x:0,z:1}, ArrowDown:{x:0,z:-1} } as Record<string,Point>)[event.key];
  if (movement && selected && editing && planVisible()) {
    event.preventDefault();
    const step = event.shiftKey ? NUDGE_SHIFT_STEP_MM : NUDGE_STEP_MM;
    planSession?.nudge(movement.x * step, movement.z * step);
  }
});

if (options.assetBase) rewriteMountedAssetAttrs(root, options.assetBase);

async function initialize() {
  await versions.initialize();
  fillDimensions();
  syncLibrary();
  syncPlanChrome();
  const initialTab = options.tab ?? new URLSearchParams(location.search).get("tab");
  showTab(initialTab && Object.hasOwn(tabs, initialTab) ? initialTab as Tab : "model");
}

await initialize();

return {
  openDimensions: () => setParamsPanelOpen(true),
  setTab: (tab: string) => {
    if (Object.hasOwn(tabs, tab)) showTab(tab as Tab);
  },
  getDocumentPort: () => duplexPort,
  unmount: () => {
    planSession?.dispose();
    root.innerHTML = "";
    document.body.classList.remove("shell-embed");
    if (options.assetBase) uninstallVillaAssetBase();
  },
};
}

if (!(globalThis as { __VILLA_SHELL_HOST__?: boolean }).__VILLA_SHELL_HOST__) {
  void mountDuplexApp(document.getElementById("app")!);
}
