# 双排别墅 3D 方案

供兄弟两户联建参考的五开间三层新中式别墅查看器。场地、外观和户型使用 Three.js、TypeScript 与 Vite，界面沿用实景别墅的交互方式。项目拥有独立场地、模型、版本和原始资料。接手模型先读 [当前方案交接](HANDOFF.md)。

## 本地运行

在仓库根操作。建议使用 Node 24，Vite 版本与依赖以本目录的锁文件为准。

```sh
npm ci --prefix duplex-villa-3d-src
npm run dev:duplex
```

| 用途 | 地址 | 行为 |
| --- | --- | --- |
| 双排别墅独立开发 | [5183 /duplex-villa-3d-src/](http://127.0.0.1:5183/duplex-villa-3d-src/) | 热更新源码，读写双排版本。独立开发的原始资料入口在同一服务的 [/duplex-materials/](http://127.0.0.1:5183/duplex-materials/) |
| 通过建房指南进入 | [5173 /docs/](http://127.0.0.1:5173/docs/) | 根目录执行 `npm run dev`。导航中的 [双排别墅 3D 方案](http://127.0.0.1:5173/duplex-villa-3d/) 使用构建页面和实时版本、资料接口。修改双排应用源码后需重新构建，热更新请用 5183 |
| 查看静态发布 | [18888 /duplex-villa-3d/](http://127.0.0.1:18888/duplex-villa-3d/) | 先构建，再从仓库根执行 `python3 -m http.server 18888 --bind 127.0.0.1`。静态服务面向本地预览 |

首次使用 5173 的仓库级开发入口时，也要执行 `npm ci --prefix villa-3d-src`。独立开发使用 Vite 的公共目录挂载。若 5183 下从「现状与梯坎」的测绘图链接打开了应用页面，可通过「原始资料」页签打开 PDF。

## 页面与源码入口

| 功能 | 入口与职责 |
| --- | --- |
| 页面、尺寸面板 | [src/ui.ts](src/ui.ts) 定义「场地模型」「分层户型」「原始资料」三个页签和尺寸分组。[src/main.ts](src/main.ts) 统一管理当前尺寸、户型、查看状态和联动 |
| 尺寸、罗盘、场地 | [src/site-settings.ts](src/site-settings.ts) 定义场地默认值、范围和旧数据迁移。[src/orientation.ts](src/orientation.ts) 负责罗盘角度与场地坐标换算。[src/site-model.ts](src/site-model.ts) 负责地块、道路、岩坎、邻房、新宅落位和院坪。[src/viewer.ts](src/viewer.ts) 负责相机、指北针和渲染 |
| 户型和房屋 | [src/layout.ts](src/layout.ts) 的 `resolveVilla()` 按尺寸和三层稿生成房间、墙线、门窗、楼梯和楼板开洞。[src/model.ts](src/model.ts) 共用于场地外观、分层 3D 和立面投影 |
| 户型编辑 | [src/plan.ts](src/plan.ts) 和 [src/plan-designer.ts](src/plan-designer.ts) 渲染平面和工具栏。[src/layout-edit.ts](src/layout-edit.ts) 处理户型编辑。[src/floor-walk.ts](src/floor-walk.ts) 负责漫游碰撞和楼梯跨层 |
| 专项图纸 | [src/special-drawings.ts](src/special-drawings.ts) 生成院坪、屋顶／顶板及四向立面 SVG，院坪采用 `courtyardPlanGeometry()` |
| 版本与资料 | [src/versions.ts](src/versions.ts) 定义 JSON 格式。[src/version-controls.ts](src/version-controls.ts) 负责页面保存和切换。[versions-plugin.ts](versions-plugin.ts) 负责开发接口和构建版本。[materials-manifest.ts](materials-manifest.ts) 扫描 [原始资料文件夹](public/duplex-materials/files/) |

## 版本与资料

- 尺寸源数据在 [data/尺寸](data/尺寸/)，户型源数据在 [data/户型](data/户型/)。各目录以 `default.json` 发布正式版，有独立索引。默认户型 JSON 保存基于代码默认底图的编辑数据，三层的空编辑数组表示沿用预置户型。一个户型版本包含两户一到三层。
- 双排版本外层格式为 `project: "duplex-villa"`、`schema: 1`，`kind` 为 `"尺寸"` 或 `"户型"`。联建户型正文 `value` 的 `schema` 为 2。前后两栋的旧占位稿会收到明确的导入提示。旧尺寸的朝向迁移规则见 [当前方案交接](HANDOFF.md#建筑与朝向)。
- 在 5183、5173 开发入口保存时，版本接口把 JSON 写进双排项目的源数据目录，本浏览器可记住所选尺寸版本及设为默认的户型。静态页可载入发布版及导入／导出 JSON。静态页在尺寸面板点「保存版本」会下载文件，在户型页保存会写入当前访问地址的浏览器存储。跨 Agent 或设备交接时，导出静态页中的自定义版本 JSON 并随工作稿交付。
- 新资料放入 `public/duplex-materials/files/` 中相应的分类目录，开发服务与构建会生成资料清单。发布 `duplex-villa-3d/` 时保留整个 `data/` 和 `duplex-materials/`。

## 检查与构建

在仓库根运行双排项目的专用检查，构建输出到 `duplex-villa-3d/`。

```sh
npm run check --prefix duplex-villa-3d-src
node --test duplex-villa-3d-src/tests/*.test.mjs
npm run build:duplex
```

场地重点看 `geometry.test.mjs`，版本看 `versions.test.mjs`，户型与编辑看 `layout.test.mjs`、`editor-layout.test.mjs` 和 `floor-walk.test.mjs`，图纸看 `special-drawings.test.mjs`。浏览器核对受影响的现状／新建、尺寸应用、图纸、版本或构件，在 PC 桌面进行。
