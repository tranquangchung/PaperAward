#!/bin/bash
# Back up the PaperAward content + code (DATA.md sections 1 and 2).
# Usage: bash tools/backup.sh [dest_dir]   (default: backups/)
# Writes paperaward-<YYYYmmdd-HHMM>.tar.gz and .sha256; prints a summary.
# Restore: mkdir x && tar xzf paperaward-....tar.gz -C x && cd x && bash tools/build_dist.sh
set -e
cd "$(dirname "$0")/.."
DEST="${1:-backups}"; mkdir -p "$DEST"
python3 tools/check_data.py --quiet || echo "WARNING: check_data found errors (items still being written are included as-is)"
python3 tools/db_sync.py --quiet
# consistent snapshot of the live DB (safe while autosync is writing)
python3 -c "import sqlite3; s=sqlite3.connect('db/paperaward.sqlite'); d=sqlite3.connect('db/snapshot.sqlite'); s.backup(d); d.close()"
NAME="paperaward-$(date +%Y%m%d-%H%M).tar.gz"
tar czf "$DEST/$NAME" \
  db/snapshot.sqlite data/papers data/foundations data/paths.json \
  $( [ -f data/test_of_time.json ] && echo data/test_of_time.json ) \
  $( [ -f data/citations.json ] && echo data/citations.json ) \
  data/queue_backlog.json \
  $( for x in data/audits data/reviews_claude data/reviews_round2 data/audits_datasets data/audits_foundations \
             data/datasets data/arena data/challenges.json data/deadlines.json data/queue_new.json data/PAPER_CAP; do [ -e $x ] && echo $x; done ) \
  assets .cache/texts \
  *.html tools prompts *.md run_worker.sh .gitignore
rm -f db/snapshot.sqlite
( cd "$DEST" && sha256sum "$NAME" > "$NAME.sha256" )
echo "backup: $DEST/$NAME ($(du -h "$DEST/$NAME" | cut -f1)), sha256 in $NAME.sha256"
