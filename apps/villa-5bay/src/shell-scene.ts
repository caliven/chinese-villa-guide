/**
 * 供统一壳宿主直接调用的场地／户型产出（无需 mount 整站）。
 */
import type { BuiltScene } from "../../../packages/villa-shell/src/viewer-shell.ts";
import { defaultDimensions, newDraft, resolveVilla, type LayoutDraft, type VillaDimensions } from "./layout.ts";
import { floorPlan } from "./plan.ts";
import { buildSiteModel } from "./site-model.ts";
import { createDuplexDocumentPort } from "./duplex-adapter.ts";
import type { DocumentPort } from "../../../packages/plan-editor/src/document.ts";

let shellDimensions: VillaDimensions = structuredClone(defaultDimensions);
let shellDraft: LayoutDraft = newDraft();

export function getShellDuplexDimensions() {
  return shellDimensions;
}

export function getShellDuplexDraft() {
  return shellDraft;
}

export function setShellDuplexDimensions(next: VillaDimensions) {
  shellDimensions = next;
}

export function setShellDuplexDraft(next: LayoutDraft) {
  shellDraft = next;
}

export function buildDuplexShellSite(options: {
  mode?: "proposed" | "existing";
  roof?: boolean;
  context?: boolean;
  plot?: boolean;
} = {}): BuiltScene {
  const villa = resolveVilla(shellDimensions, shellDraft);
  const root = buildSiteModel(
    villa,
    options.mode ?? "proposed",
    options.roof ?? true,
    options.context ?? true,
    options.plot ?? true,
  );
  return {
    root,
    frame: {
      position: [18, 22, -28],
      target: [0, 2, 0],
    },
  };
}

export function renderDuplexShellFloorPlan(level: number) {
  const villa = resolveVilla(shellDimensions, shellDraft);
  return floorPlan(villa, level, "all", {
    selected: null,
    start: null,
    editing: false,
    wallWidths: true,
    dims: true,
    labels: true,
    furniture: true,
    grid: true,
    chairClearance: false,
    useClearance: false,
  });
}

export function createDuplexShellDocumentPort(host: {
  getFloor(): number;
  redraw(): void;
  toast(message: string): void;
}): DocumentPort {
  return createDuplexDocumentPort({
    getDraft: () => shellDraft,
    getVilla: () => resolveVilla(shellDimensions, shellDraft),
    getFloor: () => host.getFloor(),
    getScope: () => "all",
    commitDraft: draft => {
      shellDraft = draft;
    },
    redraw: () => host.redraw(),
    toast: message => host.toast(message),
  });
}
