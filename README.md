# PaperAward

**https://paperaward.pages.dev** — clear, verified explanations of valuable AI papers for PhD students worldwide.

- Four domains: **Speech**, **NLP**, **Vision**, **ML** (general machine learning), plus an **AI Foundations** tab for core concepts (CTC, attention, …).
- Papers from top venues, 2012 onward (focus on 2020+): award winners, Test-of-Time winners, and highly cited papers.
- Every page is checked against the real paper text. Figures are cropped from the paper with their **original captions, verbatim**.
- No limit on the number of papers (create `data/PAPER_CAP` to set one). See [Adding new papers](#4-adding-new-papers).

---

## 1. What a paper page contains

| Part | What it is |
|---|---|
| Hero picture | An **animation on the paper's own figure** (boxes, arrows and captions step by step), or the paper's best overview figure if no animation exists yet. Hand-drawn SVG animations are disabled (`SHOW_HAND_ANIM = false` in `assets/app.js`). |
| Understand in 5 minutes | The key idea, an analogy, a tiny worked example |
| Step-by-step method | Short steps with pseudocode |
| Key equations | Every important equation, with intuition and all symbols explained (LaTeX / KaTeX) |
| Results | One small table per key experiment, numbers copied from the paper |
| The paper in figures | Paper figures with verbatim captions + a plain-words hint |
| Reader tools | Favourite / read again / "I know this", private notes, BibTeX, a scratchpad (draw, math, text) and side-by-side compare with another paper |

Reader marks and notes stay in the browser (localStorage); the home page has **Export / Import** to move them.

---

## 2. Project layout

```
index.html  paper.html  foundations.html  foundation.html  about.html     site pages
assets/app.js  assets/style.css                                           site code
assets/figanim.js                       animation player on the paper's figure
assets/reader-tools.js                  scratchpad + compare drawers
assets/figs/<paper-id>/*.png            figures cropped from the paper (no PDFs here!)
data/papers/<domain>/<paper-id>.json    ONE FILE PER PAPER (domain = speech | nlp | vision | ml)
data/foundations/<id>.json              one file per AI Foundation concept
data/queue_backlog.json                 papers waiting to be written
data/PAPER_CAP                          optional max number of papers (absent = no limit)
data/reviews_claude/<id>.json           first review log (fixes with evidence)
data/audits/<id>.json                   strict audit log (fixes, open issues, writer_feedback)
data/test_of_time.json                  Test-of-Time awards with official sources
db/paperaward.sqlite                    SQLite database (all papers + every past version)
.cache/                                 downloaded PDFs and extracted texts (training corpus, never delete)
corpus/manifest.json                    which PDF / text belongs to which paper
tools/                                  build, deploy, validate, backup, queue and worker tools
prompts/                                instructions for each worker role
SPEC.md  SPEC_V2.md  SPEC_FOUNDATIONS.md  writing rules (SPEC_V2 is the current one)
ADDING_PAPERS.md  DATA.md  REVIEW_PROCESS.md                     detailed guides
```

Generated (never edit by hand): `data/index.json`, `data/foundations_index.json`, `data/citations.json`, `dist/`, `.dist-deploy/`.

---

## 3. Everyday commands

| Task | Command |
|---|---|
| View the site locally | `bash tools/build_dist.sh && cd dist && python3 -m http.server 8765` → http://localhost:8765 |
| Deploy to Cloudflare Pages | `bash tools/deploy.sh` (builds into `.dist-deploy/` under a lock, then uploads; token in `/root/.cf_token`) |
| Check one paper file | `python3 tools/validate.py data/papers/nlp/<id>.json` |
| Check all data | `python3 tools/check_data.py` |
| Search the database | `python3 tools/db_query.py "speech enhancement"` · `--stats` · `--sql "..."` |
| Restore an old version | `python3 tools/db_restore.py --history <id>` then `--item <id> --version <hash>` |
| Back up site + DB | `bash tools/backup.sh` → `backups/paperaward-<date>.tar.gz` + `.sha256` |
| Back up PDF corpus | `python3 tools/build_corpus.py`, then tar `.cache` PDFs/texts + `corpus/manifest.json` → `backups/corpus-<date>.tar` |

---

## 4. Adding new papers

Full guide: [ADDING_PAPERS.md](ADDING_PAPERS.md).

**A few specific papers** (most common):
```bash
python3 tools/add_paper.py "Paper title"
python3 tools/add_paper.py 2306.15687 --domain speech --note "why it matters"
python3 tools/add_paper.py --file my_list.txt        # one title or arXiv id per line
```
Duplicates are skipped; manual items go to the front of the queue.

**A new conference year** (e.g. ICLR 2027):
```bash
python3 tools/harvest_s2.py      # top-cited papers per venue-year from Semantic Scholar
python3 tools/merge_harvest.py   # up to 10 per venue-year above an age-scaled citation threshold
```

**Paper limit:** none by default; write a number into `data/PAPER_CAP` to stop the writers at that count.

---

## 5. How content is produced (pipeline)

```
queue_backlog.json ──► Writer (Qwen) ──► Figure cropper ──► Figure-animation team ──► Qwen reviewer ──► Haiku auditor ──► hourly deploy
                        reads the PDF      verbatim captions   steps on the paper's figure  fixes + evidence   strict check + writer_feedback
```

- **Workers** are Claude Code sessions driven by a local Qwen model (vLLM on port 8100), started with `bash run_worker.sh <prompt-name>` inside the tmux session `PaperAward`. One strict auditor runs on Claude Haiku.
- **Claims:** a worker takes an item with `mkdir .claims/<key>` (atomic) and writes `DONE` or `SKIP` into `.claims/<key>/status`, so two workers never write the same paper.
- **Writing rules:** `SPEC_V2.md`, including "WRITER LESSONS FROM AUDITS", rules distilled from the auditor's `writer_feedback`.
- **Worker control:** `bash tools/workers.sh list | send N "msg" | nudge | compact 15` and `bash tools/pending_prompts.sh`.
- The model server restarts often; after it comes back, `bash tools/workers.sh nudge` wakes idle workers.

---

## 6. Database and backups

`db/paperaward.sqlite` holds every paper and foundation, normalised tables (authors, keywords, awards, figures with verbatim captions, sources, links), citation history, review status, a full-text search index and **every past version** of every item (table `versions`), so nothing is ever lost. It is filled from the JSON files by `tools/db_sync.py` (automatically and at every build). Details: [DATA.md](DATA.md).

Back up two things:
1. `bash tools/backup.sh`: site, data, DB, figures, review/audit logs (about 2 GB).
2. The PDF / text corpus (`backups/corpus-*.tar`, about 4 GB). It is kept to train a paper-analysis model later.

---

## 7. Rules that matter

- Numbers, equations and claims must come from the paper text. Figure captions are verbatim.
- `conference` holds the bare venue name (`ICLR`, `Interspeech`); the year goes only in `year`.
- Equation symbols are written in LaTeX (`\hat{d}`, not `d_hat`); beware of PDF glyph errors (`\hat{d}` extracted as "bd").
- Never put PDFs or files over 20 MB in `assets/` (Cloudflare limit 25 MiB; the build removes them).
- Never delete files in `.cache/` (training corpus).
