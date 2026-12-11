import { activeConstructionScheme, assertConstructionScope, dataDirectory, type ConstructionScheme } from "./construction-scheme.ts";
/**
 * 尺寸／户型版本：写入仓库 data/尺寸、data/户型，三层户型一体存取。
 */
import {
  getVillaParams,
  normalizeVillaParamsLengths,
  type VillaParams,
  validateVillaParams,
} from "./villa-params.ts";
import {
  parseLayoutDraftManaged,
  type LayoutDraft,
} from "./layout-draft.ts";
import type { CourtyardDimLayout } from "./courtyard-dim-drag.ts";
import { parseCourtyardFinish, type CourtyardFinish } from "./courtyard-finishes.ts";
import { DEFAULT_ROOF_STYLE, parseRoofStyle, type RoofStyle } from "./roof-options.ts";
import { formatSavedAt, makeVersionId } from "./scheme-store.ts";
import {
  LENGTH_UNITS,
  isMeterLayoutDraft,
  isMeterLengthPayload,
  migrateCourtyardDimLayoutToMm,
  migrateLayoutLengthsToMm,
  migrateVillaParamsToMm,
} from "./units.ts";

export const dataVersionsSchema = "anhua-villa-data-versions-v1" as const;
export const sizeDocSchema = "anhua-villa-尺寸-v1" as const;
export const layoutDocSchema = "anhua-villa-户型-v1" as const;

export type DataKind = "尺寸" | "户型";

export type DataVersionMeta = {
  id: string;
  title: string;
  savedAt: string;
  file: string;
};

export type DataVersionsIndex = {
  schema: typeof dataVersionsSchema;
  kind: DataKind;
  versions: DataVersionMeta[];
};

/** 尺寸版本：方案参数及相关外观／院坪选择（不含户型草稿）。 */
export type SizeVersionDocument = {
  constructionScheme?: ConstructionScheme;
  schema: typeof sizeDocSchema;
  /** 长度单位；缺省或 "m" 视为旧米制稿，读入时迁成毫米。 */
  units: typeof LENGTH_UNITS;
  id: string;
  title: string;
  savedAt: string;
  villaParams: VillaParams;
  courtyardDimLayout: CourtyardDimLayout;
  roofStyle: RoofStyle;
  courtyardFinish: CourtyardFinish;
  neighborCourtyardFinish: CourtyardFinish;
};

/** 户型版本：一二三楼一体（LayoutDraft.floors 必为 3 层）。 */
export type LayoutVersionDocument = {
  constructionScheme?: ConstructionScheme;
  schema: typeof layoutDocSchema;
  /** 长度单位；缺省或 "m" 视为旧米制稿，读入时迁成毫米。 */
  units: typeof LENGTH_UNITS;
  id: string;
  title: string;
  savedAt: string;
  layoutDraft: LayoutDraft;
};

export type DataPersistResult = {
  ok: boolean;
  via: "api" | "download";
  path?: string;
  message: string;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === "object" && !Array.isArray(value);
}

export function dataKindDir(kind: DataKind) {
  return kind;
}

export function dataIndexUrl(kind: DataKind) {
  return `./${dataDirectory()}/${encodeURIComponent(kind)}/index.json`;
}

export function dataVersionUrl(kind: DataKind, file: string) {
  return `./${dataDirectory()}/${encodeURIComponent(kind)}/${encodeURIComponent(file)}`;
}

/** 中文前缀＋日期时间，如 尺寸-20261017-143052 */
export function makeDataVersionTitle(kind: DataKind, now = new Date()) {
  return `${kind}-${makeVersionId(now)}`;
}

function parseCourtyardDimLayout(raw: unknown): CourtyardDimLayout {
  const out: CourtyardDimLayout = {};
  if (!isRecord(raw)) return out;
  for (const [id, value] of Object.entries(raw)) {
    if (typeof value === "number" && Number.isFinite(value)) out[id] = value;
  }
  return out;
}

