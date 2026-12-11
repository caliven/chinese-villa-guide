/**
 * 宿主驱动的场地／户型页：调插件 buildSite／DocumentPort／renderFloorPlan。
 * 日照／设计沟通等完整页可回退到插件 mount（legacy 区）。
 */
import {
  siteWorkspaceShellHtml,
  floorInspectorChromeHtml,
  type SiteCameraItem,
  type VillaPlugin,
  type VillaMountHandle,
  type ProductTabId,
} from "../../../packages/villa-shell/src/index.ts";
import { PlanSession } from "../../../packages/plan-editor/src/plan-session.ts";
import { planDesignerHtml } from "../../../packages/plan-editor/src/plan-designer.ts";
import { ThreeViewerShellHost } from "./three-viewer-shell.ts";
import { anhuaHostPagesPlaceholder, stubHouseGroup } from "./placeholders.ts";
import type { Object3D } from "three";

const DEFAULT_CAMERAS: SiteCameraItem[] = [
  { id: "aerial", label: "鸟瞰" },
  { id: "front", label: "正立面" },
  { id: "overview", label: "上帝视角" },
];

const CAMERA_POSES: Record<string, { position: [number, number, number]; target: [number, number, number] }> = {
  aerial: { position: [18, 22, -28], target: [0, 2, 0] },
  front: { position: [0, 8, -36], target: [0, 4, 0] },
  overview: { position: [0, 42, 0.1], target: [0, 0, 0] },
  north: { position: [0, 8, 36], target: [0, 4, 0] },
  south: { position: [0, 8, -36], target: [0, 4, 0] },
  courtyard: { position: [8, 6, -16], target: [0, 1, -4] },
  garage: { position: [12, 4, -8], target: [4, 0, 2] },
};

const ANHUA_CAMERA_POSES: Record<string, { position: [number, number, number]; target: [number, number, number] }> = {
  aerial: { position: [42, 36, -49], target: [16, 2.5, 3] },
  north: { position: [19.5, 9.5, -44], target: [19.5, 4, 1] },
  south: { position: [13.5, 28, 34], target: [13.5, 4.2, 4] },
  courtyard: { position: [19.5, 24.5, -48], target: [19.5, 1.6, -3.5] },
  garage: { position: [38, 16, -30], target: [21.5, -2.2, -6] },
  overview: { position: [0, 100, -130], target: [0, 5, 1.5] },
};

/** 宿主页直接处理的页签；其余在有 mount 时回退整包。 */
const HOST_NATIVE_TABS = new Set(["model", "floor", "originals", "real"]);
const LEGACY_TABS = new Set(["sun", "review", "sources", "design"]);

export type HostPageOptions = {
  tab?: string;
  assetBase?: string;
  cameras?: SiteCameraItem[];
  floors?: { index: number; name: string }[];
};

function toast(message: string) {
  const el = document.getElementById("villa-host-toast");
  if (el) {
    el.textContent = message;
    el.hidden = false;
    window.setTimeout(() => {
      el.hidden = true;
    }, 2400);
    return;
  }
  console.info("[villa-app]", message);
}

