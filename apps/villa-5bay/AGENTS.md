# 五开间别墅协作指南

1. 先读本文与 [`HANDOFF.md`](HANDOFF.md) 文首。
2. **日常预览用统一产品壳**：仓库根 `npm run dev` → `http://127.0.0.1:5190/?scheme=villa-5bay`（默认整包 mount，含正确视角／户型编辑）。精简宿主页 `?hostPages=1`。入口 [`entry.ts`](entry.ts)。独立 5183：`npm run dev:5bay`。
3. 在仓库根执行 `git status --short`，保留用户已有修改和暂存内容。常规模型工作在本目录完成，发布产物由 `npm run build:5bay` → `dist/villa-5bay/`。户型壳在 `packages/plan-editor/`；产品壳见 [`../../packages/villa-shell/AGENTS.md`](../../packages/villa-shell/AGENTS.md)。三开间归属 `apps/villa-3bay/3bay-villa/`。
4. 原始资料在 `public/original-materials/`；壳内 iframe 为 `/villa-5bay/original-materials/index.html`。改 CSS 时勿用会污染宿主顶栏的全局 `body`／裸 `select` 规则（`villa-base.css` 已按工作区收口）。
