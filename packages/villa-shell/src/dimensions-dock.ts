/** 统一尺寸抽屉：字段 HTML 由插件 dimensionsPanelHtml 贡献，不再依赖整块停靠迁移。 */

export function hostDimensionsDrawer(): HTMLElement | null {
  return document.getElementById("villa-dimensions-drawer");
}

export function hostDimensionsBody(): HTMLElement | null {
  return hostDimensionsDrawer()?.querySelector<HTMLElement>(".villa-dimensions-body") ?? null;
}

/** 把插件贡献的尺寸面板 HTML 写入宿主抽屉（替换占位）。 */
export function installDimensionsPanelHtml(html: string): HTMLElement | null {
  const body = hostDimensionsBody();
  if (!body || !html.trim()) return null;
  body.innerHTML = html;
  const panel = body.querySelector<HTMLElement>("#params-float");
  if (panel) {
    panel.classList.add("params-float--docked");
    panel.hidden = true;
    panel.style.position = "relative";
    panel.style.inset = "auto";
    panel.style.top = "auto";
    panel.style.left = "auto";
    panel.style.right = "auto";
    panel.style.width = "100%";
    panel.style.maxHeight = "none";
    panel.style.pointerEvents = "auto";
  }
  return panel;
}

/**
 * @deprecated 过渡期兼容：若面板仍在插件根内，再迁入抽屉。
 * 新路径请用 installDimensionsPanelHtml + dimensionsPanelHtml。
 */
export function dockParamsPanelToHostDrawer(panel: HTMLElement): boolean {
  const drawer = hostDimensionsDrawer();
  const body = drawer?.querySelector<HTMLElement>(".villa-dimensions-body");
  if (!drawer || !body) return false;

  if (panel.parentElement !== body) {
    body.replaceChildren(panel);
  }
  panel.classList.add("params-float--docked");
  panel.hidden = false;
  panel.style.position = "relative";
  panel.style.inset = "auto";
  panel.style.top = "auto";
  panel.style.left = "auto";
  panel.style.right = "auto";
  panel.style.width = "100%";
  panel.style.maxHeight = "none";
  panel.style.pointerEvents = "auto";
  drawer.hidden = false;
  return true;
}

export function setHostDimensionsDrawerOpen(open: boolean) {
  const drawer = hostDimensionsDrawer();
  if (!drawer) return;
  drawer.hidden = !open;
  const panel =
    drawer.querySelector<HTMLElement>("#params-float") ??
    document.getElementById("params-float");
  if (panel && panel.classList.contains("params-float--docked")) {
    panel.hidden = !open;
  }
}

export function isShellHostRuntime() {
  return Boolean((globalThis as { __VILLA_SHELL_HOST__?: boolean }).__VILLA_SHELL_HOST__);
}
