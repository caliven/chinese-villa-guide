import { randomUUID } from "node:crypto";
import { mkdirSync, readFileSync, readdirSync, renameSync, rmSync, rmdirSync, writeFileSync } from "node:fs";
import type { IncomingMessage, ServerResponse } from "node:http";
import { join } from "node:path";
import { setTimeout as delay } from "node:timers/promises";
import { fileURLToPath } from "node:url";
import type { Connect, Plugin } from "vite";
import { defaultDimensions, newDraft, parseDimensions, parseLayout, resolveVilla } from "./src/layout.ts";
import { compareVersions, formalVersionId, isVersionId, makeVersion, parseVersion, versionKinds, versionTitle, type Version, type VersionKind } from "./src/versions.ts";

const projectData = fileURLToPath(new URL("./data/", import.meta.url));
const repository = () => process.env.DUPLEX_VERSION_DATA_DIR || projectData;
const json = (value: unknown) => JSON.stringify(value, null, 2) + "\n";
const lookupKind = (value: unknown) => versionKinds.find(kind => kind === value);
const metadata = ({ id, title, savedAt }: Version) => ({ id, title, savedAt });
const isFileError = (error: unknown, code: string) => error instanceof Error && "code" in error && error.code === code;

class VersionError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

function parseFile(filename: string) {
  return JSON.parse(readFileSync(filename, "utf8")) as unknown;
}
function versionFiles(dir: string) {
  return readdirSync(dir).filter(file => file.endsWith(".json") && isVersionId(file.slice(0, -5)) && file !== "index.json").sort();
}
function versions(dir: string, kind: VersionKind) {
  return versionFiles(dir).flatMap(file => {
    try { return [parseVersion(parseFile(join(dir, file)), kind)]; }
    catch (error) {
      if (isFileError(error, "ENOENT")) return []; // 另一开发入口可能刚删除此版本。
      throw error;
    }
  }).sort(compareVersions);
}

function reply(res: ServerResponse, status: number, value: unknown) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Duplex-Version-Write", "1");
  res.end(json(value));
}

function atomicWrite(filename: string, content: string) {
  const temp = filename + "." + randomUUID() + ".tmp";
  try {
    writeFileSync(temp, content, { flag: "wx" });
    renameSync(temp, filename);
  } finally {
    rmSync(temp, { force: true });
  }
}

async function withWriteLock<T>(dir: string, edit: () => T): Promise<T> {
  // 两个 Vite 开发入口可能运行在不同进程，版本与索引须在同一把锁下更新。
  const lock = join(dir, ".versions-write.lock");
  const expires = Date.now() + 3000;
  for (;;) {
    try { mkdirSync(lock); break; }
    catch (error) {
      if (!isFileError(error, "EEXIST")) throw error;
      if (Date.now() >= expires) throw new VersionError(409, "版本目录暂不可写，请稍后重试。");
      await delay(25);
    }
  }
  try { return edit(); }
  finally { rmdirSync(lock); }
}

function writeVersion(dir: string, kind: VersionKind, filename: string, previous?: string, version?: Version) {
  if (version) atomicWrite(filename, json(version));
  else rmSync(filename);
  try {
    atomicWrite(join(dir, "index.json"), json(versions(dir, kind).map(metadata)));
  } catch (error) {
    if (previous === undefined) rmSync(filename, { force: true });
    else atomicWrite(filename, previous);
    throw error;
  }
}

function readExistingVersion(filename: string) {
  try { return readFileSync(filename, "utf8"); }
  catch (error) {
    if (isFileError(error, "ENOENT")) throw new VersionError(404, "版本已不存在，请刷新后重试。");
    throw error;
  }
}

function saveLayoutVersion(dir: string, id: string, method: string, input: Record<string, unknown>) {
  const filename = join(dir, id + ".json");
  const previous = readExistingVersion(filename);
  const raw = JSON.parse(previous) as Version<"户型">;
  const original = parseVersion(raw, "户型");
  if (original.id !== id) throw new Error("户型版本标识与文件名不一致。");
  if (method === "DELETE") {
    writeVersion(dir, "户型", filename, previous);
    return metadata(original);
  }
  const version = method === "PATCH"
    ? { ...raw, title: versionTitle(input.title) }
    : makeVersion("户型", input.value, id, original.title, new Date().toISOString());
  if (method === "PUT") resolveVilla(input.dimensions ? parseDimensions(input.dimensions) : defaultDimensions, version.value);
  writeVersion(dir, "户型", filename, previous, version);
  return version;
}

