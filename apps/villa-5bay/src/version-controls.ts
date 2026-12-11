import { blankDraft, defaultDimensions, newDraft, resolveVilla, type LayoutDraft, type VillaDimensions } from "./layout.ts";
import {
  compareVersions, formalVersionId, makeVersion, parseLayoutImport, parseVersion, versionKinds, versionSummary, versionTitle,
  type Version, type VersionKind, type VersionSummary,
} from "./versions.ts";

export const layoutVersionDialogHtml = `<dialog id="layout-version-dialog" class="layout-version-dialog" aria-labelledby="layout-version-dialog-title">
  <form id="layout-version-form">
    <h2 id="layout-version-dialog-title">新增户型</h2>
    <p id="layout-version-dialog-note"></p>
    <label for="layout-version-name">户型名称</label>
    <input id="layout-version-name" name="title" required maxlength="60" autocomplete="off" />
    <p id="layout-version-error" class="layout-version-error" role="alert"></p>
    <div class="layout-version-dialog-actions"><button type="button" id="layout-version-cancel" class="secondary-button">取消</button><button type="submit" id="layout-version-submit" class="secondary-button">确定</button></div>
  </form>
</dialog>`;

interface VersionHost {
  getDimensions: () => VillaDimensions;
  getDraft: () => LayoutDraft;
  readDimensions: () => VillaDimensions;
  apply: (dimensions: VillaDimensions, draft: LayoutDraft, options: { resetHistory: boolean; fillDimensions: boolean }) => void;
  onLayoutCreated?: () => void;
  canSaveLayout?: () => boolean;
}

const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
const sizeSelectionKey = "duplex-villa/version/尺寸";
const defaultLayoutKey = "duplex-villa/default-layout";
const browserLayoutPrefix = "duplex-villa/browser-layout/";
const versionUrl = (kind: VersionKind, id: string) => `./data/${encodeURIComponent(kind)}/${encodeURIComponent(id)}.json`;
const clock = new Intl.DateTimeFormat("zh-CN", { timeZone: "Asia/Shanghai", dateStyle: "short", timeStyle: "medium" });

function readPreference(key: string) {
  try { return localStorage.getItem(key) ?? ""; }
  catch { return ""; }
}

