#!/bin/bash
# Claim an unreviewed paper without racing the ~25 parallel reviewer sessions:
# list candidates, then try to claim from the END of the list (newest mtime =
# least contested) walking backwards. Prints "CLAIMED <id> <file>" or NONE_LEFT.
cd /data/tranquangchung/workspace/My_App/PaperAward || exit 1
python3 -I tools/claude_pick_unclaimed.py 60 > /tmp/pick_list.txt || exit 1
if grep -qx NONE /tmp/pick_list.txt; then
  echo "NONE_LEFT"
  exit 0
fi
tac /tmp/pick_list.txt > /tmp/pick_list_rev.txt
while read -r f; do
  [ -z "$f" ] && continue
  pid=$(basename "$f" .json)
  if mkdir ".claims/review-$pid" 2>/dev/null; then
    echo "IN_PROGRESS claude-reviewer" > ".claims/review-$pid/status"
    echo "CLAIMED $pid $f"
    exit 0
  fi
done < /tmp/pick_list_rev.txt
echo "NONE_LEFT"
exit 0