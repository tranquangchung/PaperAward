#!/bin/bash
# Usage: bash run_worker.sh <name>  — interactive Qwen worker (vLLM, port 8100) on prompts/<name>.txt;
#        with no prompt file it just opens an idle Qwen session. Run it inside a tmux window of session PaperAward.
cd "$(dirname "$0")"
export CLAUDE_AUTOCOMPACT_PCT_OVERRIDE=35  # compact early (~45k tokens): smaller KV footprint per worker (owner request)
M=/data/tranquangchung/workspace/vllm_runtime/claude_qwen.sh
if [ -f "prompts/$1.txt" ]; then exec "$M" 8100 . "$(cat prompts/$1.txt)"; else exec "$M" 8100 .; fi
