#!/bin/bash
# Watch for blocking claim dirs to disappear; exit 0 with FREED/NEWPAPER notice.
cd /data/tranquangchung/workspace/My_App/PaperAward || exit 1

CLAIMS=(
  audit-constrained-time-cost-cvpr2015
  audit-lejeapa-arxiv2025
  audit-nlg-eval-metrics-emnlp2017
  audit-restem-tmlr2024
  audit-tabddpm-icml2023
  audit-time-aware-lm-tacl2022
  audit-tinystories-arxiv2023
  audit-yolact-iccv2019
  audit-deterministic-nat-emnlp2018
  audit-dissect-cwe-2018
  audit-gdss-icml2022
  audit-gkp-acl2022
  audit-gs-lrm-eccv2024
  audit-network-dissection-cvpr2017
  audit-neural-voice-puppetry-eccv2020
  audit-noisy-student-arxiv2020
  audit-pixart-sigma-eccv2024
  audit-sana-arxiv2024
  audit-sana-iclr2025
  audit-sfc-dpmi-emnlp2021
  audit-swesmith-neurips2025
  audit-uma-neurips2025
  audit-uniter-eccv2020
  audit-vl-rethinker-neurips2025
  audit-webthinker-neurips2025
  hnl3375
)

SCAN_INTERVAL=120
SCAN_COUNT=0

while true; do
  for d in "${CLAIMS[@]}"; do
    if [ ! -e ".claims/$d" ]; then
      echo "FREED: $d"
      exit 0
    fi
  done

  SCAN_COUNT=$((SCAN_COUNT + 1))
  if [ $((SCAN_COUNT % 15)) -eq 0 ]; then
    out=$(timeout 570 python3 tools/claude_review_next.py 2>/dev/null | tail -n 1)
    if [ -n "$out" ] && [ "$out" != "NONE" ]; then
      echo "NEWPAPER: $out"
      exit 0
    fi
  fi

  sleep $SCAN_INTERVAL
done