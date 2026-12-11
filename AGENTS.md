# 仓库协作指南

湖南安化农村自建房资料仓：建房文档 + 三／五开间别墅方案观察与现场核对。品牌「别墅设计」。默认简体中文；**用户最新明确要求优先于旧方案与本文**。尺寸须区分用户提供／照片估算／设计建议／待测；概念模型≠施工图或界址依据。

## 接手地图

| 要做什么 | 先读 |
|----------|------|
| 改产品壳／页签／插件契约 | [`packages/villa-shell/AGENTS.md`](packages/villa-shell/AGENTS.md)、[`apps/villa-app/AGENTS.md`](apps/villa-app/AGENTS.md) |
| 改共用户型 2D | [`packages/plan-editor/AGENTS.md`](packages/plan-editor/AGENTS.md) |
| 改**三开间** | [`3bay-villa/HANDOFF.md`](apps/villa-3bay/3bay-villa/HANDOFF.md) 文首「当前真相」→ [`README`](apps/villa-3bay/3bay-villa/README.md)／[`AGENTS`](apps/villa-3bay/3bay-villa/AGENTS.md)；容器 [`apps/villa-3bay/AGENTS.md`](apps/villa-3bay/AGENTS.md) |
| 改**五开间** | [`villa-5bay/AGENTS.md`](apps/villa-5bay/AGENTS.md) → [`HANDOFF`](apps/villa-5bay/HANDOFF.md) |
| 改实景合成 | [`3bay-real-scene/README.md`](apps/villa-3bay/3bay-real-scene/README.md) |
| 建房静态文档 | `docs/` |

交接里「前轮」是变更史；与「当前真相」或默认参数冲突时，以后者为准。

## 产品架构

日常入口是**统一产品壳**（5190），不是多套独立整站：

| 层 | 路径 | 职责 |
|----|------|------|
| 宿主 | `apps/villa-app/` → `dist/villa-app/` | 顶栏、方案／页签、`?scheme=`／`?tab=`、尺寸抽屉外壳 |
| 契约 | `packages/villa-shell/` | 插件接口、capabilities、资源前缀 |
| 户型 | `packages/plan-editor/` | 共用户型 2D |
| 三开间 | `apps/villa-3bay/{3bay-villa,3bay-real-scene}/` | 主体默认**整包 mount**；实景 iframe；旧日照只读 `dist/.../3bay-sunlight/` |
| 五开间 | `apps/villa-5bay/` | 默认**整包 mount**；`?hostPages=1` 精简宿主页（日常勿用） |

要点（细则在壳 AGENTS）：

- 宿主直接 `mount` 插件（不 iframe 整站）；`body.shell-embed` 隐藏插件自带顶栏。
- 页签：`model`／`floor`／`sun`／`real`／`review`／`sources`／`originals`（三开间包内沟通页仍为 `design`，已映射）。
- 三／五开间日常勿用 `?hostPages=1`（宿主页相机／户型未迁完）。旧 scheme／URL 别名仍有效（`anhua-main`→`villa-3bay`，`duplex`→`villa-5bay`，`/villa-3d/` 等）。
- 插件 CSS 勿污染宿主：禁止改 `body`／裸 `select`／`button svg`；户型样式限 `.workspace`／`.plan-panel`／`#villa-mount`。

## 目录

```
apps/villa-app|villa-3bay/{3bay-villa,3bay-real-scene}|villa-5bay|stub-demo
packages/villa-shell|plan-editor
dist/          # 构建产物，gitignore，勿提交
docs/ scripts/ index.html
```

原始资料：各实现包 `public/original-materials/`（索引 `node scripts/index-villa-materials.mjs`）。`output/`／`tmp/`／`.playwright-cli/` 已 ignore。

## 构建与运行

```sh
npm run dev      # 5190 统一壳（推荐）
npm run check    # 三开间 check + 壳层单测
npm run build    # 三开间＋实景＋五开间＋villa-app
npm run dev:3bay # 5173 仅调试
npm run dev:5bay # 5183 仅调试
```

示例：`http://127.0.0.1:5190/?scheme=villa-3bay&tab=model`。静态 **18888**（`启动服务.command`／`.bat` 或 `python3 -m http.server`）须先 `build`，入口 `dist/villa-app/`。

被 `vite.config.ts`／`vite-plugin-*.ts` 间接导入的模块，相对 `import` 须带扩展名（勿用环境变量压制警告）；见 `vite-config-imports` 测试。各包分别 `npm ci`；根 `package.json` 无 lockfile。

## 全局硬约束

跨方案一律遵守；**三／五开间专属尺寸、户型、场地口径只写在各包 HANDOFF**，不要回填本文件。

- **单位**：长度 mm（整数）；面积 ㎡；Three.js 用米（`mmRoot` scale 0.001）。
- **坐标（三开间惯用）**：X 东、Y 上、Z 南。用户「左／右」＝站在北侧面对房子（画面左＝东）。门扇「往左／往右」＝站在门外看叠靠侧。
- **闪动**：相邻可见面不得共面。优先几何错开／合并；再用 `finishLayer`。禁止用墙厚级端头内收躲闪（会露基层色）。
- **范围**：仅 PC 桌面；默认不做移动端适配与验收。
- **验证**：优先内置浏览器，不干扰用户 Chrome。按变更跑 `check`／构建；用户要求跳过则交付写明未验证。检查通过≠结构／审批／法定日照通过。
- **协作**：UTF-8、两空格、页面中文；提交 `feat:`／`fix:`／`docs:`＋中文摘要。保留用户已有改动；未要求则不提交／推送／清 `.DS_Store`。
