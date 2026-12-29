#!/bin/bash
# Sleep, then run one wait_queue.sh cycle (used for background re-check waits).
cd /data/tranquangchung/workspace/My_App/PaperAward || exit 1
sleep 900
bash tools/wait_queue.sh