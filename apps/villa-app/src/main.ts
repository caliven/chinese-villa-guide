/**
 * 多别墅统一宿主：一套顶栏 + 方案切换。
 * 支持宿主页（buildSite／DocumentPort）与插件 mount 双路径。
 */
import "./style.css";
import "../../../packages/villa-shell/src/site-shell.css";
import "../../../packages/plan-editor/src/plan-designer.css";
import {
  productChromeHtml,
  dimensionsDrawerShellHtml,
  visibleTabs,
  setHostDimensionsDrawerOpen,
  installDimensionsPanelHtml,
  type ProductTabId,
  type VillaMountHandle,
  type VillaPlugin,
  publishShell,
} from "../../../packages/villa-shell/src/index.ts";
import { LOADING_SCENE_BUILD, loadingOverlayHtml } from "../../../packages/plan-editor/src/loading-overlay.ts";
import { canonicalSchemeId, schemeById, schemes } from "./schemes.ts";
import { createStubDemoPlugin } from "../../stub-demo/plugin.ts";
import { mountHostDrivenPlugin, shouldUseHostPages } from "./host-pages.ts";

const STORAGE_KEY = "villa-app-scheme";

(globalThis as { __VILLA_SHELL_HOST__?: boolean }).__VILLA_SHELL_HOST__ = true;

function readSchemeId() {
  const fromUrl = canonicalSchemeId(new URLSearchParams(location.search).get("scheme"));
  if (fromUrl && schemes.some(s => s.meta.id === fromUrl)) return fromUrl;
  const stored = canonicalSchemeId(localStorage.getItem(STORAGE_KEY));
  if (stored && schemes.some(s => s.meta.id === stored)) return stored;
  return schemes[0]!.meta.id;
}

function readTab(schemeId: string): ProductTabId {
  const scheme = schemeById(schemeId);
  const tabs = visibleTabs(scheme.capabilities);
  // 实景插件内部曾用 design；产品壳统一为 review，旧链兼容
  const raw = new URLSearchParams(location.search).get("tab");
  const tabParam = (raw === "design" ? "review" : raw) as ProductTabId | null;
  return tabParam && tabs.includes(tabParam) ? tabParam : tabs[0]!;
}

function forceHostPages() {
  return new URLSearchParams(location.search).get("hostPages") === "1";
}

function forceFullMount() {
  const q = new URLSearchParams(location.search);
  return q.get("mount") === "1" || q.get("hostPages") === "0";
}

async function loadPlugin(schemeId: string): Promise<VillaPlugin> {
  const id = canonicalSchemeId(schemeId) ?? schemeId;
  if (id === "villa-5bay") {
    const { createDuplexDefaultPlugin } = await import("../../villa-5bay/entry.ts");
    return createDuplexDefaultPlugin();
  }
  if (id === "stub-demo") {
    return createStubDemoPlugin();
  }
  const { createAnhuaDefaultPlugin } = await import("../../villa-3bay/3bay-villa/entry.ts");
  return createAnhuaDefaultPlugin();
}

let activeHandle: VillaMountHandle | null = null;
let mounting = 0;

