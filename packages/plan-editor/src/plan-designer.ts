import { LOADING_PLAN, loadingOverlayHtml } from "./loading-overlay.ts";
import { floorplanCategories, getFloorplanFurniture } from "./floorplan-catalog.ts";
import { escapeHtml, formatMm } from "./escape.ts";

export type LibraryCategory = "wall" | "room" | "door" | "furniture";
export type LibraryItem = { value: string; text: string; active: boolean };

export type DesignerLabels = {
  layoutSelectAria: string;
  autoRoomsPrimary: { value: string; label: string };
  autoRoomsSecondary: { value: string; label: string };
  northHint: string;
  walkHint: string;
  walkDescription: string;
  columnLegend: string;
  statusLink: string;
  diningLabel: string;
  diningOptions: { value: string; label: string }[];
  extraDisplayHtml?: string;
  roomNotesButton: string;
};

export const villaDesignerLabels: DesignerLabels = {
  layoutSelectAria: "选择已保存的户型版本（一二三楼一体）",
  autoRoomsPrimary: { value: "main", label: "生成／更新主楼房间" },
  autoRoomsSecondary: { value: "annex", label: "生成／更新辅楼房间" },
  northHint: "南 ↑",
  walkHint: "WASD / 方向键 移动 · 拖动鼠标转向 · Shift 快走 · 通楼门已开启可进辅楼 · Esc 退出",
  walkDescription: "从一楼中央大门内侧进入，可沿楼梯上下楼层",
  columnLegend: "门厅／官帽柱",
  statusLink: "三层户型联动",
  diningLabel: "辅楼前圆桌情景",
  diningOptions: [
    { value: "full", label: "室外圆桌 · 6座" },
    { value: "daily", label: "圆桌收起 · 日常" },
  ],
  roomNotesButton: '<button type="button" data-design-issue="D08">记录房间深化意见 ↗</button>',
};

export const duplexDesignerLabels: DesignerLabels = {
  layoutSelectAria: "选择已保存的户型版本（两户三层一体）",
  autoRoomsPrimary: { value: "left", label: "生成／更新左户房间" },
  autoRoomsSecondary: { value: "right", label: "生成／更新右户房间" },
  northHint: "入口 ↓",
  walkHint: "WASD / 方向键 移动 · 拖动鼠标转向 · Shift 快走 · 首层堂屋侧门可通两户 · Esc 退出",
  walkDescription: "从选定户的入口内侧进入，可沿楼梯上下楼层",
  columnLegend: "前立面／官帽柱",
  statusLink: "两户三层户型联动",
  diningLabel: "圆桌情景",
  diningOptions: [
    { value: "full", label: "显示圆桌" },
    { value: "daily", label: "圆桌收起" },
  ],
  extraDisplayHtml: '<label>查看范围<select id="designer-scope" aria-label="查看范围"><option value="all">整层</option><option value="left">左户</option><option value="right">右户</option></select></label>',
  roomNotesButton: '<button type="button" id="designer-room-notes">记录房间深化意见 ↗</button>',
};