function download(version: Version) {
  const file = new Blob([JSON.stringify(version, null, 2) + "\n"], { type: "application/json" });
  const url = URL.createObjectURL(file);
  const link = document.createElement("a");
  link.href = url;
  link.download = `五开间别墅-${version.kind}-${version.title.replace(/[\\/:*?"<>|]/g, "-")}.json`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

async function requestVersion(method: "POST" | "PUT" | "PATCH" | "DELETE", kind: VersionKind, fields: Record<string, unknown>) {
  const response = await fetch("./api/versions", {
    method, headers: { "Content-Type": "application/json" }, body: JSON.stringify({ kind, ...fields }),
  });
  const result = await response.json().catch(() => null);
  if (!response.ok) throw new Error(result?.error ?? "服务器未能完成版本操作。");
  return result as unknown;
}

export function createVersionControls(host: VersionHost) {
  const published: Record<VersionKind, VersionSummary[]> = { 尺寸: [], 户型: [] };
  const localSizes = new Map<string, Version<"尺寸">>();
  const localLayouts = new Map<string, Version<"户型">>();
  const selected: Record<VersionKind, string> = { 尺寸: "", 户型: "" };
  const writable: Record<VersionKind, boolean> = { 尺寸: false, 户型: false };
  let busy = true;
  let importedTitle = "";
  let startupLayout = readPreference(defaultLayoutKey);
  let dialogAction: "new" | "copy" | "rename" = "new";
  const dialog = $<HTMLDialogElement>("layout-version-dialog");

  const localVersions = (kind: VersionKind) => kind === "尺寸" ? localSizes : localLayouts;
  const allVersions = (kind: VersionKind) => {
    return kind === "尺寸" ? published.尺寸 : [...localLayouts.values(), ...published.户型].sort(compareVersions);
  };
  const currentLayout = () => allVersions("户型").find(version => version.id === selected.户型);
  const editable = (id: string) => id && id !== formalVersionId
    && (localLayouts.has(id) || writable.户型 && published.户型.some(version => version.id === id));

  function tell(kind: VersionKind, message: string, error = false) {
    const status = $(kind === "尺寸" ? "dimensions-status" : "layout-save-status");
    status.textContent = message;
    status.dataset.error = String(error);
  }

  function tellError(kind: VersionKind, error: unknown) {
    tell(kind, error instanceof Error ? error.message : "版本操作失败。", true);
  }

  function sizeDeletable(id: string) {
    return !!id && id !== formalVersionId && (localSizes.has(id) || writable.尺寸 && published.尺寸.some(version => version.id === id));
  }

  function syncControls() {
    for (const suffix of ["save", "import", "export"]) {
      const cannotSave = suffix === "save" && host.canSaveLayout?.() === false;
      $("layout-" + suffix).toggleAttribute("disabled", busy || cannotSave);
    }
    $("layout-version-select").toggleAttribute("disabled", busy);
    for (const id of ["dimensions-save", "dimensions-export", "dimensions-load", "dimensions-version", "dimensions-apply", "dimensions-reset"]) {
      $(id).toggleAttribute("disabled", busy);
    }
    $("dimensions-delete").toggleAttribute("disabled", busy || !sizeDeletable($<HTMLSelectElement>("dimensions-version").value));
    for (const id of ["layout-new-version", "layout-copy-version", "layout-reset", "layout-version-cancel", "layout-version-submit"]) {
      $(id).toggleAttribute("disabled", busy);
    }
    const id = selected.户型;
    const isDefault = id !== "" && id === (startupLayout || formalVersionId);
    const defaultButton = $("layout-set-default");
    defaultButton.textContent = isDefault ? "已设为默认户型" : "设为默认户型";
    defaultButton.toggleAttribute("disabled", busy || !id || isDefault);
    $("layout-rename-version").toggleAttribute("disabled", busy || !editable(id));
    $("layout-delete-version").toggleAttribute("disabled", busy || !editable(id));
    document.getElementById("scene-layout-select")?.toggleAttribute("disabled", busy || !published.户型.length);
  }

  function markSelected(kind: VersionKind, id: string, remember = true) {
    selected[kind] = id;
    if (kind === "尺寸" && remember && id && !localSizes.has(id)) {
      try { localStorage.setItem(sizeSelectionKey, id); } catch { /* 已载入的尺寸仍可使用。 */ }
    }
    const list = allVersions(kind);
    if (kind === "户型" && startupLayout && !list.some(version => version.id === startupLayout)) startupLayout = "";
    const selects = kind === "尺寸" ? [$<HTMLSelectElement>("dimensions-version")]
      : [$<HTMLSelectElement>("layout-version-select"), document.querySelector<HTMLSelectElement>("#scene-layout-select")];
    for (const select of selects) {
      if (!select) continue;
      const workingCopy = new Option(kind === "尺寸" ? "（当前尺寸）" : "（当前草稿）", "");
      workingCopy.disabled = true;
      select.replaceChildren(workingCopy, ...list.map(version => new Option(
        kind === "尺寸" ? version.title : `${version.title}${version.id === (startupLayout || formalVersionId) ? "（默认）" : ""} · ${clock.format(new Date(version.savedAt))}`,
        version.id,
      )));
      select.value = id;
    }
    syncControls();
  }

  async function versionList(kind: VersionKind) {
    const response = await fetch(versionUrl(kind, "index"), { cache: "no-store" });
    if (!response.ok) throw new Error(`无法读取${kind}版本列表。`);
    writable[kind] = response.headers.get("X-Duplex-Version-Write") === "1";
    if (kind === "户型" && !writable.户型) readLocalLayouts();
    const result: unknown = await response.json();
    if (!Array.isArray(result)) throw new Error(`${kind}版本列表格式无效。`);
    published[kind] = result.map(versionSummary);
  }

  function readLocalLayouts() {
    try {
      for (let index = 0; index < localStorage.length; index++) {
        const key = localStorage.key(index);
        if (!key?.startsWith(browserLayoutPrefix)) continue;
        try {
          const version = parseVersion(JSON.parse(localStorage.getItem(key)!), "户型");
          if (version.id !== formalVersionId && key === browserLayoutPrefix + version.id) localLayouts.set(version.id, version);
        } catch { /* 跳过损坏的本地版本，正式版本仍可载入。 */ }
      }
    } catch { /* 无本地存储权限时，仍可读取发布版本。 */ }
  }

  async function loadVersion<K extends VersionKind>(kind: K, id: string): Promise<Version<K>> {
    const local = localVersions(kind).get(id);
    if (local) return parseVersion(local, kind);
    const response = await fetch(versionUrl(kind, id), { cache: "no-store" });
    if (!response.ok) throw new Error(`无法载入${kind}版本。`);
    const version = parseVersion(await response.json(), kind);
    if (version.id !== id) throw new Error(`${kind}版本标识与文件名不一致。`);
    return version;
  }

  function activate(version: Version, remember = true) {
    if (version.kind === "尺寸") {
      host.apply(version.value, host.getDraft(), { resetHistory: false, fillDimensions: true });
    } else {
      host.apply(host.getDimensions(), version.value, { resetHistory: true, fillDimensions: false });
      importedTitle = "";
    }
    markSelected(version.kind, version.id, remember);
  }

  function recordPublished(version: Version) {
    const others = published[version.kind].filter(existing => existing.id !== version.id);
    published[version.kind] = [version, ...others];
  }

  function writeLocalLayout(version: Version<"户型">) {
    try { localStorage.setItem(browserLayoutPrefix + version.id, JSON.stringify(version)); }
    catch { throw new Error("无法写入浏览器存储，当前户型仍可导出 JSON。"); }
    localLayouts.set(version.id, version);
  }

  function makeSizeTitle(now = new Date()) {
    const parts = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Shanghai", year: "numeric", month: "2-digit", day: "2-digit",
      hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false,
    }).formatToParts(now);
    const get = (type: Intl.DateTimeFormatPartTypes) => parts.find(part => part.type === type)?.value ?? "00";
    return `尺寸-${get("year")}${get("month")}${get("day")}-${get("hour")}${get("minute")}${get("second")}`;
  }

  async function saveDimensions() {
    const title = makeSizeTitle();
    const dimensions = host.getDimensions();
    const layout = host.getDraft();
    resolveVilla(dimensions, layout);
    if (writable.尺寸) {
      const version = parseVersion(await requestVersion("POST", "尺寸", { title, value: dimensions, dimensions, layout }), "尺寸");
      recordPublished(version);
      activate(version);
      tell("尺寸", `已保存版本「${version.title}」。`);
    } else {
      const version = makeVersion("尺寸", dimensions, crypto.randomUUID(), title, new Date().toISOString());
      localSizes.set(version.id, version);
      recordPublished(version);
      activate(version, false);
      download(version);
      tell("尺寸", `已保存并下载「${version.title}」。`);
    }
  }

  async function exportDimensions() {
    const dimensions = host.getDimensions();
    const layout = host.getDraft();
    resolveVilla(dimensions, layout);
    const title = allVersions("尺寸").find(version => version.id === selected.尺寸)?.title || "当前尺寸";
    download(makeVersion("尺寸", dimensions, crypto.randomUUID(), title, new Date().toISOString()));
    tell("尺寸", "已保存到文件。");
  }

  async function loadSelectedDimensions() {
    const id = $<HTMLSelectElement>("dimensions-version").value;
    if (!id) throw new Error("请先选择一个已保存的尺寸版本。");
    const version = await loadVersion("尺寸", id);
    activate(version);
    tell("尺寸", `已载入「${version.title}」。`);
  }

  async function deleteSelectedDimensions() {
    const id = selected.尺寸 || $<HTMLSelectElement>("dimensions-version").value;
    if (!sizeDeletable(id)) throw new Error("请先选择可删除的尺寸版本（正式默认不可删）。");
    const current = allVersions("尺寸").find(version => version.id === id);
    if (!current) throw new Error("未找到要删除的尺寸版本。");
    if (!window.confirm(`确定删除尺寸版本「${current.title}」？不可撤销。`)) return;
    if (localSizes.has(id)) localSizes.delete(id);
    if (writable.尺寸 && published.尺寸.some(version => version.id === id)) {
      await requestVersion("DELETE", "尺寸", { id });
    }
    published.尺寸 = published.尺寸.filter(version => version.id !== id);
    markSelected("尺寸", "");
    try {
      activate(await loadVersion("尺寸", formalVersionId));
      tell("尺寸", `已删除「${current.title}」。`);
    } catch {
      tell("尺寸", `已删除「${current.title}」。正式版本载入失败，当前画面保留。`, true);
    }
  }

  async function persistLayout(value: LayoutDraft, title: string, existing?: VersionSummary) {
    const dimensions = host.getDimensions();
    resolveVilla(dimensions, value);
    if (writable.户型) {
      const version = parseVersion(await requestVersion(existing ? "PUT" : "POST", "户型", {
        id: existing?.id, title, value, dimensions,
      }), "户型");
      recordPublished(version);
      return version;
    }
    const version = makeVersion("户型", value, existing?.id ?? crypto.randomUUID(), title, new Date().toISOString());
    writeLocalLayout(version);
    return version;
  }

  function suggestName(base: string) {
    const list = allVersions("户型");
    const stem = base.slice(0, 54);
    let candidate = stem;
    for (let suffix = 2; list.some(version => version.title === candidate); suffix++) candidate = `${stem}（${suffix}）`;
    return candidate;
  }

  async function saveLayout() {
    const current = currentLayout();
    const existing = current && editable(current.id) ? current : undefined;
    const title = existing?.title ?? suggestName(importedTitle || `户型 ${clock.format(new Date())}`);
    const version = await persistLayout(host.getDraft(), title, existing);
    importedTitle = "";
    markSelected("户型", version.id);
    tell("户型", `已保存「${version.title}」${writable.户型 ? "。" : "到当前浏览器。"}`);
  }

  async function run(kind: VersionKind, action: () => void | Promise<void>, showError = (error: unknown) => tellError(kind, error)) {
    if (busy) return;
    busy = true;
    syncControls();
    try { await action(); }
    catch (error) { markSelected(kind, selected[kind], false); showError(error); }
    finally { busy = false; syncControls(); }
  }

  function openDialog(action: typeof dialogAction) {
    if (busy) return;
    const current = currentLayout();
    if (action === "rename" && (!current || !editable(current.id))) return;
    dialogAction = action;
    const [heading, note, name] = action === "new"
      ? ["新增户型", "保留建筑外轮廓和固定核心，清空两户三层的可编辑室内布置。", suggestName("新户型")]
      : action === "copy" ? ["复制户型", "复制当前两户三层的完整户型，包含尚未保存的编辑。", suggestName(`${current?.title ?? "当前户型"} - 副本`)]
      : ["重命名户型", "版本编号、保存时间和图纸内容保持原样。", current!.title];
    $("layout-version-dialog-title").textContent = heading;
    $("layout-version-dialog-note").textContent = note;
    $("layout-version-error").textContent = "";
    const input = $<HTMLInputElement>("layout-version-name");
    input.value = name;
    dialog.showModal();
    input.focus();
    input.select();
  }

  async function submitDialog() {
    const title = versionTitle($<HTMLInputElement>("layout-version-name").value);
    if (dialogAction === "rename") {
      const current = currentLayout();
      if (!current || !editable(current.id)) throw new Error("请先选择可重命名的版本。");
      if (writable.户型) {
        const version = parseVersion(await requestVersion("PATCH", "户型", { id: current.id, title }), "户型");
        recordPublished(version);
      } else {
        const version = await loadVersion("户型", current.id);
        writeLocalLayout({ ...version, title });
      }
      markSelected("户型", current.id);
      tell("户型", `已重命名为「${title}」。`);
    } else {
      const layout = dialogAction === "new" ? blankDraft() : host.getDraft();
      const version = await persistLayout(layout, title);
      activate(version);
      host.onLayoutCreated?.();
      tell("户型", `已${dialogAction === "new" ? "新增" : "复制"}户型「${title}」${writable.户型 ? "。" : "到当前浏览器。"}`);
    }
    dialog.close();
  }

  function setDefaultLayout() {
    const current = currentLayout();
    if (!current) throw new Error("请先保存并选择一个户型版本。");
    try { localStorage.setItem(defaultLayoutKey, current.id); }
    catch { throw new Error("无法使用浏览器存储，请允许本地存储后重试。"); }
    startupLayout = current.id;
    markSelected("户型", current.id);
    tell("户型", `已将「${current.title}」设为默认户型，刷新后载入已保存的版本。`);
  }

  async function deleteLayout() {
    const current = currentLayout();
    if (!current || !editable(current.id)) return;
    if (!window.confirm(`确定删除户型版本「${current.title}」？两户三层一体删除，不可撤销。`)) return;
    if (writable.户型) {
      await requestVersion("DELETE", "户型", { id: current.id });
      published.户型 = published.户型.filter(version => version.id !== current.id);
    } else {
      localStorage.removeItem(browserLayoutPrefix + current.id);
      localLayouts.delete(current.id);
    }
    const fallback = startupLayout !== current.id && startupLayout || formalVersionId;
    if (startupLayout === current.id) {
      try { localStorage.removeItem(defaultLayoutKey); } catch { /* 启动时仍会退回正式数据。 */ }
      startupLayout = "";
    }
    markSelected("户型", "");
    try {
      activate(await loadVersion("户型", fallback));
      tell("户型", `已删除「${current.title}」。`);
    } catch {
      tell("户型", `已删除「${current.title}」。备用版本载入失败，当前画面保留为草稿。`, true);
    }
  }

  const closeMenu = (control: Element) => control.closest("details")?.removeAttribute("open");
  const layoutClick = (suffix: string, action: () => void | Promise<void>) => {
    const control = $("layout-" + suffix);
    control.addEventListener("click", () => {
      closeMenu(control);
      void run("户型", action);
    });
  };

  $("dimensions-version").addEventListener("change", () => syncControls());
  $("dimensions-load").addEventListener("click", () => void run("尺寸", loadSelectedDimensions));
  $("dimensions-delete").addEventListener("click", () => void run("尺寸", deleteSelectedDimensions));
  $("dimensions-save").addEventListener("click", () => void run("尺寸", saveDimensions));
  $("dimensions-export").addEventListener("click", () => void run("尺寸", exportDimensions));

  {
    const selectVersion = (event: Event) => {
      const id = (event.currentTarget as HTMLSelectElement).value;
      if (id && id !== selected.户型) void run("户型", async () => {
        const version = await loadVersion("户型", id);
        activate(version);
        tell("户型", `已载入「${version.title}」。`);
      });
    };
    $("layout-version-select").addEventListener("change", selectVersion);
    document.getElementById("scene-layout-select")?.addEventListener("change", selectVersion);
    $("layout-save").addEventListener("click", () => void run("户型", saveLayout));
    $("layout-export").addEventListener("click", event => {
      closeMenu(event.currentTarget as Element);
      void run("户型", () => {
        const dimensions = host.getDimensions();
        const layout = host.getDraft();
        resolveVilla(dimensions, layout);
        const title = allVersions("户型").find(version => version.id === selected.户型)?.title || importedTitle || "当前草稿";
        download(makeVersion("户型", layout, crypto.randomUUID(), title, new Date().toISOString()));
        tell("户型", "JSON 已下载。");
      });
    });
    $<HTMLInputElement>("layout-import").addEventListener("change", event => {
      const input = event.currentTarget as HTMLInputElement;
      const file = input.files?.[0];
      input.value = "";
      closeMenu(input);
      if (file) void run("户型", async () => {
        const data: unknown = JSON.parse(await file.text());
        const version = parseLayoutImport(data, crypto.randomUUID(), new Date().toISOString());
        host.apply(host.getDimensions(), version.value, { resetHistory: true, fillDimensions: false });
        importedTitle = version.title;
        markSelected("户型", "");
        tell("户型", `已导入「${version.title}」，可保存为户型版本。`);
      });
    });
  }

  for (const [suffix, action] of [["new-version", "new"], ["copy-version", "copy"], ["rename-version", "rename"]] as const) {
    const control = $("layout-" + suffix);
    control.addEventListener("click", () => { closeMenu(control); openDialog(action); });
  }
  layoutClick("set-default", setDefaultLayout);
  layoutClick("delete-version", deleteLayout);
  layoutClick("reset", async () => {
    if (!window.confirm("确定恢复正式户型数据？当前未保存的编辑将被替换。")) return;
    activate(await loadVersion("户型", formalVersionId));
    tell("户型", "已恢复正式户型数据。");
  });
  $("layout-version-cancel").addEventListener("click", () => dialog.close());
  dialog.addEventListener("cancel", event => { if (busy) event.preventDefault(); });
  $("layout-version-form").addEventListener("submit", event => {
    event.preventDefault();
    $("layout-version-error").textContent = "";
    void run("户型", submitDialog, error => {
      $("layout-version-error").textContent = error instanceof Error ? error.message : "户型版本操作失败。";
    });
  });

  async function loadInitial<K extends VersionKind>(kind: K, preferred: string) {
    await versionList(kind);
    if (preferred && preferred !== formalVersionId && allVersions(kind).some(version => version.id === preferred)) {
      try { return await loadVersion(kind, preferred); } catch { /* 回退到随项目发布的正式版本。 */ }
    }
    return loadVersion(kind, formalVersionId);
  }

  async function initialize() {
    syncControls();
    const [size, layout] = await Promise.allSettled([
      loadInitial("尺寸", readPreference(sizeSelectionKey)), loadInitial("户型", startupLayout),
    ]);
    try {
      host.apply(size.status === "fulfilled" ? size.value.value : defaultDimensions,
        layout.status === "fulfilled" ? layout.value.value : newDraft(), { resetHistory: true, fillDimensions: true });
      markSelected("尺寸", size.status === "fulfilled" ? size.value.id : "", false);
      markSelected("户型", layout.status === "fulfilled" ? layout.value.id : "", false);
    } catch (error) {
      host.apply(defaultDimensions, newDraft(), { resetHistory: true, fillDimensions: true });
      for (const kind of versionKinds) {
        markSelected(kind, published[kind].some(version => version.id === formalVersionId) ? formalVersionId : "", false);
        tellError(kind, error);
      }
    } finally {
      if (size.status === "rejected") tellError("尺寸", size.reason);
      if (layout.status === "rejected") tellError("户型", layout.reason);
      busy = false;
      syncControls();
    }
  }

  return { initialize, markSelected, tell, tellError, get busy() { return busy; } };
}