async function mountActive(schemeId: string, tab: ProductTabId) {
  const token = ++mounting;
  const mountEl = document.getElementById("villa-mount");
  if (!mountEl) return;

  activeHandle?.unmount();
  activeHandle = null;
  // 与插件初载同一套遮罩／文案，避免「加载方案」再闪「构建××场景」两次提示
  mountEl.innerHTML = loadingOverlayHtml({
    id: "villa-mount-loading",
    text: LOADING_SCENE_BUILD,
    hidden: false,
  });

  const plugin = await loadPlugin(schemeId);
  if (token !== mounting) return;

  // 尺寸字段由插件贡献进宿主抽屉，再 mount（插件内绑事件时能找到 #params-float）
  if (plugin.capabilities.dimensions && plugin.dimensionsPanelHtml) {
    installDimensionsPanelHtml(plugin.dimensionsPanelHtml());
  }

  // 三开间默认整包；五开间默认宿主页。?mount=1／hostPages=0 强制整包；?hostPages=1 强制宿主页
  if (!forceFullMount() && shouldUseHostPages(plugin, forceHostPages())) {
    activeHandle = await mountHostDrivenPlugin(mountEl, plugin, {
      tab,
      assetBase: schemeId === "villa-3bay" ? "/villa-3bay/" : schemeId === "villa-5bay" ? "/villa-5bay/" : undefined,
      cameras: schemeId === "villa-3bay"
        ? [
            { id: "aerial", label: "鸟瞰" },
            { id: "north", label: "北立面" },
            { id: "south", label: "南侧" },
            { id: "courtyard", label: "院坪" },
            { id: "garage", label: "地库" },
            { id: "overview", label: "上帝视角" },
          ]
        : undefined,
    });
    return;
  }

  if (plugin.mount) {
    activeHandle = await plugin.mount(mountEl, { tab });
  } else if (plugin.renderFloorPlan) {
    mountEl.innerHTML = `<section class="villa-stub-pane"><h1>${plugin.meta.title}</h1><p>此方案只用于验证「第 N 套 = 新插件，不复制整站」。</p><div id="stub-plan">${plugin.renderFloorPlan(0)}</div></section>`;
  } else {
    mountEl.innerHTML = `<p class="villa-stub-pane">插件未提供 mount 或宿主页。</p>`;
  }
}

function renderChrome() {
  const schemeId = readSchemeId();
  const scheme = schemeById(schemeId);
  const activeTab = readTab(schemeId);

  const pluginsForChrome = schemes.map(s => ({
    meta: s.meta,
    capabilities: s.capabilities,
    createDocumentPort: () => { throw new Error("host descriptor only"); },
    buildSite: () => ({ root: null }),
  }));

  const app = document.getElementById("app")!;
  app.className = "villa-app";
  app.innerHTML = `
    ${productChromeHtml({
      plugins: pluginsForChrome,
      activeId: scheme.meta.id,
      activeTab,
      brand: "别墅设计",
    })}
    <div id="villa-mount" class="villa-app-mount" aria-live="polite"></div>
    ${scheme.capabilities.dimensions
      ? dimensionsDrawerShellHtml(
          scheme.meta.id === "stub-demo"
            ? `<p>这是第 N 套接入模板的尺寸扩展槽。</p><p>插件 id：<code>stub-demo</code></p>`
            : `<!-- 插件 dimensionsPanelHtml 安装于此 -->`,
        )
      : ""}
  `;

  const select = document.getElementById("villa-scheme-select") as HTMLSelectElement | null;
  select?.addEventListener("change", () => {
    const next = select.value;
    localStorage.setItem(STORAGE_KEY, next);
    publishShell({ type: "scheme-changed", schemeId: next });
    const url = new URL(location.href);
    url.searchParams.set("scheme", next);
    url.searchParams.set("tab", "model");
    location.href = url.toString();
  });

  app.querySelectorAll<HTMLButtonElement>("[data-product-tab]").forEach(button => {
    button.addEventListener("click", () => {
      const tab = button.dataset.productTab as ProductTabId;
      const url = new URL(location.href);
      url.searchParams.set("scheme", scheme.meta.id);
      url.searchParams.set("tab", tab);
      // 同方案切页：优先走 handle，避免整页重载
      if (activeHandle && scheme.meta.id === readSchemeId()) {
        history.replaceState(null, "", url.toString());
        activeHandle.setTab(tab);
        // 刷新顶栏按下态
        app.querySelectorAll<HTMLButtonElement>("[data-product-tab]").forEach(b => {
          const on = b.dataset.productTab === tab;
          b.classList.toggle("active", on);
          b.setAttribute("aria-pressed", String(on));
        });
        return;
      }
      location.href = url.toString();
    });
  });

  const drawer = document.getElementById("villa-dimensions-drawer");
  app.querySelector("[data-open-dimensions]")?.addEventListener("click", () => {
    if (activeHandle) {
      activeHandle.openDimensions();
      return;
    }
    if (drawer) drawer.hidden = false;
  });
  app.querySelector("[data-close-dimensions]")?.addEventListener("click", () => {
    setHostDimensionsDrawerOpen(false);
  });

  void mountActive(scheme.meta.id, activeTab);
}

renderChrome();
