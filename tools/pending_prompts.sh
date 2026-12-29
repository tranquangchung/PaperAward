#!/bin/bash
# List PaperAward worker panes waiting on a permission prompt, with the command they want to run.
# Approve one with: tmux send-keys -t "$(tools/workers.sh pane N)" Enter
tmux list-panes -s -t PaperAward -F '#{@w}|#{pane_id}|#{@role}' | while IFS='|' read w id title; do
  [ -z "$w" ] && continue
  p=$(tmux capture-pane -p -t $id -S -60)
  if echo "$p" | grep -q "Do you want to proceed?"; then
    echo "== worker $w ($title)"
    echo "$p" | grep -v '^\s*$\|───\|╌╌' | grep -B14 "Do you want to proceed?" | head -14 | cut -c1-200
  fi
done
