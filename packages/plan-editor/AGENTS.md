# 共用户型编辑器

两端户型编辑只共用这一套交互与壳层；各自用自身模型数据渲染平面、经 Adapter 驱动草稿。

## 边界

| 层 | 归属 | 内容 |
|---|---|---|
| 壳层 UI／CSS | **shared** | `plan-designer.ts`／`plan-designer.css`、工具栏、选中框与手柄观感 |
| 画布 | **shared** | `PlanCanvas` 平移／缩放／测距、手柄屏幕恒尺 |
| 交互引擎 | **shared** | `PlanSession`：点选／多选／拖／磁吸／画墙橡皮筋／步进 |
| 中性几何 | **shared** | `DocumentPort`、`EditorFloorSnapshot`、选中装饰 SVG（`selection-chrome`） |
| 平面渲染 | **各项目** | 用本项目户型／尺寸数据画墙房间家具；输出统一 `data-edit`／`data-handle` |
| 草稿写回 | **各项目 Adapter** | `duplex-adapter`／`villa-adapter`：中性快照 ↔ 本地方案；领域约束留在写回 |

不共用：主辅楼／左右户 schema、场地与立面三维、存盘路径、报建口径。

## 统一约定

- 选中键：`wall:id`／`room:id`／`furniture:id`／`opening:wallId/openingId`
- 手柄：`data-handle="a|b|start|end|rotate|corner:nw|ne|sw|se|…"`（不要用 `data-edit="*-handle"`）
- 选中观感：虚线框 `#c4782a` + 四角白底橙边小方块（只走 `selection-chrome` + shared CSS）
- 方向键步进默认 **10 mm**，Shift **100 mm**（`PlanSession` 选项可覆盖）

## 接线状态

- 五开间（`apps/villa-5bay`）：`PlanSession` + `duplex-adapter`；平面自绘，草稿 `LayoutChange`
- 三开间（`apps/villa-3bay/3bay-villa`）：`PlanSession` + `villa-adapter`；挑空／楼梯／自动成房等仍走 `LayoutEditor`；3D 拾取仍绑 `LayoutEditor`
- 产品壳：`packages/villa-shell` + 宿主 `apps/villa-app`（方案切换／标签 capabilities）
- 户型检查器头（楼层／平面·立体）：共用 `floor-shell.ts`；插件只追加特有控件
- mount 后经 `VillaMountHandle.getDocumentPort()` 可把 DocumentPort 交给壳层（仍可自管 PlanSession）
- **CSS**：`plan-designer` 的字体／底色只作用 `.workspace`／`.plan-panel`／壳内 `#villa-mount`；`body.shell-embed` 下不要改宿主顶栏继承字体（曾导致「别墅设计」中间点宽度闪动）
