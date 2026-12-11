# 三开间别墅协作指南（主体）

1. 先读 [`HANDOFF.md`](HANDOFF.md) 文首「当前真相」，再读 [`README.md`](README.md)。
2. **日常预览**：仓库根 `npm run dev` → `http://127.0.0.1:5190/?scheme=villa-3bay`（默认整包 mount，含完整场地开关／拆分／尺寸／户型编辑）。精简宿主页用 `?hostPages=1`。旧 scheme `anhua-main` 仍映射。
3. 同级附属：[`../3bay-real-scene/`](../3bay-real-scene/)；旧日照归档 `dist/villa-3bay/3bay-sunlight/`。
4. 资源前缀 `/villa-3bay/`（亦挂 `/villa-3bay/3bay-villa/`；旧 `/villa-3d/`）。户型壳 `packages/plan-editor/`；产品壳 `packages/villa-shell/`。
5. 改 CSS 勿污染宿主顶栏；尺寸／户型版本在 `data/`，当前稿可写 `public/scheme/current.json`。