const iconPaths: Record<string, string> = {
  select: '<path d="m5 3 12 9-6 1-3 6Z"/>',
  wall: '<rect x="4" y="3" width="12" height="14" rx="1"/><path d="M8 3v14m4-14v14"/>',
  room: '<rect x="3" y="3" width="14" height="14" rx="1"/><path d="M7 3v5h10M7 12v5"/>',
  door: '<path d="M4 17V3h12v14M8 17V5l8-2M11 10h1"/>',
  furniture: '<rect x="3" y="8" width="14" height="8" rx="2"/><path d="M5 8V4h10v4M3 12h14M5 16v2m10-2v2"/>',
  undo: '<path d="m7 3-4 4 4 4M3 7h8a6 6 0 0 1 0 12"/>',
  redo: '<path d="m13 3 4 4-4 4m4-4H9a6 6 0 0 0 0 12"/>',
  save: '<path d="M4 3h10l3 3v11H3V3Z"/><path d="M6 3v5h7V3M6 17v-6h8v6"/>',
  search: '<circle cx="8" cy="8" r="5"/><path d="m12 12 5 5"/>',
  expand: '<path d="M7 3H3v4m10-4h4v4M3 13v4h4m10-4v4h-4"/>',
  chevron: '<path d="m6 8 4 4 4-4"/>',
  pan: '<path d="M7 11V5a1.5 1.5 0 0 1 3 0v5-6a1.5 1.5 0 0 1 3 0v6-4a1.5 1.5 0 0 1 3 0v5-2a1.5 1.5 0 0 1 3 0v5c0 4-2 6-6 6-2 0-3-1-4-2l-4-5a1.5 1.5 0 0 1 2-2l2 2"/>',
  measure: '<path d="m3 13 10-10 5 5L8 18Zm3-3 2 2m1-5 2 2m1-5 2 2"/>',
  target: '<circle cx="10" cy="10" r="5"/><path d="M10 2v4m0 8v4M2 10h4m8 0h4"/>',
  orbit: '<circle cx="10" cy="10" r="3"/><path d="M10 3a7 7 0 0 1 7 7M10 17a7 7 0 0 1-7-7"/><path d="m15.5 4.5 1.5 3 3-1.5M4.5 15.5l-1.5-3-3 1.5"/>',
  topview: '<rect x="4" y="5" width="12" height="10" rx="1"/><path d="M10 2v3m0 10v3M7 17l3 2 3-2"/>',
  walk: '<circle cx="10" cy="4.5" r="2"/><path d="m10 7.5-2.5 3.5 2 1.5L8 17m2-9.5 2.5 3.5-1.5 2L14 17"/>',
  night: '<path d="M13 3.5A7 7 0 1 0 16.5 13 5.5 5.5 0 0 1 13 3.5Z"/>',
  "walk-exit": '<path d="M4 4h7v12H4Zm7 6h6m-2.5-2.5L17 10l-2.5 2.5"/>',
  "cut-wall": '<path d="M4 4h4v12H4Zm8 0h4v12h-4"/><path d="M10 5v2m0 3v2m0 3v2"/>',
  "full-wall": '<rect x="5" y="3" width="10" height="14" rx="1"/><path d="M5 8h10M5 13h10"/>',
  explode: '<rect x="4" y="3" width="12" height="4" rx="1"/><rect x="4" y="8" width="12" height="4" rx="1"/><rect x="4" y="13" width="12" height="4" rx="1"/>',
  image: '<rect x="3" y="5" width="14" height="11" rx="1.5"/><circle cx="7.5" cy="9" r="1.5"/><path d="m9 14 2.5-3 2 2.5L16 10"/>',
};

export function designerIcon(name: string) {
  return `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${iconPaths[name] ?? iconPaths.room}</svg>`;
}

