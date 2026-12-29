#!/bin/bash
# Print oldest paper JSON without a Claude review log or open review claim.
cd "$(dirname "$0")/.." || exit 1
python3 - <<'EOF'
import glob, os
cands = []
for f in glob.glob("data/papers/*/*.json"):
    pid = os.path.basename(f)[:-5]
    if os.path.exists(f"data/reviews_claude/{pid}.json"): continue
    if os.path.isdir(f".claims/review-{pid}"): continue
    cands.append((os.path.getmtime(f), f))
cands.sort()
print(cands[0][1] if cands else "NONE")
EOF