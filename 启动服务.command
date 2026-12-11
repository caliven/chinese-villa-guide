#!/bin/bash
set -u

ROOT_DIR="$(cd "$(dirname "$0")" && pwd)"
PORT=18888

if ! command -v python3 >/dev/null 2>&1; then
  echo "未找到 Python 3。请先从 https://www.python.org/downloads/ 安装 Python 3。"
  read -r -p "按回车键关闭窗口..."
  exit 1
fi

if lsof -nP -iTCP:"$PORT" -sTCP:LISTEN >/dev/null 2>&1; then
  echo "端口 $PORT 已被占用，请关闭占用该端口的服务后重试。"
  read -r -p "按回车键关闭窗口..."
  exit 1
fi

URL="http://127.0.0.1:$PORT/"
echo "正在启动自建房资料服务：$URL"
echo "文档中心：${URL}docs/"
echo "别墅方案（统一入口）：${URL}dist/villa-app/"
echo "三开间／五开间：${URL}dist/villa-3bay/3bay-villa/ 、 ${URL}dist/villa-5bay/"
echo "实景／旧日照：${URL}dist/villa-3bay/3bay-real-scene/ 、 ${URL}dist/villa-3bay/3bay-sunlight/"
echo "开发热更新请用：npm run dev （端口 5190）"
echo "关闭此窗口即可停止服务。"
open "${URL}dist/villa-app/" 2>/dev/null || open "$URL" 2>/dev/null || true
cd "$ROOT_DIR" || exit 1
python3 -m http.server "$PORT" --bind 127.0.0.1
