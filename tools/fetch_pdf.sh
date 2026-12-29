#!/usr/bin/env bash
# Robust PDF fetcher: resumes a partial download until pymupdf can open it.
# Usage: bash tools/fetch_pdf.sh <url> <out.pdf>
set -u
URL="$1"
OUT="$2"
EXPECTED=43824062  # informational only
for i in $(seq 1 20); do
  SIZE=$(stat -c %s "$OUT" 2>/dev/null || echo 0)
  if [ "$SIZE" -ge "$EXPECTED" ]; then
    echo "attempt $i: size $SIZE >= expected, checking pages"
  fi
  PAGES=$(python3 -I -c "import pymupdf,sys; d=pymupdf.open(sys.argv[1]); print(len(d))" "$OUT" 2>/dev/null || echo 0)
  if [ "$PAGES" != "0" ]; then
    echo "attempt $i: OK pages=$PAGES size=$SIZE"
    exit 0
  fi
  echo "attempt $i: pages=0 size=$SIZE, resuming..."
  curl -sL -C - --retry 10 --retry-all-errors --retry-delay 3 -m 600 -o "$OUT" "$URL"
  RC=$?
  echo "attempt $i: curl rc=$RC size=$(stat -c %s "$OUT" 2>/dev/null || echo 0)"
  sleep 2
done
echo "FAILED after 20 attempts"
exit 1