export function buildSizeVersionDocument(input?: {
  id?: string;
  title?: string;
  courtyardDimLayout?: CourtyardDimLayout;
  roofStyle?: RoofStyle;
  courtyardFinish?: CourtyardFinish;
  neighborCourtyardFinish?: CourtyardFinish;
}): SizeVersionDocument {
  const now = new Date();
  const title = input?.title ?? makeDataVersionTitle("尺寸", now);
  return {
    constructionScheme: activeConstructionScheme,
    schema: sizeDocSchema,
    units: LENGTH_UNITS,
    id: input?.id ?? title,
    title,
    savedAt: formatSavedAt(now),
    villaParams: getVillaParams(),
    courtyardDimLayout: input?.courtyardDimLayout ?? {},
    roofStyle: input?.roofStyle ?? DEFAULT_ROOF_STYLE,
    courtyardFinish: input?.courtyardFinish ?? "concrete",
    neighborCourtyardFinish: input?.neighborCourtyardFinish ?? "concrete",
  };
}

export function buildLayoutVersionDocument(
  layoutDraft: LayoutDraft,
  input?: { id?: string; title?: string },
): LayoutVersionDocument {
  if (!layoutDraft.floors || layoutDraft.floors.length !== 3) {
    throw new Error("户型版本必须包含一二三楼共三层");
  }
  const now = new Date();
  const title = input?.title ?? makeDataVersionTitle("户型", now);
  return {
    constructionScheme: activeConstructionScheme,
    schema: layoutDocSchema,
    units: LENGTH_UNITS,
    id: input?.id ?? title,
    title,
    savedAt: formatSavedAt(now),
    layoutDraft: structuredClone(layoutDraft),
  };
}

export function parseSizeVersionDocument(input: unknown, scheme: ConstructionScheme = activeConstructionScheme): SizeVersionDocument {
  if (!isRecord(input)) throw new Error("尺寸文件不是对象");
  assertConstructionScope(input, scheme);
  if (input.schema !== sizeDocSchema) throw new Error(`尺寸版本应为 ${sizeDocSchema}`);
  const rawParams = isRecord(input.villaParams) ? input.villaParams : {};
  const meter =
    input.units === "mm"
      ? false
      : input.units === "m" ||
        isMeterLengthPayload(input, {
          mainWidth: typeof rawParams.mainWidth === "number" ? rawParams.mainWidth : undefined,
        });
  const raw: Record<string, unknown> = meter
    ? {
        ...input,
        units: LENGTH_UNITS,
        villaParams: migrateVillaParamsToMm(rawParams),
        courtyardDimLayout: isRecord(input.courtyardDimLayout)
          ? migrateCourtyardDimLayoutToMm(input.courtyardDimLayout as Record<string, number>)
          : input.courtyardDimLayout,
      }
    : input;
  const villaParams = normalizeVillaParamsLengths(isRecord(raw.villaParams) ? raw.villaParams : {}, scheme);
  const issues = validateVillaParams(villaParams, scheme);
  if (issues.length) throw new Error(issues.map((i) => i.message).join("；"));
  return {
    constructionScheme: scheme,
    schema: sizeDocSchema,
    units: LENGTH_UNITS,
    id: typeof raw.id === "string" && raw.id ? raw.id : "尺寸",
    title: typeof raw.title === "string" && raw.title ? raw.title : "尺寸",
    savedAt: typeof raw.savedAt === "string" ? raw.savedAt : formatSavedAt(),
    villaParams,
    courtyardDimLayout: parseCourtyardDimLayout(raw.courtyardDimLayout),
    roofStyle: parseRoofStyle(typeof raw.roofStyle === "string" ? raw.roofStyle : undefined),
    courtyardFinish: parseCourtyardFinish(raw.courtyardFinish),
    neighborCourtyardFinish: parseCourtyardFinish(raw.neighborCourtyardFinish),
  };
}

