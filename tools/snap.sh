#!/bin/bash
# Usage: bash tools/snap.sh <url> <out.png> [height=2400]  — headless screenshot of a page (1280px wide)
# Usage: bash tools/snap.sh --text <url>                   — print the rendered page text
CH=$(ls -d ~/.cache/ms-playwright/chromium-*/chrome-linux | head -1)/chrome
if [ "$1" = "--text" ]; then
  timeout 60 "$CH" --headless=new --no-sandbox --disable-gpu --virtual-time-budget=10000 --dump-dom "$2" 2>/dev/null \
    | python3 -c "import sys,re,html;t=sys.stdin.read();t=re.sub(r'<(script|style|annotation)[^>]*>.*?</\1>','',t,flags=re.S);t=re.sub(r'<(br|p|div|li|h[1-6]|tr|section)[^>]*>','\n',t);t=re.sub(r'<[^>]+>','',t);print(re.sub(r'\n\s*\n+','\n\n',html.unescape(t)))"
else
  timeout 60 "$CH" --headless=new --no-sandbox --disable-gpu --hide-scrollbars --window-size=1280,${3:-2400} --virtual-time-budget=10000 --screenshot="$2" "$1" 2>/dev/null
  echo "saved $2"
fi
