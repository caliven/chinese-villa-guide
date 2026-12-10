import { fileURLToPath } from "node:url";
import { defineConfig, type Plugin } from "vite";
import { buildDuplexMaterialsManifest } from "./materials-manifest.ts";

import { duplexVersionsPlugin } from "./versions-plugin.ts";

const publicDir = fileURLToPath(new URL("./public", import.meta.url));
const manifest = "duplex-materials/manifest.js";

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
  root: command === "serve" ? ".." : undefined,
  base: "./",
  publicDir,
  plugins: [originalMaterialsPlugin(), duplexVersionsPlugin()],
  server: {
    open: "/duplex-villa-3d-src/",
  },
  build: {
    outDir: "../duplex-villa-3d",
    emptyOutDir: true,
  },
}));
