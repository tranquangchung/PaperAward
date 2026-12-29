#!/bin/bash
# Wait for the in-progress arxiv download of mplug-docowl15 paper.pdf to finish,
# then extract its text. Extraction only succeeds when the file is complete.
cd /data/tranquangchung/workspace/My_App/PaperAward || exit 1
PDF=.cache/mplug-docowl15-findings-emnlp2024/paper.pdf
TXT=.cache/mplug-docowl15-findings-emnlp2024/paper.txt
for i in $(seq 1 360); do
  if [ -f "$TXT" ]; then echo "ALREADY EXTRACTED"; exit 0; fi
  if python3 -I tools/extract_pdf.py "$PDF" "$TXT" >/dev/null 2>&1; then
    echo "EXTRACTED OK at $(date -u +%H:%M:%S)"
    exit 0
  fi
  sleep 20
done
echo "TIMEOUT after 2 hours"
exit 1