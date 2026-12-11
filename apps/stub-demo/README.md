# 样例别墅插件（stub-demo）

证明「接入第 N 套 = 新 `apps/<id>/` 插件目录，不复制整站」。

1. 实现 [`plugin.ts`](plugin.ts) 的 `VillaPlugin`
2. 在宿主 [`apps/villa-app/src/schemes.ts`](../villa-app/src/schemes.ts) 注册描述符
3. 用 capabilities 声明有无日照／地库等

预览：`http://127.0.0.1:5190/?scheme=stub-demo`（始终精简宿主页）。

几何此处为占位；真实项目替换 `buildSite`／`buildHouse`／`renderFloorPlan`／Adapter 即可。
