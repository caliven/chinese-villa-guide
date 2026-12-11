import { readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

/** 与实景统一：public/original-materials/ */
export const duplexMaterialsDir = fileURLToPath(new URL("./public/original-materials/", import.meta.url));

function listMaterials(dir: string, prefix = ""): { path: string; bytes: number }[] {
  return readdirSync(dir, { withFileTypes: true })
    .filter(entry => !entry.name.startsWith("."))
    .sort((a, b) => a.name.localeCompare(b.name, "zh-CN", { numeric: true }))
    .flatMap(entry => {
      const path = join(dir, entry.name);
      const relative = prefix + entry.name;
      if (entry.isDirectory()) return listMaterials(path, relative + "/");
      return entry.isFile() ? [{ path: relative, bytes: statSync(path).size }] : [];
    });
}

export function buildDuplexMaterialsManifest() {
  const files = listMaterials(join(duplexMaterialsDir, "files"));
  return `window.originalMaterials = ${JSON.stringify(files)};\n`;
}
