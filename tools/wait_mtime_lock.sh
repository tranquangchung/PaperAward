#!/usr/bin/env bash
# Wait until the 3h mtime lock on dropout-bayes-icml2016.json expires (mtime > 180 min old).
f="data/papers/ml/dropout-bayes-icml2016.json"
while true; do
  if [ -n "$(find "$f" -mmin +180 2>/dev/null)" ]; then
    echo "LOCK-EXPIRED $(date -u +%H:%M:%S)"
    exit 0
  fi
  sleep 30
done