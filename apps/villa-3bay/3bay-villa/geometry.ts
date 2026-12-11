/**
 * 实景几何实现包表面：插件与宿主应经由此或 entry 引用。
 * 实现源码已在本目录 `src/`（原 villa-3d-src）。
 */
export { mountAnhuaMain } from "./src/main.ts";
export { villaParamsPanelHtml } from "./src/villa-params-ui.ts";
export {
  anhuaMainMeta,
  anhuaMainProductCapabilities,
  createAnhuaMainPlugin,
} from "./src/plugin.ts";
export {
  buildAnhuaShellSite,
  renderAnhuaShellFloorPlan,
  createAnhuaShellDocumentPort,
  ANHUA_SHELL_CAMERAS,
  ANHUA_SHELL_POSES,
} from "./src/shell-scene.ts";
export {
  anhuaSiteInspectorHtml,
  bindAnhuaInspectorChrome,
  readAnhuaInspectorState,
} from "./src/shell-inspector.ts";
