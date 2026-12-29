#!/usr/bin/env bash
# One-off: check editability of audit-claim-blocked files; prints SAFE/UNSAFE per file.
cd /data/tranquangchung/workspace/My_App/PaperAward || exit 1
for f in \
  data/papers/ml/gdss-icml2022.json \
  data/papers/ml/lejeapa-arxiv2025.json \
  data/papers/vision/sana-arxiv2024.json \
  data/papers/nlp/sfc-dpmi-emnlp2021.json \
  data/papers/ml/swesmith-neurips2025.json \
  data/papers/ml/vl-rethinker-neurips2025.json \
  data/papers/ml/webthinker-neurips2025.json
do
  out=$(python3 tools/claude_review_next.py --check "$f" 2>&1 | head -n 1)
  echo "$f: $out"
done