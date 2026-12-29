#!/usr/bin/env bash
# Watch backlog audit blockers; emit ONE line per blocker when it clears.
cd "$(dirname "$0")/.." || exit 1
BLOCKERS="yolact-iccv2019 tabddpm-icml2023 tinystories-arxiv2023 nlg-eval-metrics-emnlp2017 dissect-cwe-2018 deterministic-nat-emnlp2018 lejeapa-arxiv2025 gdss-icml2022 gs-lrm-eccv2024 uniter-eccv2020 swesmith-neurips2025 neural-voice-puppetry-eccv2020 uma-neurips2025 vl-rethinker-neurips2025 pixart-sigma-eccv2024 gkp-acl2022 webthinker-neurips2025 sfc-dpmi-emnlp2021 sana-arxiv2024 sana-iclr2025 restem-tmlr2024 time-aware-lm-tacl2022"
declare -A reported
for id in $BLOCKERS; do reported[$id]=0; done
while true; do
  for id in "${!reported[@]}"; do
    [ "${reported[$id]}" = 1 ] && continue
    d=".claims/audit-$id"
    if [ ! -d "$d" ]; then
      echo "CLEARED $id (dir gone)"; reported[$id]=1
    elif [ -n "$(ls -A "$d" 2>/dev/null)" ]; then
      echo "CLEARED $id (status present)"; reported[$id]=1
    fi
  done
  sleep 90
done