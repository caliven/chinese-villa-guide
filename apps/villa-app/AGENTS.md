# 统一产品壳宿主（apps/villa-app）

品牌顶栏：**别墅设计**。开发端口 **5190**，产物 `dist/villa-app/`。

| 项 | 说明 |
|----|------|
| 深链 | `?scheme=villa-3bay\|villa-5bay\|stub-demo`（旧 `anhua-main`／`duplex` 自动映射）+ `?tab=<ProductTabId>` |
| 方案表 | `src/schemes.ts`（与各包 `entry.ts` meta 同步） |
| 中间件 | `vite-plugin-unified.ts`：`/villa-3bay/`、`/villa-5bay/`、实景／旧日照及旧 URL 别名、存盘 |
| 默认渲染 | 三开间整包 mount；五开间精简宿主页；`?mount=1` 强制整包，`?hostPages=1` 强制宿主页 |

页签显隐由 `packages/villa-shell` capabilities 决定。三开间包内部「设计沟通」仍用 `design`；入口已做 `review`↔`design` 映射。

资源前缀：三开间 `/villa-3bay/`，五开间 `/villa-5bay/`（`installVillaAssetBase`）。实景 iframe：`/villa-3bay/3bay-real-scene/`（旧 `/villa-real-scene/`）。

宿主页实现：`src/host-pages.ts`（`ThreeViewerShellHost` + 插件 `buildSite`／`PlanSession`）。整包则调用插件 `mount()`。

接入新方案：实现插件 → `schemes.ts` 注册 → capabilities 声明。见 [`../../packages/villa-shell/AGENTS.md`](../../packages/villa-shell/AGENTS.md)。