export function planDesignerHtml(floorNames: string[], labels: DesignerLabels = villaDesignerLabels) {
  const tool = (value: string, label: string) =>
    `<button type="button" data-edit-tool="${value}" ${value === "select" ? 'class="active"' : `id="tool-${value}" aria-expanded="false"`}>${designerIcon(value)}${label}</button>`;
  const dining = labels.diningOptions.map(o => `<option value="${o.value}">${escapeHtml(o.label)}</option>`).join("");
  return `<div id="plan-panel" class="plan-panel designer-grid" hidden>
    <div class="plan-toolbar">
      <h1>户型设计</h1>
      <div class="designer-view-switch" role="group" aria-label="户型显示方式"><button type="button" data-plan-mode="2d" class="active" aria-pressed="true">2D 平面</button><button type="button" data-plan-mode="3d" aria-pressed="false">3D 场景</button></div>
      <div class="floor-pills"><button data-floor="-1" type="button">院坪</button>${floorNames.map((name, i) => `<button data-floor="${i}" type="button" class="${i === 0 ? "active" : ""}">${escapeHtml(name)}</button>`).join("")}<button data-roof-plan type="button">屋顶</button><button data-elevation-plan type="button">立面图</button></div>
      <div class="plan-toolbar-actions">
        <label class="layout-version-label"><span>选择户型</span><select id="layout-version-select" aria-label="${escapeHtml(labels.layoutSelectAria)}"><option value="">（当前草稿）</option></select></label>
        <details class="designer-file-menu"><summary>文件 ${designerIcon("chevron")}</summary><div class="designer-menu-pop">
          <button type="button" id="layout-new-version">新增户型</button><button type="button" id="layout-copy-version" title="复制当前三层户型，包含未保存的编辑">复制户型</button><button type="button" id="layout-rename-version">重命名</button><button type="button" id="layout-set-default" title="在当前浏览器中，刷新后自动载入此版本已保存的三层户型；未保存的编辑请先保存">设为默认户型</button><button type="button" id="layout-delete-version" class="designer-danger">删除版本</button>
          <hr/><button type="button" id="layout-export">导出定稿 JSON</button><label class="layout-file-button">导入 JSON<input type="file" id="layout-import" accept="application/json,.json"/></label><button type="button" id="layout-reset">恢复正式数据</button>
        </div></details>
        <button type="button" id="toggle-layout-edit" aria-pressed="false">编辑布局</button>
      </div>
    </div>
    <div id="layout-edit-bar" class="layout-edit-bar" hidden>
      <div class="layout-tools" role="toolbar" aria-label="布局编辑类别">${tool("select", "选择")}${tool("wall", "隔墙")}${tool("room", "房间")}${tool("door", "门窗")}${tool("furniture", "家具")}</div>
        <div class="designer-history"><button type="button" id="layout-magnet-snap" class="active" aria-pressed="true" title="墙体拖近同向墙线时对齐；墙端接外墙外皮或内墙中心线；Shift拖动暂时关闭">吸附对齐</button><button type="button" id="layout-undo">${designerIcon("undo")}撤销</button><button type="button" id="layout-redo">${designerIcon("redo")}重做</button><button type="button" id="layout-save" class="layout-save-btn">${designerIcon("save")}保存</button></div>
      <div class="designer-layers" role="group" aria-label="图纸显示图层">${[
        ["dims", "尺寸"], ["labels", "房间名"], ["furniture", "家具"], ["grid", "网格"],
      ].map(([value, text]) => `<button type="button" data-designer-layer="${value}" aria-pressed="true">${text}</button>`).join("")}<button type="button" id="toggle-wall-width" aria-pressed="false" title="显示墙厚毫米标注">墙厚</button></div>
    </div>
    ${loadingOverlayHtml({ id: "plan-loading", text: LOADING_PLAN, className: "plan-loading" })}
    <div class="plan-canvas-wrap">
      <button type="button" id="designer-palette-edge" class="designer-palette-edge" aria-label="显示模型素材库" title="移到左侧显示模型素材库"><span aria-hidden="true"></span></button>
      <aside id="layout-palette" class="layout-palette" aria-label="模型素材库">
        <div class="layout-palette-head"><strong id="layout-palette-label">家具库</strong><span id="designer-library-count"></span></div>
        <label class="designer-search">${designerIcon("search")}<input id="designer-library-search" type="search" placeholder="搜索模型" aria-label="搜索模型" autocomplete="off"/></label>
        <div class="designer-library-filters" id="designer-library-filters" role="group" aria-label="家具分类">${["全部", ...floorplanCategories].map((name, i) => `<button type="button" data-library-group="${name}" class="${i === 0 ? "active" : ""}" aria-pressed="${i === 0}">${name}</button>`).join("")}</div>
        <p id="layout-palette-hint" class="layout-palette-hint">选择模型后，拖到图纸放置</p>
        <div class="layout-palette-chips" id="layout-palette-chips" role="listbox" aria-label="可用模型"></div>
        <p id="designer-library-empty" class="designer-empty" hidden>没有匹配的模型</p>
      </aside>
      <div class="designer-canvas">
        <div class="plan-scroll" id="plan-drawing"></div>
        <div id="editor-plan-tools" class="editor-canvas-tools">
          <div class="editor-tool-group" role="toolbar" aria-label="画布操作">
            <button type="button" data-canvas-tool="select" aria-pressed="true" class="active" title="选择对象（V）">${designerIcon("select")}选择</button>
            <button type="button" data-canvas-tool="pan" aria-pressed="false" title="平移画布（H），也可按住空格或鼠标中键拖动">${designerIcon("pan")}平移</button>
            <button type="button" data-canvas-tool="measure" aria-pressed="false" title="临时测距（M）">${designerIcon("measure")}测距</button>
            <details class="editor-room-menu"><summary>自动成房 ${designerIcon("chevron")}</summary><div><button type="button" data-auto-rooms="${labels.autoRoomsPrimary.value}">${escapeHtml(labels.autoRoomsPrimary.label)}</button><button type="button" data-auto-rooms="${labels.autoRoomsSecondary.value}" id="editor-auto-annex">${escapeHtml(labels.autoRoomsSecondary.label)}</button></div></details>
          </div>
        </div>
        <p id="editor-mode-hint" class="editor-mode-hint" hidden></p>
        <div id="editor-plan-scale" class="editor-plan-scale"><span class="editor-north">${escapeHtml(labels.northHint)}</span><span id="editor-scale-value">1000 mm</span><i id="editor-scale-line"></i></div>
        <div id="designer-scene" class="designer-scene" hidden>
          <div id="designer-scene-host" class="designer-scene-host"></div>
          <div class="designer-scene-top">
            <div class="designer-scene-tools" role="group" aria-label="三维视图设置">
              <div class="designer-scene-tools-start">
                <div class="editor-tool-group"><button type="button" data-designer-camera="orbit" class="active" aria-pressed="true">${designerIcon("orbit")}环绕视角</button><button type="button" data-designer-camera="top" aria-pressed="false">${designerIcon("topview")}俯视</button><button type="button" id="designer-walk" aria-pressed="false">${designerIcon("walk")}漫游</button><button type="button" id="designer-night" aria-pressed="false">${designerIcon("night")}夜景</button></div>
                <div id="designer-walk-exit-wrap" class="editor-tool-group designer-walk-exit-wrap" hidden><button type="button" id="designer-walk-exit">${designerIcon("walk-exit")}退出漫游</button></div>
              </div>
              <div class="editor-tool-group"><button type="button" data-editor-wall-height="1200" class="active" aria-pressed="true">${designerIcon("cut-wall")}剖切墙</button><button type="button" data-editor-wall-height="full" aria-pressed="false">${designerIcon("full-wall")}全高墙</button><span class="editor-tool-separator"></span><button type="button" id="designer-explode" aria-pressed="false">${designerIcon("explode")}楼层分离</button><button type="button" id="designer-scene-export">${designerIcon("image")}保存图片</button></div>
            </div>
            <p id="designer-walk-hint" class="designer-walk-hint" hidden>${escapeHtml(labels.walkHint)}</p>
          </div>
          <p class="designer-scene-hint">拖动空白处旋转 · 右键平移 · 滚轮缩放 · 点选家具后可拖动摆放</p>
          <div id="designer-walk-intro" class="designer-walk-intro" hidden>
            <section class="designer-walk-card" role="dialog" aria-labelledby="designer-walk-title" aria-describedby="designer-walk-description">
              <h2 id="designer-walk-title">漫游模式</h2>
              <p id="designer-walk-description">${escapeHtml(labels.walkDescription)}</p>
              <p><kbd>W</kbd> <kbd>A</kbd> <kbd>S</kbd> <kbd>D</kbd> 或方向键移动 · 拖动鼠标转向</p>
              <p><kbd>Shift</kbd> 快走 · <kbd>Esc</kbd> 退出</p>
              <div class="designer-walk-actions"><button type="button" id="designer-walk-cancel">取消</button><button type="button" id="designer-walk-start">开始漫游</button></div>
            </section>
          </div>
        </div>
        <div id="editor-selection-bar" class="editor-selection-bar" role="toolbar" aria-label="选中对象快捷操作" hidden>
          <strong id="editor-selection-title"></strong><span class="editor-tool-separator"></span>
          <button type="button" data-editor-action="focus" title="定位选中对象">${designerIcon("target")}定位</button>
          <button type="button" data-editor-action="rotate-left">左转90°</button><button type="button" data-editor-action="rotate-right">右转90°</button>
          <button type="button" data-editor-action="duplicate">复制</button><button type="button" data-editor-action="delete" class="editor-action-danger">删除</button><button type="button" data-editor-action="done" class="editor-action-done">完成</button>
        </div>
        <div class="plan-zoom-controls" role="group" aria-label="平面图缩放"><button type="button" id="plan-zoom-out" aria-label="缩小">−</button><button type="button" id="plan-zoom-reset" title="适应窗口" aria-label="适应窗口">100%</button><button type="button" id="plan-zoom-in" aria-label="放大">+</button><button type="button" id="plan-focus-toggle" title="撑满编辑区域" aria-label="撑满编辑区域" aria-pressed="false">${designerIcon("expand")}</button></div>
      </div>
      <aside id="designer-properties" class="designer-properties" aria-label="属性与房间面积">
        <section class="designer-property-section"><div class="designer-section-heading"><h2>属性</h2><button type="button" id="designer-inspector-float" aria-pressed="false" title="将属性切换为可拖动浮窗">浮动</button></div><div id="designer-inspector-empty" class="designer-empty-selection">${designerIcon("select")}<span>选择画布中的对象以编辑属性</span></div><div id="layout-inspector" class="layout-inspector" hidden></div></section>
        <section class="designer-column-legend"><h2>柱位图例</h2><p><i class="column-swatch"></i>${escapeHtml(labels.columnLegend)} <i class="column-swatch short"></i>栏杆短柱</p><p class="designer-note">包角色块为饰件。柱位沿用模型示意，待结构设计确认；室内结构柱尚未布置。</p></section>
        <section><div class="designer-section-heading"><h2>房间面积</h2><span>净空 · ㎡</span></div><div id="designer-room-list"></div><p class="designer-note">按当前房间轮廓与模型墙厚计算，未扣柱梁、装修与设备；非建筑面积认定。</p></section>
        <section><h2>方案统计</h2><div id="designer-plan-stats" class="designer-plan-stats"></div><p id="designer-building-area" class="designer-note"></p></section>
        <section class="designer-display-options"><h2>显示设置</h2><button type="button" data-designer-display="chair-clearance" aria-pressed="true" title="圆桌桌缘外550 mm的拉椅讨论留位；随桌子位置和直径变化">餐厅拉椅范围</button><button type="button" data-designer-display="room-clearance" aria-pressed="false">家具使用讨论留位</button>${labels.extraDisplayHtml ?? ""}<label>${escapeHtml(labels.diningLabel)}<select id="designer-dining-mode" aria-label="${escapeHtml(labels.diningLabel)}">${dining}</select></label>${labels.roomNotesButton}</section>
      </aside>
    </div>
    <div class="designer-status"><span id="plan-orient-hint">${escapeHtml(labels.northHint)}</span><span>单位 mm</span><span>${escapeHtml(labels.statusLink)}</span><span id="layout-save-status" class="layout-save-status" aria-live="polite"></span><span id="designer-status-hint" class="designer-status-hint">选择模型后拖入图纸 · Ctrl/⌘ + 滚轮缩放</span><span>概念方案 · 待实测与设计</span></div>
  </div>`;
}

