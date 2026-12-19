#!/usr/bin/env bash
# 一键发布：新版本资产上传 GitHub Release + 更新说明 + 页面版本号 + 推送 Pages + 线上验证
# 真正的实现是跨平台的 release.js（Windows / macOS 都能跑），本脚本只是薄包装。
#
# 用法:
#   ./release.sh 1.5.3 --dmg "../../release/BOSS.1.5.3-universal.dmg" \
#                     --zip "../../release/BOSS.1.5.3-universal-mac.zip" \
#                     --exe "../../release/BOSS.1.5.3-win64.exe" \
#                     --suffix "一句话亮点"
#   node release.js 1.5.3 ...        # 等价，Windows 上直接跑这个
#
# 发版前先在项目根目录 CHANGELOG.md 写好该版本的节（新增 / 修复 / 调整 / 移除），
# 脚本会把它作为 GitHub Release 正文、页面更新日志条目和 README「最近更新」。
# 凭据：环境变量 GITHUB_TOKEN → ~/.dsh/github.json → git credential fill。
set -euo pipefail

DIR="$(cd "$(dirname "$0")" && pwd)"
if ! command -v node >/dev/null 2>&1; then
  echo "需要 Node.js（release.js 依赖 Node 18+）" >&2
  exit 1
fi
exec node "$DIR/release.js" "$@"