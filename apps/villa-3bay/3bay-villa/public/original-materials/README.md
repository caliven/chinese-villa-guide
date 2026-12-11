# 三开间别墅 · 原始资料

存放约定（与五开间一致）：

| 路径 | 内容 |
|---|---|
| `files/` | 用户原片与表格（按分类子目录） |
| `index.html` + `gallery.*` | 浏览入口 |
| `manifest.js` | `node scripts/index-villa-materials.mjs` 自动生成 |

## 打开方式

- **统一壳**：`/?scheme=villa-3bay&tab=originals`（旧 `anhua-main` 仍映射）→ 插件 iframe 本目录；`?shell-embed=1` 隐藏页内顶栏，只留壳层顶栏。
- **独立包**：`/original-materials/`（5173）或构建后 `/villa-3bay/original-materials/`（产物在 `dist/villa-3bay/3bay-villa/original-materials/`）。

新增文件后跑一次索引脚本，或依赖 Vite 启动时的自动索引。
