export {
  CORE_TABS, PRODUCT_TAB_LABELS, defaultCapabilities, visibleTabs,
  type ProductTabId, type VillaCapabilities,
} from "./capabilities.ts";
export { subscribeShell, publishShell, markSchemeDirty, type ShellEvent } from "./events.ts";
export {
  registerPlugin, listPlugins, getPlugin, getActivePlugin, setActivePlugin, clearPluginRegistry,
} from "./registry.ts";
export {
  productChromeHtml, productTabsHtml, schemeSwitcherHtml, dimensionsDrawerShellHtml,
} from "./chrome.ts";
export type { VillaPlugin, VillaPluginModule, VillaSchemeMeta, VillaMountHandle } from "./plugin.ts";
export type { ViewerShellHost, ViewerShellPose, ViewerShellToggles, BuiltScene } from "./viewer-shell.ts";
export { BasicViewerShellHost } from "./viewer-shell-host.ts";
export {
  installVillaAssetBase,
  uninstallVillaAssetBase,
  rewriteVillaAssetUrl,
  rewriteMountedAssetAttrs,
  villaAssetBase,
} from "./asset-base.ts";
export {
  dockParamsPanelToHostDrawer,
  installDimensionsPanelHtml,
  setHostDimensionsDrawerOpen,
  hostDimensionsDrawer,
  hostDimensionsBody,
  isShellHostRuntime,
} from "./dimensions-dock.ts";
export {
  siteWorkspaceShellHtml,
  cameraBarHtml,
  sceneToolsHtml,
  compassHtml,
  siteShellIcon,
  type SiteCameraItem,
  type SiteSceneTool,
} from "./site-shell.ts";
export {
  floorInspectorChromeHtml,
  floorModeSegmentHtml,
  floorSelectHtml,
  type FloorShellFloor,
} from "./floor-shell.ts";