export async function mountHostDrivenPlugin(
  root: HTMLElement,
  plugin: VillaPlugin,
  options: HostPageOptions = {},
): Promise<VillaMountHandle> {
  let activeTab = (options.tab as ProductTabId | undefined) ?? "model";
  let floorIndex = 0;
  let viewer: ThreeViewerShellHost | null = null;
  let planSession: PlanSession | null = null;
  let legacyHandle: VillaMountHandle | null = null;
  let siteOpts = { existing: false, roof: true, context: true, explode: false, plot: true };

  let port = plugin.createDocumentPort({
    getFloor: () => floorIndex,
    redraw: () => {
      void refreshFloorPlan();
    },
    toast,
  });

  const floors = options.floors ?? [
    { index: 0, name: "一层" },
    { index: 1, name: "二层" },
    { index: 2, name: "三层" },
  ];
  const cameras = options.cameras ?? DEFAULT_CAMERAS;
  const poseTable = plugin.meta.id === "villa-3bay" ? { ...CAMERA_POSES, ...ANHUA_CAMERA_POSES } : CAMERA_POSES;
  const originalsPath = plugin.meta.originalsPath
    ? plugin.meta.originalsPath.replace(/\/?$/, "/index.html")
    : "";
  const realScenePath = plugin.meta.id === "villa-3bay"
    ? "/villa-3bay/3bay-real-scene/index.html?embed=1"
    : "";

  const ensureShell = () => {
    if (root.querySelector(".villa-host-pages")) return;
    root.innerHTML = `
      <div class="villa-host-pages" data-scheme="${plugin.meta.id}">
        <p id="villa-host-toast" class="villa-host-toast" hidden></p>
        <div id="villa-host-native" class="villa-host-native"></div>
        <div id="villa-host-legacy" class="villa-host-legacy" hidden></div>
      </div>`;
  };

  const inspectorHtml = async () => {
    if (plugin.meta.id === "villa-3bay") {
      const { anhuaSiteInspectorHtml } = await import("../../villa-3bay/3bay-villa/src/shell-inspector.ts");
      return anhuaSiteInspectorHtml(plugin.meta.title);
    }
    if (plugin.meta.id === "villa-5bay") {
      const { duplexSiteInspectorHtml } = await import("../../villa-5bay/src/shell-inspector.ts");
      return duplexSiteInspectorHtml(plugin.meta.title);
    }
    return `
      <div class="scene-heading"><h1>${plugin.meta.title}</h1><p>宿主驱动场地页</p></div>
      <section><h2>说明</h2><p class="micro">几何由插件 buildSite 提供。</p>
      <button type="button" class="secondary-button" data-open-dimensions-host>打开尺寸设置</button></section>`;
  };

  const paintNative = async () => {
    const native = root.querySelector<HTMLElement>("#villa-host-native");
    if (!native) return;
    const showModel = activeTab === "model";
    const showFloor = activeTab === "floor";
    const showOriginals = activeTab === "originals";
    const showReal = activeTab === "real";
    native.innerHTML = `
      <div class="villa-host-model" ${showModel ? "" : "hidden"}>
        ${siteWorkspaceShellHtml({
          cameraItems: cameras,
          activeCameraId: cameras[0]?.id,
          sceneTools: [
            { id: "reset-camera", label: "恢复视角", icon: "reset" },
            { id: "host-explode", label: "展开示意", icon: "assembly-explode" },
            { id: "fullscreen", label: "全屏", icon: "fullscreen" },
          ],
          inspectorHtml: await inspectorHtml(),
          panelsHtml: "",
        })}
      </div>
      <div class="villa-host-floor workspace plan-designer" ${showFloor ? "" : "hidden"}>
        <section class="stage">
          ${planDesignerHtml(floors.map(f => f.name))}
        </section>
        <aside class="inspector">
          ${floorInspectorChromeHtml({ floors, activeIndex: floorIndex, mode: "2d" })}
        </aside>
      </div>
      <section class="real-scene-panel villa-host-originals" ${showOriginals ? "" : "hidden"}>
        ${originalsPath
          ? `<iframe title="原始资料" src="${originalsPath}${originalsPath.includes("?") ? "&" : "?"}shell-embed=1"></iframe>`
          : `<p class="villa-stub-pane">本方案未配置原始资料。</p>`}
      </section>
      <section class="real-scene-panel villa-host-real" ${showReal ? "" : "hidden"}>
        ${realScenePath
          ? `<iframe title="实景效果" src="${realScenePath}" allow="fullscreen"></iframe>`
          : `<p class="villa-stub-pane">本方案无实景合成页。</p>`}
      </section>
    `;
  };

  const ensureViewer = async () => {
    const viewport = root.querySelector<HTMLElement>("#viewport");
    if (!viewport) return;
    viewer?.dispose();
    viewer = new ThreeViewerShellHost(viewport);
    if (plugin.meta.id === "villa-3bay") {
      const { buildAnhuaShellSite } = await import("../../villa-3bay/3bay-villa/src/shell-scene.ts");
      viewer.accept(buildAnhuaShellSite({
        existing: siteOpts.existing,
        roof: siteOpts.roof,
        context: siteOpts.context,
      }));
    } else if (plugin.meta.id === "villa-5bay") {
      const { buildDuplexShellSite } = await import("../../villa-5bay/src/shell-scene.ts");
      viewer.accept(buildDuplexShellSite({
        mode: siteOpts.existing ? "existing" : "proposed",
        roof: siteOpts.roof,
        context: siteOpts.context,
        plot: siteOpts.plot,
      }));
    } else {
      const scene = await plugin.buildSite();
      const marker = scene.root as { __hostPlaceholder?: string } | Object3D | null;
      if (marker && typeof marker === "object" && "__hostPlaceholder" in marker) {
        const kind = marker.__hostPlaceholder;
        scene.root = kind === "anhua-house" ? anhuaHostPagesPlaceholder() : stubHouseGroup();
      }
      viewer.accept(scene);
    }
    viewer.setExploded(siteOpts.explode);
    const first = cameras[0]?.id ?? "aerial";
    const pose = poseTable[first];
    if (pose) viewer.frame(pose);
  };

  const refreshFloorPlan = async () => {
    const planPanel = root.querySelector<HTMLElement>("#plan-panel");
    if (planPanel) planPanel.hidden = false;
    document.body.classList.add("plan-designer", "shell-embed");
    const host = root.querySelector<HTMLElement>("#plan-drawing");
    if (!host) return;
    const svg = plugin.renderFloorPlan?.(floorIndex)
      ?? `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 4000 3000"><text x="2000" y="1500" text-anchor="middle" font-size="180">无平面</text></svg>`;
    host.innerHTML = svg;
    const svgEl = host.querySelector("svg");
    if (svgEl) {
      planSession?.dispose();
      planSession = new PlanSession({
        port,
        host: svgEl as unknown as HTMLElement,
        flipZ: plugin.meta.id === "villa-5bay",
        worldPoint: event => {
          const pt = (svgEl as SVGSVGElement).createSVGPoint();
          pt.x = event.clientX;
          pt.y = event.clientY;
          const ctm = svgEl.getScreenCTM();
          if (!ctm) return null;
          const local = pt.matrixTransform(ctm.inverse());
          return { x: Math.round(local.x), z: Math.round(plugin.meta.id === "villa-5bay" ? -local.y : local.y) };
        },
      });
    }
  };

  const bindNative = async () => {
    root.querySelectorAll<HTMLButtonElement>("[data-camera]").forEach(btn => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.camera!;
        root.querySelectorAll<HTMLButtonElement>("[data-camera]").forEach(b => {
          const on = b.dataset.camera === id;
          b.classList.toggle("active", on);
          b.setAttribute("aria-pressed", String(on));
        });
        const pose = poseTable[id];
        if (pose) viewer?.frame(pose);
      });
    });
    root.querySelector("#reset-camera")?.addEventListener("click", () => {
      const id = root.querySelector<HTMLButtonElement>("[data-camera].active")?.dataset.camera ?? "aerial";
      viewer?.frame(poseTable[id] ?? poseTable.aerial!);
    });
    root.querySelector("#host-explode")?.addEventListener("click", () => {
      siteOpts.explode = !siteOpts.explode;
      viewer?.setExploded(siteOpts.explode);
      const box = root.querySelector<HTMLInputElement>("#host-toggle-explode");
      if (box) box.checked = siteOpts.explode;
    });
    root.querySelector("#fullscreen")?.addEventListener("click", async () => {
      const stage = root.querySelector(".villa-host-model .stage");
      if (!stage) return;
      if (document.fullscreenElement) await document.exitFullscreen();
      else await stage.requestFullscreen();
    });
    root.querySelectorAll<HTMLInputElement>('input[name="floor"]').forEach(input => {
      input.addEventListener("change", () => {
        floorIndex = Number(input.value) || 0;
        void refreshFloorPlan();
      });
    });

    if (plugin.meta.id === "villa-3bay") {
      const { bindAnhuaInspectorChrome } = await import("../../villa-3bay/3bay-villa/src/shell-inspector.ts");
      bindAnhuaInspectorChrome(root, {
        onExistingChange: existing => {
          siteOpts.existing = existing;
          void ensureViewer();
        },
        onRebuild: () => {
          void ensureViewer();
          toast("已重建场地");
        },
        onToggle: state => {
          siteOpts = { ...siteOpts, ...state };
          void ensureViewer();
        },
        onOpenDimensions: () => handle.openDimensions(),
      });
    } else if (plugin.meta.id === "villa-5bay") {
      const { bindDuplexInspectorChrome } = await import("../../villa-5bay/src/shell-inspector.ts");
      bindDuplexInspectorChrome(root, {
        onExistingChange: existing => {
          siteOpts.existing = existing;
          void ensureViewer();
        },
        onRebuild: () => {
          void ensureViewer();
          toast("已重建场地");
        },
        onToggle: state => {
          siteOpts = { ...siteOpts, ...state };
          void ensureViewer();
        },
        onOpenDimensions: () => handle.openDimensions(),
      });
    } else {
      root.querySelector("[data-open-dimensions-host]")?.addEventListener("click", () => handle.openDimensions());
    }
  };

  const showLegacyTab = async (tab: string) => {
    const native = root.querySelector<HTMLElement>("#villa-host-native");
    const legacy = root.querySelector<HTMLElement>("#villa-host-legacy");
    if (!native || !legacy || !plugin.mount) {
      toast("当前插件未提供完整页回退 mount");
      return;
    }
    native.hidden = true;
    legacy.hidden = false;
    planSession?.dispose();
    planSession = null;
    viewer?.dispose();
    viewer = null;
    if (!legacyHandle) {
      legacy.innerHTML = "";
      legacyHandle = await plugin.mount(legacy, {
        tab: tab === "review" ? "design" : tab,
        assetBase: options.assetBase,
      });
    } else {
      legacyHandle.setTab(tab === "review" ? "design" : tab);
    }
  };

  const showNativeTab = async () => {
    const native = root.querySelector<HTMLElement>("#villa-host-native");
    const legacy = root.querySelector<HTMLElement>("#villa-host-legacy");
    if (legacyHandle) {
      legacyHandle.unmount();
      legacyHandle = null;
    }
    if (legacy) {
      legacy.hidden = true;
      legacy.innerHTML = "";
    }
    if (native) native.hidden = false;
    await paintNative();
    await bindNative();
    if (activeTab === "model") await ensureViewer();
    if (activeTab === "floor") await refreshFloorPlan();
  };

  const showTab = async (tab: string) => {
    ensureShell();
    activeTab = tab as ProductTabId;
    const normalized = tab === "design" ? "review" : tab;
    if (LEGACY_TABS.has(normalized) && plugin.mount) {
      await showLegacyTab(normalized);
      return;
    }
    if (!HOST_NATIVE_TABS.has(normalized) && plugin.mount) {
      await showLegacyTab(normalized);
      return;
    }
    await showNativeTab();
  };

  const handle: VillaMountHandle = {
    openDimensions: () => {
      const drawer = document.getElementById("villa-dimensions-drawer");
      if (drawer) drawer.hidden = false;
      const panel = document.getElementById("params-float");
      if (panel) panel.hidden = false;
      if (legacyHandle) legacyHandle.openDimensions();
    },
    setTab: (tab: string) => {
      void showTab(tab);
    },
    getDocumentPort: () => port,
    unmount: () => {
      planSession?.dispose();
      planSession = null;
      viewer?.dispose();
      viewer = null;
      legacyHandle?.unmount();
      legacyHandle = null;
      root.innerHTML = "";
    },
  };

  await showTab(activeTab);
  return handle;
}

/** 插件是否走宿主页（无 mount，或显式 preferHostPages）。 */
export function shouldUseHostPages(plugin: VillaPlugin, force = false) {
  if (force) return true;
  if (plugin.preferHostPages) return true;
  return !plugin.mount;
}
