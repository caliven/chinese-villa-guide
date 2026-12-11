/**
 * 统一宿主开发服务：在 5190 上同时提供
 * - 三开间静态资源／存盘（/villa-3bay/，旧别名 /villa-3d/）
 * - 五开间版本与资料（/villa-5bay/，旧别名 /duplex-villa-3d-src/）
 * - 三开间实景合成产物（/villa-3bay/3bay-real-scene/，旧别名 /villa-real-scene/）
 * - 旧日照归档（/villa-3bay/3bay-sunlight/，旧别名 /sunlight-3d/）
 */
import { createReadStream, existsSync, statSync } from "node:fs";
import { execFileSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";
import type { Plugin } from "vite";
import { dataSavePlugin } from "../villa-3bay/3bay-villa/vite-plugin-data-save.ts";
import { schemeSavePlugin } from "../villa-3bay/3bay-villa/vite-plugin-scheme-save.ts";
import { duplexVersionsMiddleware } from "../villa-5bay/versions-plugin.ts";
import { buildDuplexMaterialsManifest, duplexMaterialsDir } from "../villa-5bay/materials-manifest.ts";

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const villaSrc = path.join(repo, "apps/villa-3bay/3bay-villa");
const villaPublic = path.join(villaSrc, "public");
const villaData = path.join(villaSrc, "data");
const duplexSrc = path.join(repo, "apps/villa-5bay");
const duplexPublic = path.join(duplexSrc, "public");
const duplexData = path.join(duplexSrc, "data");
const realSceneDist = path.join(repo, "dist/villa-3bay/3bay-real-scene");
const sunlightDist = path.join(repo, "dist/villa-3bay/3bay-sunlight");

const MIME: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json",
  ".svg": "image/svg+xml",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".woff2": "font/woff2",
  ".txt": "text/plain; charset=utf-8",
  ".md": "text/markdown; charset=utf-8",
};

function tryFile(filePath: string, res: import("node:http").ServerResponse) {
  if (!existsSync(filePath) || !statSync(filePath).isFile()) return false;
  const ext = path.extname(filePath).toLowerCase();
  res.statusCode = 200;
  res.setHeader("Content-Type", MIME[ext] ?? "application/octet-stream");
  res.setHeader("Cache-Control", "no-store");
  createReadStream(filePath).pipe(res);
  return true;
}

type StaticMountOptions = {
  /** 空路径是否解析为 index.html。宿主 SPA 前缀应 false；独立产物应 true。 */
  indexEmpty?: boolean;
};

function staticMount(urlPrefix: string, dirs: string[], options: StaticMountOptions = {}): Plugin["configureServer"] {
  const indexEmpty = options.indexEmpty === true;
  return server => {
    server.middlewares.use((req, res, next) => {
      const raw = (req.url ?? "").split("?")[0];
      let pathname: string;
      try {
        pathname = decodeURIComponent(raw);
      } catch {
        return next();
      }
      if (pathname + "/" === urlPrefix) {
        const query = (req.url ?? "").includes("?") ? "?" + (req.url ?? "").split("?")[1] : "";
        res.statusCode = 302;
        res.setHeader("Location", `${urlPrefix}${query}`);
        res.end();
        return;
      }
      if (!pathname.startsWith(urlPrefix)) return next();
      let rel = pathname.slice(urlPrefix.length);
      if (rel.startsWith("/")) rel = rel.slice(1);
      if (rel.endsWith("/")) rel = `${rel}index.html`;
      if (!rel) {
        if (!indexEmpty) return next();
        rel = "index.html";
      }
      for (const dir of dirs) {
        const root = path.resolve(dir);
        const candidate = path.resolve(dir, rel);
        if (!candidate.startsWith(root + path.sep) && candidate !== root) continue;
        if (tryFile(candidate, res)) return;
      }
      next();
    });
  };
}

function mountAssetPrefixes(server: import("vite").ViteDevServer, prefixes: string[], dirs: string[], indexEmpty = false) {
  for (const prefix of prefixes) {
    staticMount(prefix, dirs, { indexEmpty })?.(server);
  }
}

export function unifiedVillaAppPlugins(): Plugin[] {
  const bay5Prefixes = ["/villa-5bay", "/duplex-villa-3d-src"];
  const bay5ManifestUrls = bay5Prefixes.map(p => `${p}/original-materials/manifest.js`);

  const staticPlugin: Plugin = {
    name: "villa-app-unified-static",
    buildStart() {
      execFileSync(process.execPath, [path.join(repo, "scripts/index-villa-materials.mjs")], {
        stdio: "inherit",
      });
    },
    configureServer(server) {
      for (const prefix of bay5Prefixes) {
        server.middlewares.use(duplexVersionsMiddleware(prefix, duplexData));
      }

      server.middlewares.use((req, res, next) => {
        const raw = (req.url ?? "").split("?")[0];
        let pathname: string;
        try {
          pathname = decodeURIComponent(raw);
        } catch {
          return next();
        }
        if (bay5ManifestUrls.includes(pathname)) {
          res.setHeader("Content-Type", "text/javascript; charset=utf-8");
          res.setHeader("Cache-Control", "no-store");
          res.end(buildDuplexMaterialsManifest());
          return;
        }
        for (const prefix of ["/villa-3bay/data/", "/villa-3d/data/"]) {
          if (pathname.startsWith(prefix)) {
            const rel = pathname.slice(prefix.length);
            if (tryFile(path.join(villaData, rel), res)) return;
          }
        }
        for (const prefix of ["/villa-5bay/data/", "/duplex-villa-3d-src/data/"]) {
          if (pathname.startsWith(prefix)) {
            const rel = pathname.slice(prefix.length);
            if (tryFile(path.join(duplexData, rel), res)) return;
          }
        }
        if (pathname.startsWith("/duplex-materials/") || pathname === "/duplex-materials") {
          let rel = pathname === "/duplex-materials" ? "" : pathname.slice("/duplex-materials/".length);
          if (!rel || rel.endsWith("/")) rel = `${rel}index.html`;
          if (tryFile(path.join(duplexMaterialsDir, rel), res)) return;
        }
        if (pathname.startsWith("/original-materials/") || pathname === "/original-materials") {
          let rel = pathname === "/original-materials" ? "" : pathname.slice("/original-materials/".length);
          if (!rel || rel.endsWith("/")) rel = `${rel}index.html`;
          if (tryFile(path.join(villaPublic, "original-materials", rel), res)) return;
        }
        next();
      });

      mountAssetPrefixes(server, ["/villa-3bay/3bay-villa/", "/villa-3bay/", "/villa-3d/"], [villaPublic, villaData, villaSrc]);
      mountAssetPrefixes(server, ["/villa-5bay/", "/duplex-villa-3d-src/"], [duplexPublic, duplexSrc]);
      // 实景：新路径 + 旧别名
      mountAssetPrefixes(
        server,
        ["/villa-3bay/3bay-real-scene/", "/villa-real-scene/"],
        [realSceneDist],
        true,
      );
      // 旧日照归档
      mountAssetPrefixes(
        server,
        ["/villa-3bay/3bay-sunlight/", "/sunlight-3d/"],
        [sunlightDist],
        true,
      );
    },
  };

  return [staticPlugin, dataSavePlugin(), schemeSavePlugin()];
}
