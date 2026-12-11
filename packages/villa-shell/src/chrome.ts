import {
  PRODUCT_TAB_LABELS,
  type ProductTabId,
  type VillaCapabilities,
  visibleTabs,
} from "./capabilities.ts";
import type { VillaPlugin } from "./plugin.ts";

export function schemeSwitcherHtml(plugins: VillaPlugin[], activeId: string) {
  if (plugins.length < 2) {
    const only = plugins[0];
    return only
      ? `<span class="villa-scheme-label" data-scheme="${only.meta.id}">${escape(only.meta.shortTitle)}</span>`
      : "";
  }
  return `<label class="villa-scheme-switch">方案
    <select id="villa-scheme-select" aria-label="选择别墅方案">
      ${plugins.map(p =>
        `<option value="${p.meta.id}"${p.meta.id === activeId ? " selected" : ""}>${escape(p.meta.shortTitle)}</option>`).join("")}
    </select>
  </label>`;
}

export function productTabsHtml(caps: VillaCapabilities, active: ProductTabId) {
  return visibleTabs(caps).map(id =>
    `<button type="button" data-product-tab="${id}" class="${id === active ? "active" : ""}" aria-pressed="${id === active}">${PRODUCT_TAB_LABELS[id]}</button>`).join("");
}

export function productChromeHtml(options: {
  plugins: VillaPlugin[];
  activeId: string;
  activeTab: ProductTabId;
  brand?: string;
}) {
  const plugin = options.plugins.find(p => p.meta.id === options.activeId) ?? options.plugins[0];
  if (!plugin) return "";
  const caps = plugin.capabilities;
  return `
<header class="villa-product-chrome" data-scheme="${plugin.meta.id}">
  <div class="villa-product-brand">${escape(options.brand ?? "别墅设计")}</div>
  ${schemeSwitcherHtml(options.plugins, plugin.meta.id)}
  <nav class="villa-product-tabs" aria-label="产品页签">${productTabsHtml(caps, options.activeTab)}</nav>
  ${caps.dimensions ? `<button type="button" data-open-dimensions class="villa-dimensions-trigger">尺寸设置</button>` : ""}
</header>`;
}

/** 统一尺寸抽屉外壳；字段区由插件 dimensionsPanelHtml 填入。 */
export function dimensionsDrawerShellHtml(bodyHtml: string, title = "尺寸设置") {
  return `<aside class="villa-dimensions-drawer" id="villa-dimensions-drawer" hidden>
    <header><h2>${escape(title)}</h2><button type="button" data-close-dimensions aria-label="关闭">关闭</button></header>
    <div class="villa-dimensions-body">${bodyHtml}</div>
  </aside>`;
}

function escape(text: string) {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
}
