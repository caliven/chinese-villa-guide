# 三开间初载性能优化 Implementation Plan

> **For agentic workers:** 本计划由当前会话直接执行；完成后勾选任务。

**Goal:** 缩短三开间默认整包 mount 的「正在构建场景…」停留时间，先出可操作画面。

**Architecture:** 默认路径仍是 `mountAnhuaMain`／`VillaViewer`。两刀：(1) 初载种好 `DeferredSceneUpdate` 已应用 key，避免双建楼；(2) `buildSite` 支持延后 DEM，首屏后再挂山体（缓存命中后重建仍同步）。

**Tech Stack:** TypeScript、Three.js、现有 `deferred-scene-update`／`terrain`／`viewer`／`main`。

## Global Constraints

- 仅优化三开间整包默认路径；不把 `?hostPages=1` 当主线。
- 深链 `originals|real|review` 延后 WebGL 行为保持。
- DEM 数据与日照分析精度不降级；只改「何时建网／挂到场景」。
- PC 桌面验收；中文协作。

---

### Task A1: 去掉初载双建楼

- [x] `DeferredSceneUpdate` 增加 `markApplied(key)`
- [x] `ensureSiteViewer` 在 `new VillaViewer` 后 `markApplied` 再 `applyLayoutDraftTo3d`
- [x] 单测覆盖「已 mark 则 flush 不 apply」

### Task A2: DEM 延后挂载

- [x] `buildSite(mat, { deferDistantTerrain })`：延后时放占位 Group
- [x] `ensureDistantTerrain(land, mat)`：真正 `buildDistantTerrain` 并替换
- [x] `VillaViewer` 初载 defer + 两帧后挂载；`rebuildAfterParams` 仍同步（走缓存）
- [x] 现有 terrain 测试默认仍含完整 DEM；补延后挂载测试

### Task A3: 验证

- [x] 跑 deferred-scene-update／site defer 相关测试
- [ ] 全量 `npm run check`（按需）
