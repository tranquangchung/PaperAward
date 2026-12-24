#!/bin/bash
# Usage: bash tools/check_dom.sh <url> <pattern> — dump the rendered DOM and
# count matches of <pattern> (used to verify JS-built elements exist).
CH=$(ls -d ~/.cache/ms-playwright/chromium-*/chrome-linux | head -1)/chrome
timeout 60 "$CH" --headless=new --no-sandbox --disable-gpu \
  --virtual-time-budget=10000 --dump-dom "$1" 2>/dev/null \
  | grep -o "$2" | wc -l