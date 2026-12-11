# 多别墅产品壳（villa-shell）

一个宿主应用 + N 个别墅插件。页面样式／布局／操作共用；房屋与场地几何由插件提供。

## 目录角色

| 路径 | 职责 |
|---|---|
| 宿主 `apps/villa-app/` | 顶栏、方案切换、按 capabilities 显隐标签、挂载当前插件；开发 **仅 5190** |
| `packages/villa-shell/` | `VillaPlugin` 契约、标签表、脏事件、资源前缀、尺寸抽屉停靠 |
| `packages/plan-editor/` | 户型 2D 交互（PlanSession）与户型壳 CSS（勿污染宿主 `body`） |
| `apps/villa-3bay/3bay-villa/` | 三开间插件（默认整包 mount） |
| `apps/villa-5bay/` | 五开间插件（默认精简宿主页） |
| `apps/stub-demo/` | 样例占位插件（始终宿主页） |
| `apps/villa-3bay/3bay-real-scene/` | 实景合成查看器（壳内 iframe，非独立产品方案） |

## 运行时形态

```
villa-app (#app)
├── .villa-product-chrome     ← 唯一产品顶栏（品牌／方案／页签／尺寸设置）
├── #villa-mount              ← 插件 mount 根；body.shell-embed 下隐藏插件 .app-header
└── #villa-dimensions-drawer  ← 尺寸抽屉；字段 HTML 由 plugin.dimensionsPanelHtml() 写入
```

- **不是** iframe 嵌整站。插件与宿主同文档，靠 `shell-embed` CSS 抽掉插件顶栏／底栏。
- 子功能 iframe 仅用于「原始资料」图库与「实景」合成查看器；URL 必须是真实静态资源。
- 场地页壳：`site-shell.ts`（视角条／场景工具／工作区骨架）；户型检查器壳：`floor-shell.ts`。
- 尺寸：宿主 `installDimensionsPanelHtml` 在 mount 前写入抽屉；不再依赖整块 `#params-float` 事后停靠。
- 户型：`VillaMountHandle.getDocumentPort()` 可供壳自绑 PlanSession；画布仍可由插件自管。
- **整包 mount vs 精简宿主页**（`preferHostPages`）：
  - 三开间默认 `preferHostPages=false`（整包 `mountAnhuaMain`）；`?hostPages=1` 强制宿主页。
  - 五开间默认 `preferHostPages=true`；`?mount=1`／`hostPages=0` 全程整包。
  - 宿主页由 `apps/villa-app/src/host-pages.ts` + `ThreeViewerShellHost` 渲染场地／户型；插件只供 `buildSite`／平面／尺寸 HTML。能力未迁完的检查器仍在整包内。

## 页签与 capabilities

| ProductTabId | 文案 | 典型能力开关 |
|---|---|---|
| `model` | 场地模型 | 常显 |
| `floor` | 分层户型 | 常显 |
| `sun` | 日照分析 | `sun` |
| `real` | 实景 | `realScene` |
| `review` | 设计沟通 | `review`（三开间包内部 id 仍为 `design`，入口负责映射） |
| `sources` | 资料与校核 | `sources` |
| `originals` | 原始资料 | `originals` |

注册表：`apps/villa-app/src/schemes.ts`（与各包 `entry.ts`／meta 同步）。

## 接入第 N 套

1. 新建 `apps/<id>/`（或容器下子目录），实现 `VillaPlugin`（至少 `mount` 或 `buildSite`＋`renderFloorPlan`）
2. 在宿主 `schemes.ts` 注册 meta + capabilities
3. 用 capabilities 声明有无日照／地库／左右户等
4. 勿再复制整站页面壳；勿再建根级 `xxx-src/` 镜像目录
5. 若有原始资料，按统一目录放到实现包 `public/original-materials/`

## 硬约束

- 每插件一份当前尺寸+户型稿；页壳只读这份稿重建
- 不合并各别墅参数 schema
- 三开间已有能力不得因精简宿主页而丢失；用显隐／回退 mount，不要删功能
- 插件全局 CSS 不得改宿主顶栏观感（字体、裸 `select`/`button svg`、往 `body` 写 `font`／底色）

## 宿主要点

- 开发：`npm run dev`／`dev:app`（**5190**）；资源前缀 `/villa-3bay/`、`/villa-5bay/`、`/villa-3bay/3bay-real-scene/`（及旧别名）
- 顶栏「尺寸设置」→ `VillaMountHandle.openDimensions()`
- 同方案切页优先 `handle.setTab`，避免整页重载
