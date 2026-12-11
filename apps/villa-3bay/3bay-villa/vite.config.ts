import path from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";
import { dataSavePlugin } from "./vite-plugin-data-save.ts";
import { schemeSavePlugin } from "./vite-plugin-scheme-save.ts";
import { repoRootDevPlugin, repoRootFsAllow } from "./vite-plugin-repo-root.ts";

const root = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(root, "../../..");
const planEditor = path.resolve(repo, "packages/plan-editor/src");

export default defineConfig({
  base: "./",
  plugins: [dataSavePlugin(), schemeSavePlugin(), repoRootDevPlugin()],
  resolve: {
    alias: {
      "@plan-editor": planEditor,
    },
  },
  server: {
    host: "127.0.0.1",
    open: "/docs/",
    fs: {
      allow: [...repoRootFsAllow(), planEditor],
    },
  },
  build: {
    outDir: path.resolve(repo, "dist/villa-3bay/3bay-villa"),
    emptyOutDir: true,
    rollupOptions: {
      output: {
        manualChunks: (id: string) =>
          id.includes("/node_modules/three/") ? "three" : undefined,
      },
    },
  },
});
