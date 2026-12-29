# Adding new papers to PaperAward

Workers write papers from `data/queue_backlog.json` (claimed one at a time with `tools/claim_next.sh`).
No paper limit (owner, 2026-12-26). Creating `data/PAPER_CAP` with a number would stop the writers at that many papers.

## 1. A few specific papers (most common)
    python3 tools/add_paper.py "Attention Is All You Need"
    python3 tools/add_paper.py 2306.15687 --domain speech --note "owner request"
    python3 tools/add_paper.py --file my_list.txt          # one title or arXiv id per line
Duplicates (already on the site or queued) are skipped. Manual items go to the front of the queue.

## 2. A new conference year (e.g. after ICLR 2027 / Interspeech 2027 is published)
    python3 tools/harvest_s2.py       # Semantic Scholar, top-cited per venue-year; only fetches missing venue-years
    python3 tools/merge_harvest.py    # adds up to 10 per venue-year above an age-scaled citation threshold
To refresh a recent year (citations grow), delete its file in `.cache/harvest/` first, then run both commands.
Thresholds: 60 citations per year of age, max 600 (2025: 60, 2023: 180, 2020+older: 360-600). Edit `thr` in tools/merge_harvest.py.
Venues: edit `VENUES` in tools/harvest_s2.py (speech: Interspeech, ICASSP, TASLP; nlp: ACL, EMNLP, NAACL, TACL; vision: CVPR, ICCV, ECCV; ml: NeurIPS, ICML, ICLR).

## 3. Awards and Test-of-Time
Add to `data/test_of_time.json` (or an award line in the paper JSON) only from the conference's official award page.

## After adding
Writers pick items up automatically (if the cap allows). Then: figure team -> figure animation team -> Qwen review -> Haiku audit.
The hourly deploy publishes new pages. Check progress with `bash tools/workers.sh list`.