export function parseLayoutVersionDocument(raw: unknown, scheme: ConstructionScheme = activeConstructionScheme): LayoutVersionDocument {
  if (!isRecord(raw)) throw new Error("户型文件不是对象");
  assertConstructionScope(raw, scheme);
  if (raw.schema !== layoutDocSchema) throw new Error(`户型版本应为 ${layoutDocSchema}`);
  if (raw.layoutDraft == null) throw new Error("户型版本缺少 layoutDraft");
  const meter =
    raw.units === "mm" ? false : raw.units === "m" || isMeterLayoutDraft(raw.layoutDraft);
  const draftRaw = meter ? migrateLayoutLengthsToMm(raw.layoutDraft) : raw.layoutDraft;
  const layoutDraft = parseLayoutDraftManaged(JSON.stringify(draftRaw));
  if (layoutDraft.floors.length !== 3) throw new Error("户型版本必须包含一二三楼共三层");
  return {
    constructionScheme: scheme,
    schema: layoutDocSchema,
    units: LENGTH_UNITS,
    id: typeof raw.id === "string" && raw.id ? raw.id : "户型",
    title: typeof raw.title === "string" && raw.title ? raw.title : "户型",
    savedAt: typeof raw.savedAt === "string" ? raw.savedAt : formatSavedAt(),
    layoutDraft,
  };
}

export function sizeDocToJson(doc: SizeVersionDocument) {
  return `${JSON.stringify(doc, null, 2)}\n`;
}

export function layoutDocToJson(doc: LayoutVersionDocument) {
  return `${JSON.stringify(doc, null, 2)}\n`;
}

export function emptyDataIndex(kind: DataKind): DataVersionsIndex {
  return { schema: dataVersionsSchema, kind, versions: [] };
}

export function parseDataVersionsIndex(raw: unknown, kind: DataKind): DataVersionsIndex {
  if (!isRecord(raw) || !Array.isArray(raw.versions)) return emptyDataIndex(kind);
  const versions: DataVersionMeta[] = [];
  for (const item of raw.versions) {
    if (!isRecord(item)) continue;
    if (typeof item.id !== "string" || typeof item.file !== "string") continue;
    versions.push({
      id: item.id,
      title: typeof item.title === "string" ? item.title : item.id,
      savedAt: typeof item.savedAt === "string" ? item.savedAt : "",
      file: item.file,
    });
  }
  return { schema: dataVersionsSchema, kind, versions };
}

