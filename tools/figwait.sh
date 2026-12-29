#!/bin/bash
# Idle-cycle for the paper-figures worker: sleep ~10 min, then scan for candidates.
cd "$(dirname "$0")/.." || exit 1
sleep 590
python3 tools/figidle.py