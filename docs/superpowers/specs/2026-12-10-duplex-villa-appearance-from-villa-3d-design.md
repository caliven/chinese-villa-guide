# 双排别墅外观对齐 villa-3d（本地精简副本）

日期：2026-12-10  
> **路径迁址（2026-12）：** 文中 `duplex-villa-3d-src/` → `apps/villa-5bay/`，`villa-3d-src/` → `apps/villa-3bay/3bay-villa/`。下文保留当时路径，便于对照该次实现记录。

范围：仅 `duplex-villa-3d-src/`  
约束：**不修改** `villa-3d-src/`；不建立跨项目 import；不改五开间联建平面、场地拓扑与尺寸默认语义（出檐 780 / 官帽抬高 1050 可保留）

## 目标

把 duplex 外墙、柱饰、玻璃、屋顶瓦片、栏杆、院坪等**造型与颜色**对齐实景 villa-3d 的观感。采用在 duplex 内**复制并裁剪** villa-3d 外观模块的方式（方案 1），深度取「尽量完整」（含三眼皮、包角/壁柱线脚、勒脚贴面）。

成功标准：正立面近看可辨白麻墙、英国棕勒脚、墨蓝釉瓦、款式07梁托、三眼皮、细玻璃栏板、院坪 concrete/tile 质感；`tsc` 通过；图纸色映射与新材质一致；HANDOFF 写明外观为 villa 本地副本。

## 非目标

- 不改 villa-3d 任何源码或数据
- 不搬门厅柱心、辅楼烟囱/天沟、半层、悬浮官帽落脊、villa 梯田红线/`contours`
- 不改 duplex 开间、隔墙户型、测绘院坪几何与落位算法
- 不引入 duplex → villa-3d 路径依赖

## 架构

```
villa-3d-src (只读参考)
        │ 人工复制裁剪
        ▼
duplex-villa-3d-src/src/
  materials.ts      ← palette + materials 子集 + finishLayer + 贴图
  roof-options.ts   ← 梁托/三眼皮/天沟/瓦厚常量（去 annex）
  facade-trim.ts    ← 梁托、三眼皮、玻璃栏板、壁柱/包角、勒脚
  roof-surfaces.ts  ← addTiledRoof 精简
  model.ts          ← 接上述模块，替换扁平 hex / 方盒细部
  site-model.ts     ← 院坪材质换肤，几何仍用 duplex 测绘
  special-drawings.ts ← elevationMaterials hex 重绑
```

数据流：尺寸/户型仍由 `layout.ts` → `resolveVilla`；外观仅消费 `Villa` 的外轮廓、`bayEdges`、`eave`/`crownRise`、楼面标高与场地网格，不反向改参数 schema。

## 模块职责

### `materials.ts`

从 `villa-3d-src/src/primitives.ts` 精简复制：

- `palette`：`wall/trim/stone/roof/dark/timber/grass/paving/gold`
- `materials()` 子集至少含：`sand`、`british`、`trim`、`dark`、`villaRoof`、`villaRoofJoint`、`roofGutter`、`glass`（Low-E Physical）、`concrete`、`courtyard`、`courtyardTile`、`terrace`、`relief`、`carvedStone`、`carvingDark`、`bronze`、`inside`、`floor`
- `finishLayer`、`architecturalGlass`、白麻/院坪/露台程序贴图
- 门扇若仍用 duplex 现有门色，可暂不拷全套 `doorFinishMaterials`；外部门框优先 `dark`/`british`

单例或模块级缓存材质，避免每帧重建。

### `roof-options.ts`

复制并对齐数值（mm）：

| 项 | 值 |
|----|-----|
| 瓦厚 | 50 |
| 瓦垄间距 across / 顺坡 | 180 / 260 |
| fascia 外伸 / 高 | 100 / 100 |
| 梁托长 / 高 / 宽 | 500 / 200 / 160 |
| 梁托间距 / 转角间距 | 700 / 600 |
| eyelidToFascia | 300 |
| eyelid rises | [120, 100, 150] |
| eyelid stepExtra | 100 |
| 天沟 clearWidth / Depth（若主坡采用） | 600 / 200 |

删除或注释 annex 专用设计；不导出 `withAnnexRoofDesign`。

### `facade-trim.ts`

从 `facade-details.ts`（及必要的 `foundation` / `column-profiles` 片段）精简：

