/**
 * 供统一壳宿主直接调用的实景场地／户型产出（无需 mount 整站）。
 */
import * as THREE from "three";
import type { BuiltScene } from "../../../../packages/villa-shell/src/viewer-shell.ts";
import type { DocumentPort } from "../../../../packages/plan-editor/src/document.ts";
import { villaLayoutFromDraft, buildVilla } from "./architecture.ts";
import { buildSite } from "./terrain.ts";
import { materials } from "./primitives.ts";
import { floorPlan } from "./plan.ts";
import { site } from "./data.ts";
import { DEFAULT_ROOF_STYLE } from "./roof-options.ts";
import {
  clonePublishedLayout,
  loadLayoutDraft,
  type LayoutDraft,
} from "./layout-draft.ts";
import { createVillaDocumentPort } from "./villa-adapter.ts";

let shellDraft: LayoutDraft = loadLayoutDraft() ?? clonePublishedLayout();

export function getShellAnhuaDraft() {
  return shellDraft;
}

export function setShellAnhuaDraft(next: LayoutDraft) {
  shellDraft = next;
}

/** 实景相机位（世界米，与 VillaViewer.setCamera 一致）。 */
export const ANHUA_SHELL_CAMERAS = [
  { id: "aerial", label: "鸟瞰" },
  { id: "north", label: "北立面" },
  { id: "south", label: "南侧" },
  { id: "courtyard", label: "院坪" },
  { id: "garage", label: "地库" },
  { id: "overview", label: "上帝视角" },
] as const;

export const ANHUA_SHELL_POSES: Record<string, { position: [number, number, number]; target: [number, number, number] }> = {
  aerial: { position: [42, 36, -49], target: [16, 2.5, 3] },
  north: { position: [19.5, 9.5, -44], target: [19.5, 4, 1] },
  south: { position: [13.5, 28, 34], target: [13.5, 4.2, 4] },
  courtyard: { position: [19.5, 24.5, -48], target: [19.5, 1.6, -3.5] },
  garage: { position: [38, 16, -30], target: [21.5, -2.2, -6] },
  overview: { position: [0, 100, -130], target: [0, 5, 1.5] },
};

export function buildAnhuaShellSite(options: {
  roofStyle?: typeof DEFAULT_ROOF_STYLE;
  withLabels?: boolean;
  /** 现状模式：隐藏新建方案组，只留场地／现状。 */
  existing?: boolean;
  roof?: boolean;
  context?: boolean;
} = {}): BuiltScene {
  const mat = materials();
  const layout = villaLayoutFromDraft(shellDraft);
  const villa = buildVilla(
    mat,
    options.withLabels ?? true,
    site.roofFenShui,
    options.roofStyle ?? DEFAULT_ROOF_STYLE,
    layout,
  );
  const land = buildSite(mat);
  const root = new THREE.Group();
  root.name = "anhua-shell-site";
  const showContext = options.context ?? true;
  const showRoof = options.roof ?? true;
  const existing = options.existing ?? false;
  land.context.visible = showContext;
  land.existing.visible = true;
  land.proposed.visible = !existing;
  villa.group.visible = !existing;
  villa.roof.visible = showRoof && !existing;
  villa.annexRoof.visible = showRoof && !existing;
  // 与 VillaViewer 入 mmRoot 的场地分组一致（buildSite 返回命名组对象，不是单一 Object3D）
  root.add(
    land.context,
    land.fixed,
    land.existing,
    land.proposed,
    land.dimensions,
    villa.group,
  );
  return {
    root,
    frame: ANHUA_SHELL_POSES.aerial,
  };
}

export function renderAnhuaShellFloorPlan(level: number) {
  const sourceLevel = Math.max(0, Math.min(2, level));
  return floorPlan(sourceLevel, false, false, {
    editorCanvas: true,
    editable: true,
  }, undefined);
}

export function createAnhuaShellDocumentPort(host: {
  getFloor(): number;
  redraw(): void;
  toast(message: string): void;
}): DocumentPort {
  return createVillaDocumentPort({
    getDraft: () => shellDraft,
    getFloor: () => host.getFloor(),
    commitDraft: draft => {
      shellDraft = draft;
    },
    redraw: () => host.redraw(),
    toast: message => host.toast(message),
  });
}
