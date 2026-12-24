#!/bin/bash
# Build dist/ with only the public site files (for Cloudflare Pages).
# Files that fail tools/validate.py (e.g. a worker is still writing them) are
# LEFT OUT of dist and listed — they never block a deploy of the good ones.
set -e
cd "$(dirname "$0")/.."
rm -rf dist && mkdir -p dist/data
cp index.html paper.html about.html dist/
for f in foundations.html foundation.html; do [ -f $f ] && cp $f dist/; done
cp -r assets dist/
cp data/paths.json dist/data/
cp -r data/papers dist/data/
[ -d data/foundations ] && cp -r data/foundations dist/data/
BAD=$(python3 tools/validate.py data/papers/*/*.json data/foundations/*.json 2>&1 | grep -oP '^data/[^:]+\.json(?=: [0-9]+ error)' || true)
for f in $BAD; do echo "SKIPPED (invalid, not deployed): $f"; rm -f "dist/$f"; done
# REVIEW_PROCESS.md publish gate: OFF until data/PUBLISH_GATE exists (owner decides).
if [ -f data/PUBLISH_GATE ]; then
  for f in dist/data/papers/*/*.json; do
    id=$(basename "$f" .json)
    st=$(python3 -c "import json,sys;print(json.load(open(sys.argv[1])).get('stage',''))" "data/reviews/$id/status.json" 2>/dev/null)
    [ "$st" = "published" ] || { echo "GATED (not yet through 3 review rounds): $id"; rm -f "$f"; }
  done
fi
python3 tools/update_citations.py || true
# inject live citation counts into the dist copies only (source files untouched)
python3 - <<'PY'
import json, glob
c = json.load(open('data/citations.json'))
for f in glob.glob('dist/data/papers/*/*.json'):
    try: d = json.load(open(f))
    except Exception: continue
    if d.get('id') in c:
        d['citations'] = c[d['id']]
        json.dump(d, open(f, 'w'), ensure_ascii=False)
PY
python3 tools/db_sync.py --quiet || true
PA_ROOT="$PWD/dist" python3 tools/build_index.py
cp dist/data/index.json data/index.json 2>/dev/null || true
[ -f dist/data/foundations_index.json ] && cp dist/data/foundations_index.json data/foundations_index.json
echo "dist ready: $(find dist -type f | wc -l) files, $(ls dist/data/papers/*/*.json | wc -l) papers"