1. **勒脚**：英国棕贴面；`PLINTH_WALL_CLEARANCE≈10`、`PLINTH_VENEER≈18`；禁止用墙厚级内收躲闪线
2. **壁柱 / 包角**：沿 duplex `bayEdges` 布置；外角用 corner 线脚，中柱用 carved 精简；材质 sand + british/dark
3. **梁托**：`corbelProfileShape` + 沿正立面与两翼檐口按间距排布；替换现有方盒 `addCorbels`
4. **三眼皮**：按 duplex 外檐折线（左右翼、正屋、官帽前缘）堆叠 `eyelidFixed`
5. **玻璃栏板**：`glassBalustrade` 尺寸——分格约 1400、玻璃厚 12、立框 35×45、扶手约 50×75、相对挡墙顶扶手高约 680；用 `mat.glass` + `mat.dark`；替换 `glassRail`
6. **官帽前脸**：保留 duplex 中开间抬高与 `crownRise`；前脸改线脚 + carvedStone / accent，不搬 villa 门厅交汇

### `roof-surfaces.ts`

精简 `addTiledRoof`：圆截面瓦垄 + 搭接阴线；材质 `villaRoof` / `villaRoofJoint`。  
`model.roof()` / `roofLayouts()` 仍生成 duplex 四坡（左翼、右翼、正屋、官帽）；坡面由 tiled roof 替代方条假瓦垄。脊线与檐口底板用 joint / gutter / trim。

### `model.ts` 改造要点

- 删除顶部扁平 hex 材质表（或仅留室内临时色并逐步替换为 `materials()`）
- 外墙 `stone` → `sand`；内墙可用 `inside`
- `addFacade` 改为调用 facade-trim：柱、勒脚、檐口、梁托、三眼皮、栏杆、官帽前脸
- 室外 `glassRail` / `sideRail` 改为 glassBalustrade 适配坐标（户型 z=0 为正立面）
- 规避闪线：贴面相对基层留净空或 `finishLayer`；转角互让贴面量级

### `site-model.ts`

- 自家院坪、邻房前坪、平台：改用 `courtyard` / `courtyardTile` / `terrace`（及 concrete 语义若已有开关则对齐）
- 道路、岩坎、航拍示意、山地：**只保留几何**；道路色可微调贴近 villa `0x8f8d82` 量级，但不改拓扑
- 不引入 villa `site-ground` / `contours` 红线采样

### `special-drawings.ts`

- 按新材质 `color.getHex()` 更新 `elevationMaterials`
- 过密瓦垄 mesh 立面继续过滤（如 `roof-tile-run`），避免图纸糊成一片

### 文档

- `duplex-villa-3d-src/HANDOFF.md`：外观条改为「本地精简副本对齐 villa-3d；villa 源码未改；未改开间/场地拓扑」

## 实施顺序

1. 新建 `materials.ts`，`model`/`site` 先换材质验证观感  
2. 勒脚 + 外墙贴面关系  
3. 壁柱/包角线脚挂到 `bayEdges`  
4. 梁托 + fascia + 三眼皮  
5. `glassBalustrade` 替换露台栏杆  
6. `roof-surfaces` 替换屋面  
7. 院坪贴图  
8. 图纸 hex 映射 + HANDOFF  
9. 正立面预览 + `npm run check` + geometry/special-drawings 测试

## 测试与验收

- `npm run check`（`tsc --noEmit`）通过  
- `node --test tests/geometry.test.mjs tests/special-drawings.test.mjs`：不因材质/细部引入新失败；若存在与「新宅主体」命名相关的既有失败，交付中注明，不在本规格内必修  
- 浏览器正立面：白麻、英国棕勒脚、墨蓝瓦、梁托、三眼皮、细玻璃栏可见  
- 院坪近看有贴图质感  
- `git status` 确认无 `villa-3d-src/` 改动

## 风险与对策

| 风险 | 对策 |
|------|------|
| 瓦垄面数过多拖慢场地视图 | 瓦垄可按坡分段；图纸过滤细件；必要时远处简化 |
| Physical 玻璃依赖环境光 | 沿用 duplex viewer 灯光；必要时微调曝光，不改 villa |
| 精简副本日后与 villa 漂移 | HANDOFF 注明以 villa 为视觉源、人工同步；本规格不建自动同步 |
| 共面闪线 | finishLayer + 毫米级错开；禁止墙厚级内收躲闪 |

## 已确认决策摘要

- 深度：尽量完整（选项 3）  
- 路径：duplex 本地精简副本（选项 1）  
- 模块/材质、立面+屋面、院坪+图纸+验收三块设计均已口头确认