export type FurniturePreview = {
  createFurniture: (kind: string, x: number, z: number) => { kind: string; w: number; d: number } | null;
  furnitureSymbolHtml: (f: { kind: string; w: number; d: number }) => string;
};

export function libraryCardsHtml(
  category: LibraryCategory,
  items: LibraryItem[],
  preview?: FurniturePreview,
) {
  return items.map(item => {
    const f = category === "furniture" && preview ? preview.createFurniture(item.value, 0, 0) : null;
    const model = f ? getFloorplanFurniture(f.kind) : undefined;
    const group = model?.category ?? "全部";
    const pad = f ? Math.max(f.w, f.d) * 0.15 : 0;
    const symbol = f && preview ? preview.furnitureSymbolHtml(f) : "";
    const previewSvg = f
      ? `<svg class="designer-furniture-preview" viewBox="${-f.w / 2 - pad} ${-f.d / 2 - pad} ${f.w + 2 * pad} ${f.d + 2 * pad}" aria-hidden="true"><g transform="rotate(180)">${symbol}</g></svg>`
      : category === "room" && item.value.startsWith("stair")
        ? `<svg viewBox="0 0 64 48" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true">${item.value === "stair-triple"
          ? '<path d="M5 43V5h54v38H45V19H19v24Z M5 28h14M5 34h14M5 39h14M45 28h14M45 34h14M45 39h14M24 5v14M30 5v14M36 5v14M42 5v14"/>'
          : '<path d="M13 43V5h38v38H37V19H27v24Z M13 25h14M13 31h14M13 37h14M37 25h14M37 31h14M37 37h14"/>'}</svg>`
        : category === "door" && item.value === "passage"
          ? '<svg viewBox="0 0 64 48" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><path d="M4 44V4h56v40H46V16H18v28Z"/></svg>'
          : designerIcon(category);
    const dimensions = f
      ? `${formatMm(f.w)}×${formatMm(f.d)}`
      : item.value === "stair-triple" ? "U形 · 三跑"
      : item.value === "stair" ? "双跑折返"
      : category === "room" && item.value === "void" ? "二楼放置 · 自动生成栏杆"
      : category === "wall" ? (item.value === "virtual" ? "无厚度 · 虚线分界" : "两点绘制或拖入")
      : category === "door" ? (item.value === "passage" ? "留空通行 · 无门扇" : "拖到墙上放置")
      : "拖入后调整尺寸";
    return `<button type="button" role="option" class="layout-chip${item.active ? " active" : ""}" draggable="true" data-palette-category="${category}" data-palette-kind="${item.value}" data-library-group-name="${group}" data-library-search="${escapeHtml(item.text)}" aria-selected="${item.active}" title="${escapeHtml(item.text)}：选择后点击画布或拖入放置">${previewSvg}<strong>${escapeHtml(item.text)}</strong><small>${dimensions}</small></button>`;
  }).join("");
}
