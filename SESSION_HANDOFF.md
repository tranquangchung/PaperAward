# PaperAward: coordinator session handoff

Updated 2026-12-29. Read this first when a new coordinator session starts.

## Resume

Moving to another server: see `MIGRATION.md` (what is and is not in git, setup, DB assessment).


- **Resume the old chat:** `cd /data/tranquangchung/workspace/My_App/PaperAward && claude --resume 7cf2d8cc-edf5-46bb-b703-032d7d7ac909`
  - Or run `claude --resume` and pick it from the list.
- **Fresh session:** say "đọc SESSION_HANDOFF.md và tiếp tục điều phối PaperAward".
  - The auto-memory in `~/.claude/projects/-data-tranquangchung-workspace-My-App-PaperAward/memory/` loads automatically.
- **After a reboot or tmux kill:** run `bash tools/rebuild_workers.sh`, then `bash tools/workers.sh revive`.
  - Restarting the Qwen server is the owner's job. Never touch GPUs.

## What keeps running without the coordinator

- **tmux session `PaperAward`:** about 45 Qwen workers.
  - They are Claude Code sessions on vLLM port 8100, model qwen4.
  - Roles: qwen-review2, loop-datasets, loop-arena, site-*.
- **Haiku auditor:** pane @w=37, window `reviewers`, prompt `prompts/claude-audit-new.txt`. It works on unreviewed papers only. The owner asked for it on 2026-12-28.
  - Allowed: exactly ONE Claude helper.
  - Exception: the owner may ask for more, time-boxed. Example: 5 Haiku for 15 minutes on 2026-12-29, already stopped.
- **`tools/db_autosync.sh`:** a loop that runs every 5 minutes and calls `tools/db_sync.py`.

## What only the coordinator does (hourly routine)

```bash
cd /data/tranquangchung/workspace/My_App/PaperAward
L=/tmp/deploy.log; pgrep -f tools/deploy.sh >/dev/null || (nohup bash tools/deploy.sh > $L 2>&1 &)
bash tools/pending_prompts.sh        # read each prompt; approve once with "1" only if safe; never "don't ask again"
bash tools/workers.sh nudge; bash tools/workers.sh revive; bash tools/workers.sh compact 15
tmux capture-pane -pt PaperAward:reviewers.1 | tail -5   # Haiku idle? nudge it (see below)
```

**Nudge Haiku:**
- Send the text with `tmux send-keys -t PaperAward:reviewers.1 -l "Continue the audit loop: run timeout 600 python3 tools/audit_next.py --unreviewed and audit the next paper. Never stop."`.
- Then sleep 1 and send `Enter` as a separate send-keys call.

**When a deploy is done:**
- Report the main URL https://paperaward.pages.dev and the paper count.
- Do not report the per-deploy hash URL.

**Refuse worker prompts that:**
- delete data;
- touch GPUs or servers;
- read secrets (`/root/.cf_token`);
- write under `~/.claude`;
- poll arxiv.org in a loop.

## State on 2026-12-29

**Site**
- 3328 papers.
- Tabs: Papers · AI Foundations · Datasets · Leaderboards · Deadlines · About.
- The Deadlines tab has 2 sub-tabs: "Conference deadlines" and "Open challenges & shared tasks".

**Challenges**
- `data/challenges.json`: 61 challenges, 31 with prize money.
- Field `prize` holds the amount.
- The prize ticker on every page comes from this file. It is coded at the end of `assets/app.js`.

**Reader buttons**
- Favourite / top / bottom buttons are on cards for papers, datasets (`ds:`), foundations (`fd:`), deadlines (`dl:`) and challenges (`ch:`).
- They use `window.PAMarks` in `assets/app.js`.

**Honest review badge**
- Every paper page shows `review_passes`.
- It counts `data/reviews_claude` + `data/audits` + `data/reviews_round2`.
- `tools/build_dist.sh` injects the count into the dist copy only.

**Review progress**

| Kind | Count |
|---|---|
| Round 1 (Qwen) | 3209 |
| Round 2 | 1343 |
| Haiku audits | 824 |
| Dataset + foundation audits (`data/audits_datasets`, `data/audits_foundations`) | 106 |

**Round-2 loop**
- Prompt: `prompts/qwen-review2.txt`.
- Picker: `tools/review2_next.py`, which claims `.claims/review2-<id>`.

**Round-2 queue is empty (2444 done) and Haiku has no unreviewed papers left (2026-12-30). Waiting for the owner: weekly N, next job for Haiku, round 3?**

**Quality phase**
- `data/PAPER_CAP` = 0, so no new papers are written.

## Open problems and decisions waiting for the owner

**1. DB sync is very slow on quarkfs (hours per run)**
- Already done:
  - Journal changed from WAL to DELETE. Integrity check was ok.
  - Single-run lock: `db/.sync.pylock`.
  - `build_dist.sh` no longer runs the sync.
  - `db_sync.py` now also snapshots datasets, arena boards, challenges, deadlines and every review/audit file into `versions`. This takes effect once a sync run finishes.
- Proposed fix: sync on a local copy (`/tmp/paperaward-dbsync/`), then copy back and replace `db/paperaward.sqlite`.
  - The auto-mode classifier blocked this because it overwrites the owner's DB file.
  - It needs the owner's OK.

**2. Weekly update pipeline (proposed, not built yet)**
- `tools/weekly_update.sh` runs every Monday and does these steps:
  1. `harvest_s2.py` and `merge_harvest.py` fill the paper queue.
  2. `PAPER_CAP` goes up by N per week. Recommended N=30. The owner has not chosen N yet.
  3. A scan of datasets cited but without a page fills the queue for the datasets team.
  4. `fetch_deadlines.py` refreshes deadlines.
  5. The challenges web search is done by Claude.
  6. Add an ISO `deadline` field so expired challenges are hidden.
  7. Run `db_sync` and `backup.sh`.

**3. Other**
- The owner rejected the "new writing format" proposal and has no replacement style yet. Keep the current format, including "The key idea / An analogy / A tiny worked example".
- The owner asked which challenge has the best chance of winning money.
  - Recommendation: the Twilio Voice AI Hackathon ($30k, deadline 2027-01-25), because it matches the speech + LLM strengths.
  - The DrivenData competition 309 (children's ASR) ended in April 2026.
  - "Where the Wild Features Are" is not verified.
  - Offered to read the Twilio rules first.

## Hard rules (owner)

- Reply in Vietnamese and keep it short. Save tokens.
- Never touch GPUs and never start model servers.
- Never print or commit `/root/.cf_token`.
- Never delete `.cache/` (it is the PDF corpus kept for training). No PDFs and no files over 20 MB in `assets/`.
- Git:
  - No Claude co-author or attribution line.
  - Commit or push only when asked.
  - Push via ssh port 443.
- Only stop processes started by the coordinator or its workers.
- Figures are cropped from the PDF with verbatim captions. No hand-drawn animations.
- Dataset pages have no "Pitfalls / Why it matters / SOTA". Papers with Code is a finding aid only.
