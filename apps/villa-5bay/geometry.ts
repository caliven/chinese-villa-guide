/**
 * 双排几何实现包表面：插件与宿主应经由此或 entry 引用。
 * 实现源码已在本目录 `src/`（原 duplex-villa-3d-src）。
 */
export { mountDuplexApp } from "./src/main.ts";
export { dimensionsPanelHtml, appHtml } from "./src/ui.ts";
export {
  duplexMeta,
  duplexProductCapabilities,
  createDuplexPlugin,
} from "./src/plugin.ts";
export {
  buildDuplexShellSite,
  renderDuplexShellFloorPlan,
  createDuplexShellDocumentPort,
} from "./src/shell-scene.ts";
export {
  duplexSiteInspectorHtml,
  bindDuplexInspectorChrome,
  readDuplexInspectorState,
} from "./src/shell-inspector.ts";
