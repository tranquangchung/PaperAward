# Moving PaperAward to another server

Goal: move to a new machine and keep everything working: the website, the workers, the DB and the corpus.

## 1. What lives where

| Item | In git (GitHub `tranquangchung/PaperAward`)? | How to move it |
|---|---|---|
| Code, tools, prompts, specs, HTML/JS/CSS | yes | `git clone ssh://git@ssh.github.com:443/tranquangchung/PaperAward.git` |
| Content: `data/` (papers, foundations, datasets, arena, challenges, deadlines, reviews, audits) | yes | arrives with the clone |
| Figures `assets/` | yes | arrives with the clone (~3 GB) |
| **DB** `db/paperaward.sqlite` (~0.9 GB) | **no** (`db/` is gitignored) | copy the file, or rebuild it from JSON: `python3 tools/db_sync.py` |
| **PDF/text corpus** `.cache/` | **no** | copy `.cache/` (~41 GB) or `backups/corpus-*.tar`; `backups/` is ~20 GB. **Never delete it**: it is kept to train a paper-analysis model. |
| Backups `backups/` | no | copy |
| Cloudflare token `/root/.cf_token` | no (secret) | the owner copies it by hand; never commit it |
| GitHub SSH key | no | the owner sets it up |
| Claude memory and chat history | no | copy `~/.claude/projects/<project-path-with-dashes>/` (memory/ + *.jsonl) |

Rebuilding the DB from JSON gives back the current content. It loses version history that exists only in the DB, so copy the DB file whenever possible.

## 2. New-server setup

```bash
# requirements: python3 (+ pyyaml), node 16+ (npx wrangler@3), tmux, git, Claude Code CLI
git clone ssh://git@ssh.github.com:443/tranquangchung/PaperAward.git && cd PaperAward
rsync -a OLD:/path/PaperAward/db/ db/          # or: python3 tools/db_sync.py
rsync -a OLD:/path/PaperAward/.cache/ .cache/  # corpus (large)
# token: owner puts it in /root/.cf_token (chmod 600)
bash tools/build_dist.sh && bash tools/deploy.sh   # test: site -> https://paperaward.pages.dev
```

## 3. Workers (Qwen) and the auditor

**Workers**
- They run inside tmux session `PaperAward`, started with `bash run_worker.sh <prompt-name>`.
- That script calls the owner's launcher with vLLM port 8100.
- On a new machine, edit the launcher path and port in `run_worker.sh`.
- Restore all panes with `bash tools/rebuild_workers.sh`.

**Model server**
- The owner starts the model server. The coordinator never starts model servers or touches GPUs.

**Haiku auditor**
- Exactly one Haiku auditor, started only if the owner asks:
  `claude --model claude-haiku-5-5 --permission-mode auto "$(cat prompts/claude-audit-new.txt)"`

**DB autosync**
- Start it with `nohup bash tools/db_autosync.sh &`.
- It is a 5-minute loop with a single-run lock.

**Coordinator**
- Read `SESSION_HANDOFF.md` for the hourly routine and the open decisions.

## 4. DB design (assessment, 2026-12-30)

**Good**
- The JSON files are the source of truth: one file per item, in git. The DB is derived and can always be rebuilt.
- Normalised tables: `papers`, `authors`, `keywords`, `awards`, `figures` (verbatim captions), `sources`, `paper_links`, `foundations`, `citations_history`, `reviews`, `review_status`.
- Full-text search: `search` (FTS).
- `versions(kind, item_id, content_hash, saved_at, doc)` keeps every distinct content of every item. It has already been used to restore truncated files.
- `versions` kinds:
  - papers and foundations;
  - datasets, arena boards, challenges, deadlines;
  - every review/audit file (since 2026-12-29).

**Weak, and what to do next**

1. **Network filesystem**
   - Problem: SQLite on quarkfs is very slow, so one sync took hours.
   - Done: journal changed from WAL to DELETE, plus a single-run lock.
   - Best fix: keep the DB on a local disk, or sync on a local copy and copy it back. Sync on a local copy needs the owner's OK because it replaces the DB file.
2. **Size**
   - Problem: about 0.9 GB, mostly full JSON snapshots in `versions`.
   - Fix: run `VACUUM` occasionally. History could be compressed (zlib) if it grows further.
3. **Datasets, arena and challenges**
   - Problem: they exist only as `versions` snapshots, with no normalised tables yet.
   - Fix: add tables `datasets`, `dataset_papers`, `arena_boards`, `arena_rows`, `challenges(prize, deadline)` when queries need them.
4. **Backups**
   - `tools/backup.sh` makes a tar of a consistent DB snapshot plus data, assets and code. Updated 2026-12-30 to include datasets, arena, challenges, deadlines, round-2 reviews and all pages.
   - Keep one copy off this server.
