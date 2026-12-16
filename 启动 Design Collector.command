#!/bin/zsh
set -eu
cd -- "${0:A:h}"
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"

if ! command -v node >/dev/null 2>&1; then
  printf '未找到 Node.js。请安装 Node.js 22 或更新版本，再次双击本文件。\n'
  read -r '?按回车关闭。'
  exit 1
fi

if ! node scripts/launch.mjs; then
  printf '\n启动未完成，请检查上方错误信息。\n'
  read -r '?按回车关闭。'
  exit 1
fi
