import { parseDimensions, parseLayout, type LayoutDraft, type VillaDimensions } from "./layout.ts";

type Values = { 尺寸: VillaDimensions; 户型: LayoutDraft };
export type VersionKind = keyof Values;
export interface VersionSummary {
  id: string;
  title: string;
  savedAt: string;
}

export type Version<K extends VersionKind = VersionKind> = {
  [P in K]: VersionSummary & { project: "duplex-villa"; schema: 1; kind: P; value: Values[P] };
}[K];

export const versionKinds = ["尺寸", "户型"] as const;
export const formalVersionId = "default";
export const isVersionId = (value: unknown): value is string => typeof value === "string" && /^[a-z0-9][a-z0-9-]{0,79}$/.test(value);
export function versionTitle(value: unknown) {
  if (typeof value !== "string" || !value.trim() || value.trim().length > 60) throw new Error("请输入 1–60 字的版本名称。");
  return value.trim();
}

export function versionSummary(input: unknown): VersionSummary {
  if (!input || typeof input !== "object") throw new Error("版本信息无效。");
  const { id, title, savedAt } = input as Partial<VersionSummary>;
  if (!isVersionId(id) || id === "index" || typeof savedAt !== "string" || !Number.isFinite(Date.parse(savedAt))) {
    throw new Error("版本标识或保存时间无效。");
  }
  return { id, title: versionTitle(title), savedAt };
}

export function compareVersions(a: VersionSummary, b: VersionSummary) {
  return Number(a.id === formalVersionId) - Number(b.id === formalVersionId)
    || Date.parse(b.savedAt) - Date.parse(a.savedAt) || a.id.localeCompare(b.id);
}

export function makeVersion<K extends VersionKind>(kind: K, value: unknown, id: string, title: unknown, savedAt: string): Version<K> {
  return {
    project: "duplex-villa", schema: 1, kind, ...versionSummary({ id, title, savedAt }),
    value: (kind === "尺寸" ? parseDimensions(value) : parseLayout(value)) as Values[K],
  };
}

export function parseVersion<K extends VersionKind>(input: unknown, kind: K): Version<K> {
  if (!input || typeof input !== "object") throw new Error("无法读取版本文件。");
  const { project, schema, kind: type, value, id, title, savedAt } = input as Partial<Version>;
  if (project === "duplex-villa" && schema === 1 && type === undefined && kind === "户型") {
    parseLayout(input);
  }
  if (project !== "duplex-villa" || schema !== 1 || type !== kind || !id || !savedAt) {
    throw new Error(`请选择五开间别墅的${kind}版本文件。`);
  }
  return makeVersion(kind, value, id, title, savedAt);
}

export function parseLayoutImport(input: unknown, id: string, savedAt: string) {
  if (input && typeof input === "object" && "kind" in input) return parseVersion(input, "户型");
  return makeVersion("户型", input, id, "导入户型", savedAt);
}
