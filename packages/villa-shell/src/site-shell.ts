/**
 * 共用场地页壳：视角条／场景工具／工作区骨架。
 * 插件只填视角清单、特有工具与检查器内容；几何仍由插件 build。
 */

export type SiteCameraItem = {
  id: string;
  label: string;
  /** 内置图标名；也可直接传 iconSvg */
  icon?: string;
  iconSvg?: string;
};

export type SiteSceneTool = {
  id: string;
  label: string;
  title?: string;
  icon?: string;
  iconSvg?: string;
  hidden?: boolean;
  pressed?: boolean;
};

const SITE_ICONS: Record<string, string> = {
  aerial: '<path d="m3 9 9-5 9 5-9 5-9-5Zm0 6 9 5 9-5M3 12l9 5 9-5"/>',
  front: '<path d="M4 21V7l8-4 8 4v14M9 21v-6h6v6M8 8h1m6 0h1M8 11h1m6 0h1"/>',
  north: '<path d="M12 3v18M8 7l4-4 4 4M9 21h6"/>',
  south: '<path d="M12 21V3M8 17l4 4 4-4M9 3h6"/>',
  courtyard: '<path d="M4 20V10l8-5 8 5v10M9 20v-6h6v6"/>',
  garage: '<path d="M3 11h18l-2 9H5l-2-9Zm2-3 2-4h10l2 4M7 14h2m6 0h2"/>',
  overview: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2"/>',
  reset: '<path d="M4 11a8 8 0 1 1 2 7M4 4v7h7"/>',
  save: '<path d="M5 3h11l3 3v15H5V3Zm3 0v6h8V3M8 14h8"/>',
  check: '<path d="m5 12 5 5L20 7"/>',
  expand: '<path d="M9 3H3v6m12-6h6v6M3 15v6h6m12-6v6h-6"/>',
  fullscreen: '<path d="M9 3H3v6m12-6h6v6M3 15v6h6m12-6v6h-6"/>',
  "assembly-enter": '<path d="m3 7 7-4 7 4-7 4-7-4Zm0 5 7 4 4-2M3 17l7 4 4-2M16 15h6m-3-3 3 3-3 3"/>',
  "assembly-explode": '<path d="m4 12 8-4 8 4-8 4-8-4ZM12 6V1m-3 3 3-3 3 3M12 18v5m-3-3 3 3 3-3"/>',
};

export function siteShellIcon(name: string, svg?: string) {
  const path = svg ?? SITE_ICONS[name] ?? "";
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg>`;
}

export function cameraBarHtml(items: SiteCameraItem[], activeId?: string) {
  const active = activeId ?? items[0]?.id;
  return `<div class="camera-bar villa-site-camera-bar" id="camera-bar" aria-label="预设视角">${items
    .map(item => {
      const on = item.id === active;
      return `<button type="button" data-camera="${escapeAttr(item.id)}" class="${on ? "active" : ""}" aria-pressed="${on}">${siteShellIcon(item.icon ?? item.id, item.iconSvg)}<span>${escapeHtml(item.label)}</span></button>`;
    })
    .join("")}</div>`;
}

export function sceneToolsHtml(tools: SiteSceneTool[]) {
  return `<div class="scene-tools villa-site-scene-tools" id="scene-tools">${tools
    .map(tool => {
      const pressed = tool.pressed ? ` aria-pressed="true"` : ` aria-pressed="false"`;
      const hidden = tool.hidden ? " hidden" : "";
      const extra =
        tool.id === "assembly-mode" ? " assembly-mode-button"
        : tool.id === "model-explode" ? " assembly-toggle"
        : "";
      return `<button type="button" class="icon-button${extra}" id="${escapeAttr(tool.id)}" aria-label="${escapeAttr(tool.label)}" title="${escapeAttr(tool.title ?? tool.label)}"${pressed}${hidden}>${siteShellIcon(tool.icon ?? tool.id, tool.iconSvg)}</button>`;
    })
    .join("")}</div>`;
}

export function compassHtml() {
  return `<div class="compass" id="compass"><span aria-hidden="true">N</span><svg viewBox="0 0 52 52" role="img" aria-label="指北针"><circle cx="26" cy="26" r="23"/><g id="compass-arrow"><path d="m26 7 9 34-9-7-9 7Z"/></g></svg></div>`;
}

/**
 * 场地工作区骨架：左侧舞台（viewport + 工具 + 视角）+ 右侧检查器槽。
 * 户型平面／资料 iframe 等可作为 stageExtras 塞进 stage。
 */
export function siteWorkspaceShellHtml(options: {
  cameraItems: SiteCameraItem[];
  activeCameraId?: string;
  sceneTools?: SiteSceneTool[];
  loadingHtml?: string;
  viewportExtras?: string;
  /** 放在 stage 内、viewport 容器之后（如户型平面画布）。 */
  stageExtras?: string;
  /** 与 stage／inspector 平级的面板（原始资料 iframe 等）。 */
  panelsHtml?: string;
  inspectorHtml: string;
  stageId?: string;
}) {
  const tools = options.sceneTools ?? [
    { id: "reset-camera", label: "恢复当前视角", title: "恢复视角", icon: "reset" },
    { id: "fullscreen", label: "全屏查看", title: "全屏查看", icon: "fullscreen" },
  ];
  const stageId = options.stageId ?? "model-stage";
  return `<main class="workspace villa-site-workspace">
    <section class="stage" aria-label="方案查看区">
      <div id="${escapeAttr(stageId)}">
        <div id="viewport"></div>
        ${options.loadingHtml ?? ""}
        ${sceneToolsHtml(tools)}
        ${options.viewportExtras ?? ""}
        ${cameraBarHtml(options.cameraItems, options.activeCameraId)}
        ${compassHtml()}
      </div>
      ${options.stageExtras ?? ""}
    </section>
    <aside class="inspector" id="site-inspector" aria-label="模型设置">${options.inspectorHtml}</aside>
    ${options.panelsHtml ?? ""}
  </main>`;
}

function escapeHtml(text: string) {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
}

function escapeAttr(text: string) {
  return escapeHtml(text);
}
