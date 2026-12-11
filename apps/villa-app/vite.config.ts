import path from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";
import { unifiedVillaAppPlugins } from "./vite-plugin-unified.ts";

const root = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(root, "../..");
const villaShell = path.resolve(repo, "packages/villa-shell/src");
const planEditor = path.resolve(repo, "packages/plan-editor/src");

export default defineConfig({
  base: "./",
  plugins: unifiedVillaAppPlugins(),
  resolve: {
    alias: {
      "@villa-shell": villaShell,
      "@plan-editor": planEditor,
    },
    dedupe: ["three"],
  },
  server: {
    host: "127.0.0.1",
    port: 5190,
    strictPort: true,
    fs: { allow: [repo] },
  },
  optimizeDeps: {
    include: ["three"],
  },
  build: {
    outDir: path.resolve(repo, "dist/villa-app"),
    emptyOutDir: true,
    rollupOptions: {
      output: {
        manualChunks: (id: string) =>
          id.includes("/node_modules/three/") ? "three" : undefined,
      },
    },
  },
});