async function receive(req: IncomingMessage, res: ServerResponse, root: string) {
  try {
    const chunks: Buffer[] = [];
    let length = 0;
    for await (const chunk of req as AsyncIterable<Buffer>) {
      length += chunk.length;
      if (length > 1024 * 1024) {
        reply(res, 413, { error: "版本文件超过 1 MB。" });
        return;
      }
      chunks.push(chunk);
    }
    const input: Record<string, unknown> = JSON.parse(Buffer.concat(chunks).toString("utf8"));
    if (!input || typeof input !== "object" || Array.isArray(input)) throw new Error("版本数据无效。");
    const { kind: inputKind, title, value, dimensions, layout, id } = input;
    const kind = lookupKind(inputKind);
    if (!kind) throw new Error("版本类别无效。");
    const dir = join(root, kind);
    const method = req.method!;
    if (method !== "POST") {
      if (!isVersionId(id) || id === "index") throw new Error(`${kind}版本标识无效。`);
      if (id === formalVersionId) throw new VersionError(403, `正式${kind}不可删除，请另存版本。`);
      if (kind === "尺寸") {
        if (method !== "DELETE") throw new Error("尺寸版本仅支持删除已保存稿。");
        const result = await withWriteLock(dir, () => {
          const filename = join(dir, id + ".json");
          const previous = readExistingVersion(filename);
          const version = parseVersion(JSON.parse(previous) as unknown, "尺寸");
          if (version.id !== id) throw new Error("尺寸版本标识与文件名不一致。");
          writeVersion(dir, "尺寸", filename, previous);
          return metadata(version);
        });
        reply(res, 200, result);
        return;
      }
      const result = await withWriteLock(dir, () => saveLayoutVersion(dir, id, method, input));
      reply(res, 200, result);
      return;
    }
    const version = makeVersion(kind, value, randomUUID(), title, new Date().toISOString());
    if (version.kind === "尺寸") resolveVilla(version.value, layout ? parseLayout(layout) : newDraft());
    else resolveVilla(dimensions ? parseDimensions(dimensions) : defaultDimensions, version.value);
    await withWriteLock(dir, () => writeVersion(dir, kind, join(dir, version.id + ".json"), undefined, version));
    reply(res, 201, version);
  } catch (error) {
    reply(res, error instanceof VersionError ? error.status : 400, { error: error instanceof Error ? error.message : "版本操作失败。" });
  }
}

export function duplexVersionsMiddleware(base: string, root = repository()): Connect.NextHandleFunction {
  return (req, res, next) => {
    let url: string;
    try { url = decodeURIComponent((req.url ?? "").split("?")[0]); }
    catch { return next(); }
    if (url === base + "/api/versions" && ["POST", "PUT", "PATCH", "DELETE"].includes(req.method ?? "")) {
      void receive(req, res, root);
      return;
    }
    if (!url.startsWith(base + "/data/") || (req.method !== "GET" && req.method !== "HEAD")) return next();
    const [category, filename, extra] = url.slice((base + "/data/").length).split("/");
    const kind = lookupKind(category);
    if (!kind || extra !== undefined || !filename?.endsWith(".json") || !isVersionId(filename.slice(0, -5))) {
      return reply(res, 404, { error: "找不到五开间别墅版本。" });
    }
    try {
      const dir = join(root, kind);
      const value = filename === "index.json" ? versions(dir, kind).map(metadata) : parseFile(join(dir, filename));
      reply(res, 200, value);
    } catch {
      reply(res, 404, { error: "找不到五开间别墅版本。" });
    }
  };
}

export function duplexVersionsPlugin(): Plugin {
  return {
    name: "duplex-versions",
    configureServer(server) {
      server.middlewares.use(duplexVersionsMiddleware("/duplex-villa-3d-src"));
    },
    generateBundle() {
      for (const kind of versionKinds) {
        const items = versions(join(projectData, kind), kind);
        this.emitFile({ type: "asset", fileName: `data/${kind}/index.json`, source: json(items.map(metadata)) });
        for (const version of items) {
          this.emitFile({ type: "asset", fileName: `data/${kind}/${version.id}.json`, source: json(version) });
        }
      }
    },
  };
}
