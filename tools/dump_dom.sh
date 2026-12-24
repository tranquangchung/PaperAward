#!/bin/bash
# Usage: bash tools/dump_dom.sh <url> <outfile> — dump rendered DOM to a file
CH=$(ls -d ~/.cache/ms-playwright/chromium-*/chrome-linux | head -1)/chrome
timeout 60 "$CH" --headless=new --no-sandbox --disable-gpu \
  --virtual-time-budget=10000 --dump-dom "$1" 2>/dev/null > "$2"
echo "saved $2"