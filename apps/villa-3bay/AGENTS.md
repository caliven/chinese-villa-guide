# 三开间容器（apps/villa-3bay）

本目录只作容器，两大子目录：

| 目录 | 说明 |
|------|------|
| [`3bay-villa/`](3bay-villa/) | 三开间主体（插件、几何、户型、场地）；**默认整包 mount**；产物 `dist/villa-3bay/3bay-villa/` |
| [`3bay-real-scene/`](3bay-real-scene/) | 实景合成查看器；产物 `dist/villa-3bay/3bay-real-scene/` |

另：`dist/villa-3bay/3bay-sunlight/` 为旧日照只读归档（无源码）。

日常入口：`npm run dev` → `http://127.0.0.1:5190/?scheme=villa-3bay`（默认整包；`?hostPages=1` 精简宿主页）。  
接手主体先读 [`3bay-villa/HANDOFF.md`](3bay-villa/HANDOFF.md) 文首「当前真相」。
