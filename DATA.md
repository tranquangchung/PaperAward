# PaperAward — data layout (what to back up)

## The database: `db/paperaward.sqlite` (SQLite, one file)
Workers write one JSON file per item (below); `tools/db_sync.py` loads them into the DB
(automatically every 5 min via `tools/db_autosync.sh`, and at every build/backup).
| Table | Content |
|---|---|
| `papers` | one row per paper: title, year, venue, domain, award, arXiv, citations, one_liner, key idea, flags, full JSON in `doc` |
| `authors`, `keywords` (term, meaning, foundation_id), `awards` (kind paper / test-of-time), `figures` (verbatim captions), `sources`, `paper_links` | normalised details |
| `foundations` | one row per AI Foundation concept |
| `citations_history` | Semantic Scholar count per paper per day (trend over time) |
| `versions` | EVERY distinct content ever seen of every paper / foundation (nothing is ever lost) |
| `search` | FTS5 full-text index (title, authors, keywords, ideas, method, figure captions) |
Tools: `python3 tools/db_query.py "<words>"` (search) / `--sql "..."` / `--stats`;
`python3 tools/db_restore.py --history <id>` / `--item <id> [--version <hash>] [--out data]` / `--all --out DIR`.

## 1. Source content — PRECIOUS (back this up)
| Path | One file per | Notes |
|---|---|---|
| `data/papers/<domain>/<paper-id>.json` | paper | domain = speech / nlp / vision / ml. File name == `id`. Schema: SPEC.md + SPEC_V2.md |
| `data/foundations/<id>.json` | AI Foundation concept | Schema: SPEC_FOUNDATIONS.md |
| `assets/anim/<paper-id>.js`, `assets/anim/f-<id>.js` | animation | referenced by the item's `animation.src` |
| `assets/figs/<paper-id>/fig<N>.png` | figure cropped from the paper | referenced by `paper_figures[].file`; caption kept verbatim in the JSON |
| `data/test_of_time.json` | — | Test-of-Time award list with official source URLs |
| `data/paths.json` | — | learning paths (optional) |
| `.cache/texts/<arxiv-id>.txt` | paper | full text used to verify every number (evidence) |

## 2. Code & rules — back up too (small)
`index.html paper.html foundations.html foundation.html about.html`, `assets/app.js`, `assets/style.css`,
`tools/` (validate, build, deploy, figcrop, citations, backup), `SPEC*.md`, `DATA.md`, `prompts/`, `run_worker.sh`.

## 3. Generated — never edit, rebuilt by `bash tools/build_dist.sh`
`data/index.json`, `data/foundations_index.json`, `data/citations.json` (Semantic Scholar counts, refreshed daily), `dist/`.

## 4. Work state / caches — not needed in a backup
`data/queue_backlog.json` (to-do list), `.claims/` (which worker took which item), `.cache/` except texts
(`.cache/figs/<arxiv-id>/paper.pdf` and crops can be re-downloaded), `logs/`, `reviews/`.

## Tools
- `python3 tools/check_data.py` — consistency check: every JSON parses and validates, file name == id, ids unique,
  every animation / figure file referenced exists, and no orphan animation / figure files.
- `bash tools/backup.sh [dest_dir]` — runs the check, then writes `paperaward-<date>.tar.gz` + `.sha256`
  (sections 1+2) to `backups/` (or dest_dir). Restore: `tar xzf <file>` in an empty folder, then `bash tools/build_dist.sh`.
