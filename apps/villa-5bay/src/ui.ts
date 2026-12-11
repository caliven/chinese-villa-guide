import { planDesignerHtml } from "./plan-designer.ts";
import { LOADING_SCENE_BUILD, loadingOverlayHtml } from "./loading-overlay";
import { defaultDimensions, floorNames, widthOf } from "./layout";
import { formatBearingOffset, oldHouseBearing, oldHouseDirection } from "./orientation";
import { plotKeys, rearBankAngle, rearKeys, siteFields, siteKeys } from "./site-settings";
import { formatMm } from "./units";
import {
  siteShellIcon,
  siteWorkspaceShellHtml,
} from "../../../packages/villa-shell/src/index.ts";

export const tabs = { model: "场地模型", floor: "分层户型", originals: "原始资料" } as const;
export type Tab = keyof typeof tabs;

const icons: Record<string, string> = {
  back: '<path d="m14 5-7 7 7 7"/>',
  house: '<path d="M3 10 12 3l9 7M5 9v12h14V9M10 21v-7h4v7"/>',
  aerial: '<path d="m3 9 9-5 9 5-9 5-9-5Zm0 6 9 5 9-5M3 12l9 5 9-5"/>',
  front: '<path d="M4 21V7l8-4 8 4v14M9 21v-6h6v6M8 8h1m6 0h1M8 11h1m6 0h1"/>',
  overview: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2"/>',
  reset: '<path d="M4 11a8 8 0 1 1 2 7M4 4v7h7"/>',
  fullscreen: '<path d="M9 3H3v6m12-6h6v6M3 15v6h6m12-6v6h-6"/>',
  sliders: '<path d="M4 21v-7m0-4V3m8 18v-9m0-4V3m8 18v-5m0-4V3M2 14h4m4-6h4m4 8h4"/>',
  "assembly-enter": '<path d="m3 7 7-4 7 4-7 4-7-4Zm0 5 7 4 4-2M3 17l7 4 4-2M16 15h6m-3-3 3 3-3 3"/>',
  "assembly-exit": '<path d="M10 4H4v16h6m3-8h9m-4-4 4 4-4 4M9 8v8"/>',
  "assembly-explode": '<path d="m4 12 8-4 8 4-8 4-8-4ZM12 6V1m-3 3 3-3 3 3M12 18v5m-3-3 3 3 3-3"/>',
  "assembly-collapse": '<path d="m4 12 8-3 8 3-8 3-8-3ZM12 1v6m-3-3 3 3 3-3M12 23v-6m-3 3 3-3 3 3"/>',
};
export const icon = (name: string) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name]}</svg>`;
const check = (id: string, label: string) => `<label class="toggle-row"><span>${label}</span><input type="checkbox" id="${id}" checked/><span class="switch" aria-hidden="true"></span></label>`;

/** 与 villa-3d `numInput` 同结构：text + inputmode，仅字段内容为双排。 */
const paramField = (id: string, label: string, min: number, max: number) =>
  `<label class="select-label params-field">${label}<input type="text" inputmode="decimal" id="${id}" data-param-min="${min}" data-param-max="${max}" autocomplete="off" spellcheck="false"/></label>`;
const siteField = (key: keyof typeof siteFields) => {
  const { label, min, max } = siteFields[key];
  return paramField(`site-param-${key}`, label, min, max);
};
const placementKeys = ["houseBearingOffset", "westGap", "houseRearGap"] as const;
const separateFields = new Set<keyof typeof siteFields>([...plotKeys, ...rearKeys, ...placementKeys]);
export const sizeTabs = { building: "建筑主体", plot: "宅基地边界", placement: "新宅落位", survey: "现状与梯坎" } as const;

function dimensionsMetaHtml() {
  const dimensions = defaultDimensions;
  return `<dl class="params-meta" id="dimensions-meta" aria-live="polite">
    <div class="params-meta-item"><dt>外墙面宽</dt><dd><strong id="dimensions-meta-width">${formatMm(widthOf(dimensions))}</strong><span>· mm</span></dd></div>
    <div class="params-meta-item"><dt>外墙进深</dt><dd><strong id="dimensions-meta-depth">${formatMm(dimensions.depth)}</strong><span>· mm</span></dd></div>
    <div class="params-meta-item"><dt>宅基地面积</dt><dd><strong id="dimensions-meta-plot">—</strong><span>· ㎡</span></dd></div>
    <div class="params-meta-item"><dt>朝向偏移</dt><dd><strong id="dimensions-meta-bearing">${formatBearingOffset(dimensions.site.houseBearingOffset)}</strong><span>· 相对老宅</span></dd></div>
  </dl>
  <p class="params-meta-warn" id="dimensions-meta-warn" hidden></p>`;
}

/** 尺寸设置面板：供独立站与宿主抽屉（dimensionsPanelHtml）共用。 */
export function dimensionsPanelHtml() {
  const tabButtons = Object.entries(sizeTabs).map(([key, label], i) =>
    `<button type="button" class="params-inner-tab${i === 0 ? " active" : ""}" data-params-tab="${key}" data-size-tab="${key}" aria-selected="${i === 0}" role="tab" id="size-tab-${key}" aria-controls="size-pane-${key}" tabindex="${i === 0 ? 0 : -1}">${label}</button>`).join("");
  return `<div id="params-float" class="params-float" hidden>
    <section class="params-section params-float-card" id="dimensions-panel" aria-labelledby="params-float-title">
      <header class="params-float-head">
        <div class="params-float-intro">
          <div class="params-float-title-row">
            <h2 id="params-float-title">尺寸设置</h2>
            <p class="params-float-hint">单位 mm（角度除外）· 点「应用」后重算 · 方案示意非测绘</p>
            <button type="button" class="icon-button params-float-close" data-params-close aria-label="关闭尺寸设置">×</button>
          </div>
          ${dimensionsMetaHtml()}
        </div>
      </header>
      <div class="params-inner-tabs-row">
        <div class="params-inner-tabs" role="tablist" aria-label="尺寸分组">${tabButtons}</div>
        <div class="params-scheme-versions">
          <label class="params-version-label">已存尺寸版本
            <select id="dimensions-version" aria-label="选择已保存的尺寸版本">
              <option value="">（当前尺寸）</option>
            </select>
          </label>
          <button type="button" class="secondary-button params-compact-btn" id="dimensions-load">载入</button>
          <button type="button" class="secondary-button params-compact-btn" id="dimensions-delete">删除</button>
        </div>
      </div>
      <div class="params-section-body" id="dimensions-scroll">
        <div id="dimensions-fields">
          <div class="params-pane active" id="size-pane-building" role="tabpanel" aria-labelledby="size-tab-building" data-size-pane="building" data-params-pane="building">
            <p class="micro">五开间左右对称。改开间或进深后点「应用」会重新解析户型；门洞、楼梯与通道冲突时保留当前有效稿。</p>
            <div class="params-subgroup">
              <h3 class="params-subhead">外墙开间（从左到右）</h3>
              <p class="micro">两翼对应开间随输入同步。</p>
              <div class="params-grid">${[1, 2, 3, 4, 5].map(i => paramField(`bay-${i}`, `第${i}开间`, 3300, 6800)).join("")}</div>
            </div>
            <div class="params-subgroup">
              <h3 class="params-subhead">主体与层高</h3>
              <p class="micro">「进深」为矩形主体（默认 11800）。「门厅外伸」为中开间凸字另计（默认 2000），不占进深；中两柱与此前皮齐平。</p>
              <div class="params-grid">
                ${paramField("depth", "进深", 10000, 17000)}
                ${paramField("facade-column-proj", "中开间外伸", 500, 4000)}
                ${paramField("rise", "首层抬高", 0, 1200)}
                ${paramField("height-1", "一层层高", 2800, 4200)}
                ${paramField("height-2", "二层层高", 2800, 4200)}
                ${paramField("height-3", "三层层高", 2800, 4200)}
                ${paramField("eave", "出檐", 250, 1200)}
                ${paramField("crown", "官帽抬高", 350, 1500)}
              </div>
            </div>
            <div class="params-subgroup">
              <h3 class="params-subhead">正立面阶梯与飘檐</h3>
              <p class="micro">边柱／次开间相对中开间内退（默认 500→边柱外伸 1500）。四柱通高一～三层。二层中三开间凸字飘檐默认出挑 800（三眼皮＋梁托，无小瓦顶）。门厅台阶铺满中三开间×门厅外伸，南东西三面上阶。</p>
              <div class="params-grid">
                ${paramField("facade-recess-side", "边柱／次开间内退", 0, 2400)}
                ${paramField("facade-recess-outer", "尽端开间内退", 0, 4000)}
                ${paramField("facade-column-w", "通高柱宽", 280, 800)}
                ${paramField("facade-column-d", "通高柱进深", 280, 900)}
                ${paramField("facade-mid-eave", "中三开间飘檐出挑", 200, 1500)}
              </div>
            </div>
          </div>
          <div class="params-pane" id="size-pane-plot" role="tabpanel" aria-labelledby="size-tab-plot" data-size-pane="plot" data-params-pane="plot" hidden>
            <p class="micro">西北角固定。后界沿梯坎向东延伸，西界贴西邻东墙向南延伸。东、西两侧均与后界垂直。</p>
            <div class="params-grid">${plotKeys.map(siteField).join("")}${paramField("plot-front-width", "临路斜边", 6000, 60000)}</div>
            <p class="micro">改临路斜边会联动东侧进深。道路限制以实际边长为准。</p>
            <p class="micro" id="plot-runs" aria-live="polite"></p>
          </div>
          <div class="params-pane" id="size-pane-placement" role="tabpanel" aria-labelledby="size-tab-placement" data-size-pane="placement" data-params-pane="placement" hidden>
            <p class="micro">以老宅正门${oldHouseDirection}（罗盘 ${oldHouseBearing}°）为 0°。相对老宅往西偏填正数，往东偏填负数。</p>
            <div class="params-grid">${placementKeys.map(siteField).join("")}</div>
            <p class="micro">西侧间距按东西向外墙投影校核，屋后净距取外墙到岩坎坡脚的最短水平距离。</p>
          </div>
          <div class="params-pane" id="size-pane-survey" role="tabpanel" aria-labelledby="size-tab-survey" data-size-pane="survey" data-params-pane="survey" hidden>
            <div class="params-subgroup">
              <h3 class="params-subhead">老宅测绘</h3>
              <div class="params-grid">${siteKeys.filter(key => !separateFields.has(key)).map(siteField).join("")}</div>
              <p class="micro" id="survey-runs"></p>
              <a class="micro" href="./original-materials/files/尺寸图/古楼别墅-平面尺寸.pdf" target="_blank" rel="noopener">查看原测绘图</a>
            </div>
            <div class="params-subgroup">
              <h3 class="params-subhead">屋后梯坎</h3>
              <div class="params-grid">${rearKeys.map(siteField).join("")}</div>
              <p class="micro">现状与新建共用岩坎。主岩面断面与水平面夹角约 ${rearBankAngle}°，高差及东侧延伸待实测。</p>
            </div>
          </div>
        </div>
        <p class="params-error" id="dimensions-error" hidden></p>
      </div>
      <footer class="params-float-footer">
        <div class="params-actions" id="dimensions-actions">
          <button type="button" class="primary-button params-compact-btn" id="dimensions-apply">应用参数</button>
          <button type="button" class="secondary-button params-compact-btn" id="dimensions-export">保存到文件</button>
          <button type="button" class="secondary-button params-compact-btn" id="dimensions-save">保存版本</button>
          <button type="button" class="secondary-button params-compact-btn" id="dimensions-reset">恢复默认</button>
          <p class="micro params-persist-status" id="dimensions-status" aria-live="polite">未保存到文件</p>
        </div>
        <p class="params-busy-note" id="dimensions-busy" hidden>正在重建模型…</p>
      </footer>
    </section>
  </div>`;
}

function duplexInspectorHtml() {
  return `
      <div class="scene-heading"><h1>五开间别墅</h1><p>五开间 · 三层 · 兄弟联建住宅</p></div>
      <section><h2>场地阶段</h2><div class="segmented" role="group" aria-label="场地阶段">
        <button type="button" data-site-mode="proposed" class="active" aria-pressed="true">新建</button>
        <button type="button" data-site-mode="existing" aria-pressed="false">现状</button>
      </div><dl class="metric-list">
        <div><dt>正立面朝向</dt><dd id="site-bearing"></dd></div>
        <div><dt id="site-reference-label"></dt><dd id="site-reference"></dd></div>
        <div><dt>宅基地面积</dt><dd id="site-plot-area"></dd></div>
      </dl>
      <p class="micro" id="site-description" role="status"></p></section>
      <section><h2>新宅主体尺寸</h2><div id="site-area" class="area-number"></div>
        <p class="area-caption">首层投影（含中开间外凸）</p><dl class="metric-list">
        <div><dt>外墙面宽</dt><dd id="site-width"></dd></div>
        <div><dt>外墙进深</dt><dd id="site-depth"></dd></div>
        <div><dt>首层高出院坪</dt><dd id="site-rise"></dd></div>
      </dl>
      <button type="button" class="secondary-button" id="open-params-from-inspector">打开尺寸设置</button></section>
      <section><h2>模型显示</h2>${check("roof", "屋顶")}${check("site-context", "周边环境")}${check("site-plot", "宅基地范围与边长")}</section>`;
}

export function appHtml(options: { shellEmbed?: boolean } = {}) {
  const shellEmbed = Boolean(options.shellEmbed);
  const header = shellEmbed
    ? ""
    : `<header class="app-header">
    <div class="header-brand">
      <a class="back-link" href="../docs/" aria-label="返回建房指南" title="返回建房指南">${icon("back")}</a>
      <a href="../docs/" class="brand">${icon("house")}<strong>别墅设计</strong><span>五开间别墅</span></a>
    </div>
    <nav class="main-tabs" aria-label="查看模式">${Object.entries(tabs).map(([id, name]) =>
      `<button type="button" data-tab="${id}" class="${id === "model" ? "active" : ""}" aria-pressed="${id === "model"}">${name}</button>`).join("")}</nav>
    <button type="button" class="header-action" id="open-params-panel" aria-pressed="false" title="打开尺寸设置">${icon("sliders")}<span>尺寸设置</span></button>
  </header>`;
  // 壳内尺寸面板由宿主抽屉 + dimensionsPanelHtml 贡献，根内不再重复插入。
  const params = shellEmbed ? "" : dimensionsPanelHtml();
  const workspace = siteWorkspaceShellHtml({
    cameraItems: [
      { id: "aerial", label: "鸟瞰" },
      { id: "front", label: "正立面" },
      { id: "overview", label: "上帝视角" },
    ],
    activeCameraId: "aerial",
    sceneTools: [
      { id: "model-explode", label: "展开模型", title: "展开模型", icon: "assembly-explode", hidden: true },
      { id: "assembly-mode", label: "进入拆分模式", title: "进入拆分模式", icon: "assembly-enter" },
      { id: "reset-camera", label: "恢复当前视角", title: "恢复视角", icon: "reset" },
      { id: "fullscreen", label: "全屏查看", title: "全屏查看", icon: "fullscreen" },
    ],
    loadingHtml: loadingOverlayHtml({ id: "site-loading", text: LOADING_SCENE_BUILD, hidden: false }),
    stageExtras: planDesignerHtml([...floorNames]),
    panelsHtml: `<section id="originals-panel" class="real-scene-panel" aria-label="原始资料" hidden><iframe id="originals-frame" title="五开间别墅原始资料"></iframe></section>`,
    inspectorHtml: duplexInspectorHtml(),
  });
  const footer = shellEmbed
    ? ""
    : `<footer class="app-footer"><span>五开间别墅 · 概念方案</span><span>拖动旋转 · 滚轮缩放 · 右键平移</span><span>地块模型按输入尺寸 · 现场边线与高差待复核</span></footer>`;
  return `${header}${params}${workspace}${footer}`;
}

/** 供壳层识别：共用图标与场地壳已接入。 */
export { siteShellIcon };

