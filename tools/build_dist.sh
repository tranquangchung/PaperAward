#!/bin/bash
# Build $OUT/ with only the public site files (for Cloudflare Pages).
# Files that fail tools/validate.py (e.g. a worker is still writing them) are
# LEFT OUT of dist and listed — they never block a deploy of the good ones.
set -e
cd "$(dirname "$0")/.."
# one build at a time (workers also run this): wait for the lock
if [ -z "$BUILD_LOCK_HELD" ]; then exec 9>.build.lock; flock -w 1800 9 || { echo "build lock busy"; exit 1; }; fi
OUT="${OUT:-dist}"   # deploy builds into its own private dir
if [ -d "$OUT" ]; then T="$OUT.trash.$$"; mv "$OUT" "$T" && (nohup rm -rf "$T" >/dev/null 2>&1 &); fi; mkdir -p "$OUT/data"
cp index.html paper.html about.html $OUT/
for f in foundations.html foundation.html datasets.html dataset.html arena.html board.html deadlines.html; do [ -f $f ] && cp $f $OUT/; done
cp -r assets $OUT/
find $OUT/assets -type f \( -name "*.pdf" -o -size +20M \) -print -delete  # never ship PDFs or files over the Pages 25 MiB limit
cp data/paths.json $OUT/data/
cp -r data/papers $OUT/data/
[ -d data/foundations ] && cp -r data/foundations $OUT/data/
[ -d data/datasets ] && cp -r data/datasets $OUT/data/
[ -d data/arena ] && cp -r data/arena $OUT/data/
[ -f data/deadlines.json ] && cp data/deadlines.json $OUT/data/
[ -f data/challenges.json ] && cp data/challenges.json $OUT/data/
BAD=$(python3 tools/validate.py data/papers/*/*.json data/foundations/*.json 2>&1 | grep -oP '^data/[^:]+\.json(?=: [0-9]+ error)' || true)
for f in $BAD; do echo "SKIPPED (invalid, not deployed): $f"; rm -f "$OUT/$f"; done
# REVIEW_PROCESS.md publish gate: OFF until data/PUBLISH_GATE exists (owner decides).
if [ -f data/PUBLISH_GATE ]; then
  for f in $OUT/data/papers/*/*.json; do
    id=$(basename "$f" .json)
    st=$(python3 -c "import json,sys;print(json.load(open(sys.argv[1])).get('stage',''))" "data/reviews/$id/status.json" 2>/dev/null)
    [ "$st" = "published" ] || { echo "GATED (not yet through the review rounds): $id"; rm -f "$f"; }
  done
fi
python3 tools/update_citations.py || true
# inject live citation counts into the dist copies only (source files untouched)
OUT="$OUT" python3 - <<'PY'
import json, glob
c = json.load(open('data/citations.json'))
for f in glob.glob(__import__('os').environ['OUT']+'/data/papers/*/*.json'):
    try: d = json.load(open(f))
    except Exception: continue
    i = d.get('id'); os_ = __import__('os')
    if i in c: d['citations'] = c[i]
    # honest badge: count independent review passes that actually exist
    d['review_passes'] = int(os_.path.exists('data/reviews_claude/%s.json' % i)) + int(os_.path.exists('data/audits/%s.json' % i)) + int(os_.path.exists('data/reviews_round2/%s.json' % i))
    json.dump(d, open(f, 'w'), ensure_ascii=False)
PY
# DB sync: done by tools/db_autosync.sh every 5 min (not here: two writers on the slow FS stalled for hours)
PA_ROOT="$PWD/$OUT" python3 tools/normalize_conference.py >/dev/null || true
(cd "$OUT" && python3 ../tools/fix_symbols.py --nosafe --quiet) || true
PA_ROOT="$PWD/$OUT" python3 tools/build_index.py
cp $OUT/data/index.json data/index.json 2>/dev/null || true
[ -f $OUT/data/foundations_index.json ] && cp $OUT/data/foundations_index.json data/foundations_index.json
[ -f $OUT/data/datasets_index.json ] && cp $OUT/data/datasets_index.json data/datasets_index.json
[ -f $OUT/data/arena_index.json ] && cp $OUT/data/arena_index.json data/arena_index.json
echo "dist ready: $(find "$OUT" -type f | wc -l) files, $(ls $OUT/data/papers/*/*.json | wc -l) papers"