async function fetchJson(url: string): Promise<unknown | null> {
  try {
    const res = await fetch(url, { cache: "no-store" });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

// 静态服务器没有写接口，下载后的版本仍可在本次页面会话内继续编辑与切换。
const sessionIndexes = new Map<DataKind, DataVersionsIndex>();
const sessionDocuments = new Map<string, unknown>();

/** 静态服务下载的新版本尚未落到资料目录，刷新后不可读取。 */
export function isSessionDataVersion(kind: DataKind, file: string): boolean {
  return sessionDocuments.has(`${kind}/${file}`);
}

export async function loadDataVersionsIndex(kind: DataKind): Promise<DataVersionsIndex> {
  const cached = sessionIndexes.get(kind);
  if (cached) return structuredClone(cached);
  const raw = await fetchJson(dataIndexUrl(kind));
  return parseDataVersionsIndex(raw, kind);
}

export async function loadSizeVersion(file: string): Promise<SizeVersionDocument | null> {
  const raw = sessionDocuments.get(`尺寸/${file}`) ?? await fetchJson(dataVersionUrl("尺寸", file));
  if (raw == null) return null;
  try {
    return parseSizeVersionDocument(raw);
  } catch {
    return null;
  }
}

export async function loadLayoutVersion(file: string): Promise<LayoutVersionDocument | null> {
  const raw = sessionDocuments.get(`户型/${file}`) ?? await fetchJson(dataVersionUrl("户型", file));
  if (raw == null) return null;
  try {
    return parseLayoutVersionDocument(raw);
  } catch {
    return null;
  }
}

function downloadText(filename: string, text: string) {
  const blob = new Blob([text], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

type PersistBody = {
  kind: DataKind;
  document: SizeVersionDocument | LayoutVersionDocument;
  index: DataVersionsIndex;
};

/** 优先 POST 写入 data/；静态服务则下载单个 JSON。 */
export async function persistDataVersion(body: PersistBody): Promise<DataPersistResult> {
  const document = body.kind === "尺寸"
    ? parseSizeVersionDocument(body.document)
    : parseLayoutVersionDocument(body.document);
  body = { ...body, document };
  let res: Response | undefined;
  try {
    res = await fetch("/__data_save", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ ...body, constructionScheme: activeConstructionScheme }),
    });
  } catch {
    /* 静态服务无写入接口时走下载 */
  }
  if (res?.ok) {
    const data = (await res.json()) as { path?: string };
    sessionIndexes.delete(body.kind);
    sessionDocuments.delete(`${body.kind}/${body.document.id}.json`);
    return { ok: true, via: "api", path: data.path, message: `已保存${body.kind}版本 → ${data.path ?? `data/${body.kind}/`}` };
  }
  if (res && ![404, 405, 501].includes(res.status)) {
    const error = await res.json().catch(() => null) as { error?: string } | null;
    throw new Error(error?.error ?? `保存${body.kind}版本失败（${res.status}），请重试`);
  }

  const file = `${body.document.id}.json`;
  const text =
    body.kind === "尺寸"
      ? sizeDocToJson(body.document as SizeVersionDocument)
      : layoutDocToJson(body.document as LayoutVersionDocument);
  downloadText(file, text);
  sessionIndexes.set(body.kind, structuredClone(body.index));
  sessionDocuments.set(`${body.kind}/${file}`, structuredClone(body.document));
  return {
    ok: true,
    via: "download",
    message: `已下载 ${file}；请放到 apps/villa-3bay/3bay-villa/${dataDirectory()}/${body.kind}/ 并更新 index.json。本次页面内可继续使用，刷新前请完成文件保存（npm run dev 可自动写入）`,
  };
}

export function prependVersionMeta(
  index: DataVersionsIndex,
  meta: DataVersionMeta,
): DataVersionsIndex {
  return {
    schema: dataVersionsSchema,
    kind: index.kind,
    versions: [meta, ...index.versions.filter((v) => v.id !== meta.id)],
  };
}

export function removeVersionMeta(index: DataVersionsIndex, file: string): DataVersionsIndex {
  return {
    schema: dataVersionsSchema,
    kind: index.kind,
    versions: index.versions.filter((v) => v.file !== file && v.id !== file.replace(/\.json$/i, "")),
  };
}

/** 只允许目录内的单个 JSON 文件名，防止路径穿越。 */
export function safeDataVersionFileName(file: string): string | null {
  const name = file.trim().replace(/^.*[/\\]/, "");
  if (!name || name !== file.trim() || name.includes("..") || !/\.json$/i.test(name)) return null;
  if (name === "index.json") return null;
  return name;
}

type DeleteBody = {
  kind: DataKind;
  file: string;
  index: DataVersionsIndex;
};

/** 优先 POST 删除 data/ 下版本文件并更新 index；静态服务则下载新 index 并提示手删文件。 */
export async function deleteDataVersion(body: DeleteBody): Promise<DataPersistResult> {
  const file = safeDataVersionFileName(body.file);
  if (!file) {
    return { ok: false, via: "download", message: "无效的版本文件名" };
  }
  const index = removeVersionMeta(body.index, file);
  let res: Response | undefined;
  try {
    res = await fetch("/__data_delete", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ kind: body.kind, file, index, constructionScheme: activeConstructionScheme }),
    });
  } catch {
    /* 静态服务无删除接口 */
  }
  if (res?.ok) {
    const data = (await res.json()) as { path?: string };
    sessionIndexes.delete(body.kind);
    sessionDocuments.delete(`${body.kind}/${file}`);
    return { ok: true, via: "api", path: data.path, message: `已删除${body.kind}版本 → ${data.path ?? `data/${body.kind}/${file}`}` };
  }
  if (res && ![404, 405, 501].includes(res.status)) throw new Error(`删除${body.kind}版本失败（${res.status}），请重试`);
  sessionIndexes.set(body.kind, structuredClone(index));
  sessionDocuments.delete(`${body.kind}/${file}`);

  downloadText("index.json", `${JSON.stringify(index, null, 2)}\n`);
  return {
    ok: true,
    via: "download",
    message: `已下载更新后的 index.json；请删掉 apps/villa-3bay/3bay-villa/${dataDirectory()}/${body.kind}/${file} 并替换同目录 index（npm run dev 可自动删除）`,
  };
}
