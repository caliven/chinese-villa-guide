/**
 * 宿主注册的别墅方案描述（轻量，不拉 Three／整站 main）。
 * 与 apps/villa-3bay/3bay-villa/src/plugin.ts、apps/villa-5bay/src/plugin.ts 保持同步。
 */
import type { VillaCapabilities } from "../../../packages/villa-shell/src/capabilities.ts";
import type { VillaSchemeMeta } from "../../../packages/villa-shell/src/plugin.ts";

export type SchemeDescriptor = {
  meta: VillaSchemeMeta;
  capabilities: VillaCapabilities;
};

/** 旧 scheme id → 现行 id（URL／localStorage 兼容）。 */
export const SCHEME_ALIASES: Record<string, string> = {
  "anhua-main": "villa-3bay",
  duplex: "villa-5bay",
};

export function canonicalSchemeId(id: string | null | undefined): string | null {
  if (!id) return null;
  return SCHEME_ALIASES[id] ?? id;
}

export const schemes: SchemeDescriptor[] = [
  {
    meta: {
      id: "villa-3bay",
      title: "三开间别墅",
      shortTitle: "三开间别墅",
      entryPath: "/villa-3bay/",
      originalsPath: "/villa-3bay/original-materials/",
    },
    capabilities: {
      annex: true,
      units: false,
      livingVoid: true,
      portico: true,
      exteriorManaged: true,
      garage: true,
      rearBank: false,
      sun: true,
      realScene: true,
      review: true,
      sources: true,
      originals: true,
      dimensions: true,
    },
  },
  {
    meta: {
      id: "villa-5bay",
      title: "五开间别墅",
      shortTitle: "五开间别墅",
      entryPath: "/villa-5bay/",
      originalsPath: "/villa-5bay/original-materials/",
    },
    capabilities: {
      annex: false,
      units: true,
      livingVoid: false,
      portico: false,
      exteriorManaged: true,
      garage: false,
      rearBank: true,
      sun: false,
      realScene: false,
      review: false,
      sources: false,
      originals: true,
      dimensions: true,
    },
  },
  {
    meta: {
      id: "stub-demo",
      title: "样例别墅（占位）",
      shortTitle: "样例占位",
      entryPath: "/apps/stub-demo/",
    },
    capabilities: {
      annex: false,
      units: false,
      livingVoid: false,
      portico: false,
      exteriorManaged: false,
      garage: false,
      rearBank: false,
      sun: false,
      realScene: false,
      review: false,
      sources: false,
      originals: false,
      dimensions: true,
    },
  },
];

export function schemeById(id: string) {
  const canonical = canonicalSchemeId(id) ?? id;
  return schemes.find(s => s.meta.id === canonical) ?? schemes[0]!;
}
