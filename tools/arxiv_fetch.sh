#!/usr/bin/env bash
# Retry an arXiv export URL until it stops returning "Rate exceeded".
# Usage: bash tools/arxiv_fetch.sh <url> <outfile> [max_tries]
set -u
URL="$1"; OUT="$2"; MAX="${3:-6}"
for i in $(seq 1 "$MAX"); do
  curl -sL "$URL" -o "$OUT"
  if ! grep -q "Rate exceeded" "$OUT"; then
    echo "OK on try $i"
    exit 0
  fi
  sleep $((i * 30))
done
echo "STILL RATE LIMITED after $MAX tries"
exit 1