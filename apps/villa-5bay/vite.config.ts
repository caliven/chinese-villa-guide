import path from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig, type Plugin } from "vite";
import { buildDuplexMaterialsManifest } from "./materials-manifest.ts";

import { duplexVersionsPlugin } from "./versions-plugin.ts";

const root = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(root, "../..");
const publicDir = fileURLToPath(new URL("./public", import.meta.url));
const planEditor = path.resolve(repo, "packages/plan-editor/src");
const manifest = "original-materials/manifest.js";

function originalMaterialsPlugin(): Plugin {
  return {
    name: "duplex-original-materials",
    configureServer(server) {
      server.middlewares.use(`/${manifest}`, (_req, res) => {
        res.setHeader("Content-Type", "text/javascript; charset=utf-8");
        res.setHeader("Cache-Control", "no-store");
        res.end(buildDuplexMaterialsManifest());
      });
    },
    generateBundle() {
      this.emitFile({ type: "asset", fileName: manifest, source: buildDuplexMaterialsManifest() });
    },
  };
}

export default defineConfig(({ command }) => ({
  // 独立 5183：以仓库根为 serve root，页面在 /apps/villa-5bay/
  root: command === "serve" ? repo : undefined,
  base: "./",
  publicDir,
  plugins: [originalMaterialsPlugin(), duplexVersionsPlugin()],
  resolve: {
    alias: {
      "@plan-editor": planEditor,
    },
  },
  server: {
    open: "/apps/villa-5bay/",
    fs: {
      allow: [repo, planEditor],
    },
  },
  build: {
    outDir: path.resolve(repo, "dist/villa-5bay"),
    emptyOutDir: true,
  },
}));
