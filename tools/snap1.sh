#!/bin/bash
# Usage: bash tools/snap1.sh <url> <out.png> [height] — single headless screenshot, errors visible
CH=$(ls -d ~/.cache/ms-playwright/chromium-*/chrome-linux | head -1)/chrome
timeout 60 "$CH" --headless=new --no-sandbox --disable-gpu --hide-scrollbars --window-size=1280,${3:-800} --virtual-time-budget=10000 --screenshot="$2" "$1" 2>&1 | grep -iE "error|written|fail" | head -5
ls -la "$2" 2>&1 | tail -1