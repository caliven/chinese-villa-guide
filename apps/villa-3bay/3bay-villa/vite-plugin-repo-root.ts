import { createReadStream, existsSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";
import type { Plugin } from "vite";
import { buildDuplexMaterialsManifest, duplexMaterialsDir } from "../../villa-5bay/materials-manifest.ts";
import { duplexVersionsMiddleware } from "../../villa-5bay/versions-plugin.ts";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");

const MIME: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json",
  ".map": "application/json",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".avif": "image/avif",
  ".bmp": "image/bmp",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".ttf": "font/ttf",
  ".txt": "text/plain; charset=utf-8",
  ".md": "text/markdown; charset=utf-8",
  ".xlsx": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  ".xls": "application/vnd.ms-excel",
  ".pdf": "application/pdf",
};

/**
 * 独立 5173 调试：对外 URL 对齐仓库根静态布局。
 * `/docs/`、`/villa-3bay/`（旧 `/villa-3d/`）、实景／旧日照别名等。
 */
export function repoRootDevPlugin(): Plugin {
  const bay5MaterialsUrl = "/villa-5bay/original-materials";
  const anhuaMaterialsDir = path.join(repoRoot, "apps/villa-3bay/3bay-villa/public/original-materials");
  const mounts: { url: string; dir: string }[] = [
    { url: "/docs", dir: path.join(repoRoot, "docs") },
    { url: "/villa-3bay/3bay-sunlight", dir: path.join(repoRoot, "dist/villa-3bay/3bay-sunlight") },
    { url: "/sunlight-3d", dir: path.join(repoRoot, "dist/villa-3bay/3bay-sunlight") },
    { url: "/original-materials", dir: anhuaMaterialsDir },
    { url: "/villa-3bay/3bay-real-scene", dir: path.join(repoRoot, "dist/villa-3bay/3bay-real-scene") },
    { url: "/villa-real-scene", dir: path.join(repoRoot, "dist/villa-3bay/3bay-real-scene") },
    { url: bay5MaterialsUrl, dir: path.resolve(duplexMaterialsDir) },
    { url: "/duplex-villa-3d/original-materials", dir: path.resolve(duplexMaterialsDir) },
    { url: "/duplex-materials", dir: path.resolve(duplexMaterialsDir) },
    { url: "/villa-5bay", dir: path.join(repoRoot, "dist/villa-5bay") },
    { url: "/duplex-villa-3d", dir: path.join(repoRoot, "dist/villa-5bay") },
    { url: "/scripts", dir: path.join(repoRoot, "scripts") },
  ];

  return {
    name: "repo-root-dev",
    buildStart() {
      execFileSync(process.execPath, [path.join(repoRoot, "scripts/index-villa-materials.mjs")], {
        stdio: "inherit",
      });
    },
    configureServer(server) {
      server.middlewares.use(duplexVersionsMiddleware("/villa-5bay"));
      server.middlewares.use(duplexVersionsMiddleware("/duplex-villa-3d-src"));
      server.middlewares.use((req, res, next) => {
        const [pathPart, query = ""] = (req.url ?? "").split("?");
        let pathname: string;
        try {
          pathname = decodeURIComponent(pathPart);
        } catch {
          return next();
        }

        if (pathname === "/" || pathname === "/index.html") {
          res.statusCode = 302;
          res.setHeader("Location", "/docs/");
          res.end();
          return;
        }

        for (const prefix of ["/villa-3bay", "/villa-3d"]) {
          if (pathname === prefix || pathname.startsWith(`${prefix}/`)) {
            const rest = pathname.slice(prefix.length) || "/";
            req.url = query ? `${rest}?${query}` : rest;
            return next();
          }
        }

        if (pathname === "/duplex-villa-3d") {
          res.statusCode = 302;
          res.setHeader("Location", query ? `/villa-5bay/?${query}` : "/villa-5bay/");
          res.end();
          return;
        }

        if (pathname === `${bay5MaterialsUrl}/manifest.js` || pathname === "/duplex-villa-3d/original-materials/manifest.js") {
          res.setHeader("Content-Type", MIME[".js"]);
          res.setHeader("Cache-Control", "no-store");
          res.end(buildDuplexMaterialsManifest());
          return;
        }

        for (const { url, dir } of mounts) {
          if (pathname !== url && !pathname.startsWith(`${url}/`)) continue;
          let rel = pathname.slice(url.length);
          if (rel.startsWith("/")) rel = rel.slice(1);
          if (!rel || rel.endsWith("/")) rel = path.join(rel, "index.html");
          const file = path.resolve(dir, rel);
          if (!file.startsWith(dir + path.sep) && file !== dir) return next();
          if (!existsSync(file) || !statSync(file).isFile()) return next();
          const ext = path.extname(file).toLowerCase();
          res.setHeader("Content-Type", MIME[ext] ?? "application/octet-stream");
          createReadStream(file).pipe(res);
          return;
        }
        next();
      });
    },
  };
}

export function repoRootFsAllow() {
  return [repoRoot];
}
