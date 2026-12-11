/**
 * 为各别墅 public/original-materials/files 生成 manifest.js。
 * 约定：每个别墅实现包内
 *   public/original-materials/
 *     index.html / gallery.css / gallery.js
 *     files/…（用户原片）
 *     manifest.js（本脚本生成）
 */
import { readdir, stat, writeFile, mkdir } from "node:fs/promises";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = fileURLToPath(new URL("../", import.meta.url));

const villas = [
  {
    id: "villa-3bay",
    dir: path.join(root, "apps/villa-3bay/3bay-villa/public/original-materials"),
  },
  {
    id: "villa-5bay",
    dir: path.join(root, "apps/villa-5bay/public/original-materials"),
  },
];

async function walk(dir, prefix = "") {
  const files = [];
  if (!existsSync(dir)) return files;
  for (const entry of (await readdir(dir, { withFileTypes: true })).sort((a, b) =>
    a.name.localeCompare(b.name, "zh-CN", { numeric: true }),
  )) {
    if (entry.name.startsWith(".")) continue;
    const relative = prefix + entry.name;
    if (entry.isDirectory()) files.push(...(await walk(path.join(dir, entry.name), relative + "/")));
    else if (entry.isFile()) {
      files.push({ path: relative, bytes: (await stat(path.join(dir, entry.name))).size });
    }
  }
  return files;
}

for (const villa of villas) {
  const filesDir = path.join(villa.dir, "files");
  await mkdir(villa.dir, { recursive: true });
  const files = await walk(filesDir);
  const out = path.join(villa.dir, "manifest.js");
  await writeFile(
    out,
    `// 自动生成：node scripts/index-villa-materials.mjs（${villa.id}）\nwindow.originalMaterials = ${JSON.stringify(files, null, 2)};\n`,
  );
  console.log(`${villa.id} 原始资料清单：${files.length} 个文件 → ${path.relative(root, out)}`);
}
