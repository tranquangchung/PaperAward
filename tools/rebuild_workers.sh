#!/bin/bash
# Rebuild the Qwen worker layout in tmux session PaperAward after the tmux server was killed.
# Quality phase layout (2026-12-27): window -> "@w:prompt" list. Keeps the coordinator window "claude".
S=PaperAward; cd "$(dirname "$0")/.."
declare -A L=(
 [found]="1:loop-found 2:qwen-review 7:qwen-review"
 [add-speech]="3:qwen-review 4:qwen-review 12:qwen-review 16:qwen-review 23:qwen-review 24:qwen-review"
 [add-nlp]="5:qwen-review 6:qwen-review 8:qwen-review 13:qwen-review 17:qwen-review 19:qwen-review 25:qwen-review 26:qwen-review"
 [add-vision]="9:qwen-review 10:qwen-review 11:qwen-review 14:qwen-review 18:qwen-review 20:qwen-review 27:qwen-review 28:qwen-review"
 [figs-math-v3]="15:figs 21:figs 22:figs 29:figs 30:mathfix"
 [reviewers]="31:qwen-review 32:qwen-review"
 [figanim]="33:figanim 34:figanim 35:figanim 36:figanim"
 [figanim-2]="38:figanim 39:figanim 40:figanim 41:figanim"
 [figanim-3]="42:figanim 43:figanim 44:figanim 45:figanim"
)
for win in found add-speech add-nlp add-vision figs-math-v3 reviewers figanim figanim-2 figanim-3; do
  tmux kill-window -t "$S:$win" 2>/dev/null
  first=1
  for item in ${L[$win]}; do
    w=${item%%:*}; p=${item#*:}
    if [ $first = 1 ]; then id=$(tmux new-window -d -P -F '#{pane_id}' -t $S -n $win "bash run_worker.sh $p"); first=0
    else id=$(tmux split-window -d -P -F '#{pane_id}' -t "$S:$win" "bash run_worker.sh $p"); tmux select-layout -t "$S:$win" tiled >/dev/null; fi
    tmux set -p -t $id @w $w; tmux set -p -t $id @role "$p"
    sleep 2
  done
  echo "$win: ${L[$win]}"
done
