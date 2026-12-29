#!/bin/bash
# One-cycle queue watcher: report SAFE backlog papers + scan for new candidates.
cd /data/tranquangchung/workspace/My_App/PaperAward || exit 1

IDS="tabddpm-icml2023 tinystories-arxiv2023 nlg-eval-metrics-emnlp2017 dissect-cwe-2018 deterministic-nat-emnlp2018 gs-lrm-eccv2024 uniter-eccv2020 swesmith-neurips2025 neural-voice-puppetry-eccv2020 uma-neurips2025 pixart-sigma-eccv2024 gkp-acl2022 webthinker-neurips2025 sfc-dpmi-emnlp2021 sana-arxiv2024 time-aware-lm-tacl2022 hnl3375 restem-tmlr2024 yolact-iccv2019"

for id in $IDS; do
  f=$(find data/papers -maxdepth 2 -name "${id}*.json" | head -n 1)
  [ -z "$f" ] && { echo "MISSING: $id"; continue; }
  out=$(python3 tools/claude_review_next.py --check "$f" 2>&1 | head -n 1)
  case "$out" in
    SAFE*) echo "SAFE: $f" ;;
    *)     echo "BLOCKED: $f | $out" ;;
  esac
done

echo "--- scan ---"
timeout 570 python3 tools/claude_review_next.py 2>&1 | head -n 5