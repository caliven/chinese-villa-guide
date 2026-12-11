# 三开间别墅（3bay-villa）

源码与插件入口均在本目录。容器见上一级 [`../AGENTS.md`](../AGENTS.md)。

- 日常：`http://127.0.0.1:5190/?scheme=villa-3bay`（旧 `anhua-main` 仍映射）
- **默认整包 mount**（完整场地开关／拆分／尺寸／户型编辑）；精简宿主页：`?hostPages=1`
- 资源前缀：`/villa-3bay/`（亦挂 `/villa-3bay/3bay-villa/`；旧 `/villa-3d/`）
- 同级实景：`../3bay-real-scene/` → 产物 `dist/villa-3bay/3bay-real-scene/`
- 旧日照归档：`dist/villa-3bay/3bay-sunlight/`（只读）

构建产物：`dist/villa-3bay/3bay-villa/`。协作见 [`HANDOFF.md`](HANDOFF.md) 文首「当前真相」。
