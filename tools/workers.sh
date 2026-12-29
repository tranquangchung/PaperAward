#!/bin/bash
# Worker panes in tmux session PaperAward (windows were merged into grouped panes).
# Each pane has user option @w = original worker number.
#   tools/workers.sh list                 # N | window.pane | status | title
#   tools/workers.sh send N "message"     # type message + Enter into worker N
#   tools/workers.sh nudge                # "Server is back..." to every Qwen pane not running
#   tools/workers.sh pane N               # print tmux target of worker N
#   tools/workers.sh compact [30]         # /compact panes with <=30% left until auto-compact
#   tools/workers.sh revive               # re-send prompts/<name>.txt to panes whose session was reset
S=PaperAward
target() { tmux list-panes -s -t $S -F '#{@w} #{pane_id}' | awk -v n="$1" '$1==n{print $2}'; }
case "$1" in
  list)
    tmux list-panes -s -t $S -F '#{@w}|#{window_index}.#{pane_index}|#{pane_id}|#{@role}' | while IFS='|' read w wp id title; do
      [ -z "$w" ] && continue; p=$(tmux capture-pane -p -t $id); st=run
      echo "$p" | grep -q "Do you want to proceed" && st=PROMPT
      echo "$p" | grep -q "esc to interrupt" || { [ $st = run ] && st=idle; }
      echo "$w|$wp|$st|$title"; done | sort -n ;;
  send) t=$(target "$2"); [ -z "$t" ] && { echo "no worker $2"; exit 1; }; tmux send-keys -t $t -l "$3"; tmux send-keys -t $t Enter ;;
  pane) target "$2" ;;
  nudge)
    tmux list-panes -s -t $S -F '#{@w}|#{pane_id}|#{@role}' | while IFS='|' read w id title; do
      [ -z "$w" ] && continue; case "$title" in *claude-*) continue;; esac
      tmux capture-pane -p -t $id | grep -q "esc to interrupt" && continue
      tmux send-keys -t $id -l "Server is back. Continue exactly where you stopped."; tmux send-keys -t $id Enter; echo -n "$w "; done; echo ;;
  compact)
    # Send /compact to Qwen panes whose context is large ("N% until auto-compact" with N <= threshold).
    th=${2:-30}
    tmux list-panes -s -t $S -F '#{@w}|#{pane_id}' | while IFS='|' read w id; do
      [ -z "$w" ] && continue
      pct=$(tmux capture-pane -p -t $id | grep -oE '[0-9]+% until auto-compact' | tail -1 | grep -oE '^[0-9]+')
      [ -z "$pct" ] && continue
      if [ "$pct" -le "$th" ]; then
        tmux send-keys -t $id -l "/compact Keep only: my role and loop rules, the id I have claimed, files I changed, what is left to do for it."
        tmux send-keys -t $id Enter; echo -n "$w($pct%) "
      fi
    done; echo ;;
  revive)
    # Workers whose session was reset (server restart): idle, and /compact says the chat is empty.
    # Re-send the instructions file they were started with (run_worker.sh <name>).
    tmux list-panes -s -t $S -F '#{@w}|#{pane_id}|#{@role}' | while IFS='|' read w id title; do
      [ -z "$w" ] && continue; case "$title" in *claude-*) continue;; esac
      p=$(tmux capture-pane -p -t $id)
      echo "$p" | grep -q "esc to interrupt" && continue
      echo "$p" | grep -q "Not enough messages to compact" || continue
      name=$title; [ -f prompts/$name.txt ] || name=$(tmux display -p -t $id '#{pane_start_command}' | grep -oP 'run_worker\.sh \K[\w.-]+')
      [ -n "$name" ] && [ -f prompts/$name.txt ] || continue
      tmux send-keys -t $id C-u
      tmux send-keys -t $id -l "Your session was reset (server restart). Your full instructions are in prompts/$name.txt: read that file now and resume your loop. If you had a claim without a status, finish it first."
      tmux send-keys -t $id Enter; echo -n "$w "; done; echo ;;
  *) sed -n 2,9p "$0" ;;
esac
