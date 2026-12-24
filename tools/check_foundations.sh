#!/usr/bin/env bash
# Validate every foundation JSON file (syntax only; validate.py has no foundation checks yet)
cd "$(dirname "$0")/.." || exit 1
fail=0
for f in data/foundations/*.json; do
  if python3 -m json.tool "$f" > /dev/null 2>&1; then
    echo "OK  $f"
  else
    echo "BAD $f"
    python3 -m json.tool "$f" 2>&1 | tail -2
    fail=1
  fi
done
exit $fail