#!/bin/bash
# Usage: bash tools/check_js.sh <url> — load a page headless and print any
# JS console errors / uncaught exceptions (empty output = no JS errors).
CH=$(ls -d ~/.cache/ms-playwright/chromium-*/chrome-linux | head -1)/chrome
timeout 60 "$CH" --headless=new --no-sandbox --disable-gpu \
  --enable-logging=stderr --v=0 --virtual-time-budget=10000 \
  --dump-dom "$1" > /dev/null 2> /tmp/pa_js_check.log
grep -iE "uncaught|console.*(error|warning)|TypeError|ReferenceError|SyntaxError" /tmp/pa_js_check.log | head -20