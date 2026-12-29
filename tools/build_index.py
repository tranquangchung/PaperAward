#!/usr/bin/env python3
"""Build data/index.json (and data/foundations_index.json).

data/index.json: one summary entry per paper (data/papers/<domain>/<id>.json)
plus its relative path, so the site loads one small JSON file on the landing
page and then fetches only the requested paper file.

data/foundations_index.json: one entry per AI Foundation
(data/foundations/<id>.json) — {id, title, group, one_liner, used_in}.
`used_in` is NOT stored in the foundation files (SPEC_FOUNDATIONS): it is
computed here from the papers whose `keywords[].foundation` or
`prerequisites_v2[].learn` equals the id.

Broken or unreadable files are skipped with a warning on stderr; parsed files
with missing/empty summary fields or a duplicate `id` also get a warning. The
script still writes an index for everything that parsed. Exit code is 0 unless
an index file itself cannot be written.
"""
import json
import re
import sys
from pathlib import Path

import os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from normalize_conference import norm as _norm_conf
ROOT = Path(os.environ.get("PA_ROOT") or Path(__file__).resolve().parent.parent).resolve()
PAPERS_DIR = ROOT / "data" / "papers"
FOUNDATIONS_DIR = ROOT / "data" / "foundations"
DATASETS_DIR = ROOT / "data" / "datasets"
OUT_PATH = ROOT / "data" / "index.json"
FOUNDATIONS_OUT = ROOT / "data" / "foundations_index.json"
DATASETS_OUT = ROOT / "data" / "datasets_index.json"
ARENAS_DIR = ROOT / "data" / "arena"
ARENAS_OUT = ROOT / "data" / "arena_index.json"

# Group order on foundations.html (SPEC_FOUNDATIONS). Unknown groups sort
# after these, alphabetically.
GROUP_ORDER = ["Core math", "NLP", "Architectures", "Training",
               "Generative", "Speech", "Metrics"]

# Fields copied verbatim into the index (everything the landing page shows).
SUMMARY_FIELDS = [
    "id", "title", "authors", "year", "conference", "venue",
    "domain", "award", "tags", "difficulty", "tldr", "verified",
    # v2: plain-language card text (optional; cards fall back to tldr).
    "one_liner",
    # v2: SPEC_V2 must_read {reason, citations, …} — drives the "Must-read"
    # badge and the "Must-read only" filter on the landing page.
    "must_read",
]

# Summary fields the landing page cannot render without; missing/empty ones
# only produce a warning (validate.py is the strict gate).
REQUIRED_SUMMARY = [
    "id", "title", "authors", "year", "domain", "conference",
    "venue", "tldr", "tags", "difficulty",
]


def foundation_refs_of(data: dict):
    """Foundation ids this paper links to: keywords[].foundation plus
    prerequisites_v2[].learn when the value is not a URL."""
    refs = set()
    keywords = data.get("keywords")
    if isinstance(keywords, list):
        for kw in keywords:
            if isinstance(kw, dict):
                fid = kw.get("foundation")
                if isinstance(fid, str) and fid.strip():
                    refs.add(fid.strip())
    prereqs = data.get("prerequisites_v2")
    if isinstance(prereqs, list):
        for pre in prereqs:
            if isinstance(pre, dict):
                learn = pre.get("learn")
                if isinstance(learn, str) and learn.strip() \
                        and not learn.strip().lower().startswith(("http://", "https://")):
                    refs.add(learn.strip())
    return refs


def group_sort_key(entry: dict):
    """Spec group order first, then title (case-insensitive)."""
    group = entry.get("group")
    order = GROUP_ORDER.index(group) if group in GROUP_ORDER else len(GROUP_ORDER)
    unknown = 0 if group in GROUP_ORDER else 1
    return (order, unknown, str(entry.get("title") or entry.get("id") or "").lower())


def build_foundations_index(paper_refs: dict) -> int:
    """Write data/foundations_index.json. paper_refs maps foundation id ->
    list of paper ids. Returns 0 on success, 1 when the file cannot be
    written (same contract as the papers index)."""
    foundations = []
    have_files = set()
    if FOUNDATIONS_DIR.is_dir():
        for path in sorted(FOUNDATIONS_DIR.glob("*.json")):
            rel = path.relative_to(ROOT)
            try:
                data = json.loads(path.read_text(encoding="utf-8"))
            except Exception as exc:  # noqa: BLE001 - report and skip
                print(f"warning: skipping {rel}: {exc}", file=sys.stderr)
                continue
            if not isinstance(data, dict):
                print(f"warning: skipping {rel}: not a JSON object", file=sys.stderr)
                continue
            fid = data.get("id")
            if not isinstance(fid, str) or not fid:
                print(f"warning: {rel}: unusable 'id'; foundations.html cannot "
                      "link to this file", file=sys.stderr)
                continue
            have_files.add(fid)
            foundations.append({
                "id": fid,
                "title": data.get("title"),
                "group": data.get("group"),
                "one_liner": data.get("one_liner"),
                "used_in": sorted(set(paper_refs.get(fid, []))),
            })
    else:
        print(f"warning: {FOUNDATIONS_DIR} does not exist; writing an empty "
              "foundations index", file=sys.stderr)

    # Papers may link to foundation ids whose file is not written yet
    # (validate.py reports this too) — surface it here so the gap is visible.
    for fid in sorted(paper_refs):
        if fid not in have_files:
            papers = ", ".join(paper_refs[fid])
            print(f"warning: foundation '{fid}' is linked by paper(s) [{papers}] "
                  f"but {FOUNDATIONS_DIR.relative_to(ROOT)}/{fid}.json does not "
                  "exist yet", file=sys.stderr)

    foundations.sort(key=group_sort_key)
    out = {"count": len(foundations), "foundations": foundations}
    try:
        FOUNDATIONS_OUT.write_text(
            json.dumps(out, indent=2, ensure_ascii=False) + "\n",
            encoding="utf-8")
    except OSError as exc:
        print(f"error: cannot write {FOUNDATIONS_OUT}: {exc}", file=sys.stderr)
        return 1
    print(f"wrote {FOUNDATIONS_OUT.relative_to(ROOT)}: {len(foundations)} "
          "foundation(s)")
    return 0


DATASET_GROUP_DISPLAY = {"speech": "Speech", "nlp": "NLP", "vision": "Vision",
                         "ml": "ML"}
DATASET_GROUPS = ["Speech", "NLP", "Vision", "ML"]


def normalize_dataset_group(raw) -> str:
    """Case-insensitive group normalization; unknown groups keep raw string."""
    if not isinstance(raw, str) or not raw.strip():
        return "Other"
    return DATASET_GROUP_DISPLAY.get(raw.strip().lower(), raw.strip())


def dataset_group_sort_key(entry: dict):
    group = entry.get("group")
    order = DATASET_GROUPS.index(group) if group in DATASET_GROUPS else len(DATASET_GROUPS)
    unknown = 0 if group in DATASET_GROUPS else 1
    return (order, unknown, str(entry.get("title") or entry.get("id") or "").lower())


def paper_dataset_text(data: dict) -> str:
    """Text searched for dataset aliases: results_tables, method, story,
    keywords (label strings), and paper_figures captions."""
    parts = []
    for field in ("results_tables", "method", "story"):
        value = data.get(field)
        if isinstance(value, str):
            parts.append(value)
    keywords = data.get("keywords")
    if isinstance(keywords, list):
        for kw in keywords:
            if isinstance(kw, dict):
                for sub in ("label", "text", "term"):
                    v = kw.get(sub)
                    if isinstance(v, str):
                        parts.append(v)
            elif isinstance(kw, str):
                parts.append(kw)
    figures = data.get("paper_figures")
    if isinstance(figures, list):
        for fig in figures:
            if isinstance(fig, dict):
                cap = fig.get("caption")
                if isinstance(cap, str):
                    parts.append(cap)
    return "\n".join(parts)


def build_datasets_index(paper_texts: list) -> int:
    """Write data/datasets_index.json. paper_texts is a list of
    (paper_id, year, searchable_text) tuples. used_in lists paper ids whose
    text contains any dataset alias as a whole word (case-sensitive),
    sorted by year descending. Returns 0 on success, 1 on write failure."""
    datasets = []
    if DATASETS_DIR.is_dir():
        for path in sorted(DATASETS_DIR.glob("*.json")):
            rel = path.relative_to(ROOT)
            try:
                data = json.loads(path.read_text(encoding="utf-8"))
            except Exception as exc:  # noqa: BLE001 - report and skip
                print(f"warning: skipping {rel}: {exc}", file=sys.stderr)
                continue
            if not isinstance(data, dict):
                print(f"warning: skipping {rel}: not a JSON object", file=sys.stderr)
                continue
            did = data.get("id")
            if not isinstance(did, str) or not did:
                print(f"warning: {rel}: unusable 'id'; datasets.html cannot "
                      "link to this file", file=sys.stderr)
                continue
            aliases = [a for a in data.get("aliases") or []
                       if isinstance(a, str) and a.strip()]
            patterns = [re.compile(r"\b" + re.escape(a.strip()) + r"\b")
                        for a in aliases]
            used_in = []
            for pid, year, text in paper_texts:
                if any(p.search(text) for p in patterns):
                    used_in.append((-(year or 0), pid))
            used_in.sort()
            datasets.append({
                "id": did,
                "title": data.get("title"),
                "group": normalize_dataset_group(data.get("group")),
                "one_liner": data.get("one_liner"),
                "task": (data.get("facts") or {}).get("task")
                        if isinstance(data.get("facts"), dict) else None,
                "used_in": [pid for _, pid in used_in],
            })
    else:
        print(f"warning: {DATASETS_DIR} does not exist; writing an empty "
              "datasets index", file=sys.stderr)

    datasets.sort(key=dataset_group_sort_key)
    out = {"count": len(datasets), "datasets": datasets}
    try:
        DATASETS_OUT.write_text(
            json.dumps(out, indent=2, ensure_ascii=False) + "\n",
            encoding="utf-8")
    except OSError as exc:
        print(f"error: cannot write {DATASETS_OUT}: {exc}", file=sys.stderr)
        return 1
    print(f"wrote {DATASETS_OUT.relative_to(ROOT)}: {len(datasets)} "
          "dataset(s)")
    return 0


def build_arena_index() -> int:
    """Write data/arena_index.json: one summary row per arena board."""
    boards = []
    if ARENAS_DIR.is_dir():
        for path in sorted(ARENAS_DIR.glob("*.json")):
            try:
                data = json.loads(path.read_text(encoding="utf-8"))
            except (OSError, json.JSONDecodeError) as exc:
                print(f"warning: skipping {path.name}: {exc}",
                      file=sys.stderr)
                continue
            if not isinstance(data, dict):
                print(f"warning: skipping {path.name}: not an object",
                      file=sys.stderr)
                continue
            entries = data.get("entries")
            entries = entries if isinstance(entries, list) else []
            better = data.get("better")
            best = None
            for e in entries:
                if not isinstance(e, dict):
                    continue
                v = e.get("value")
                if isinstance(v, bool) or not isinstance(v, (int, float)):
                    continue
                if best is None:
                    best = e
                elif (v < best["value"]) if better == "lower" else (v > best["value"]):
                    best = e
            best_summary = None
            if best is not None:
                best_summary = {"value": best.get("value"),
                                "system": best.get("system"),
                                "year": best.get("year")}
            boards.append({
                "id": data.get("id") or path.stem,
                "title": data.get("title"),
                "domain": data.get("domain"),
                "metric": data.get("metric"),
                "better": better,
                "best": best_summary,
                "n": len(entries),
                "_group": normalize_dataset_group(str(data.get("domain") or "")),
                "_sort": str(data.get("title") or data.get("id") or path.stem).lower(),
            })
    else:
        print(f"warning: {ARENAS_DIR} does not exist; writing an empty index",
              file=sys.stderr)
    for b in boards:
        g = b.pop("_group")
        b["_group_key"] = (DATASET_GROUPS.index(g) if g in DATASET_GROUPS
                           else len(DATASET_GROUPS))
    boards.sort(key=lambda b: (b.pop("_group_key"), b.pop("_sort")))
    try:
        ARENAS_OUT.parent.mkdir(parents=True, exist_ok=True)
        ARENAS_OUT.write_text(json.dumps(boards, indent=2,
                                         ensure_ascii=False) + "\n",
                              encoding="utf-8")
    except OSError as exc:
        print(f"error: cannot write {ARENAS_OUT}: {exc}", file=sys.stderr)
        return 1
    print(f"wrote {ARENAS_OUT.relative_to(ROOT)}: {len(boards)} board(s)")
    return 0


def main() -> int:
    papers = []
    skipped = 0
    seen_ids = {}  # id -> first relative path that claimed it
    # foundation id -> paper ids that reference it (for used_in).
    paper_refs = {}
    # (paper_id, year, searchable_text) for the datasets index.
    paper_texts = []

    if PAPERS_DIR.is_dir():
        for path in sorted(PAPERS_DIR.glob("*/*.json")):
            rel = path.relative_to(ROOT)
            try:
                data = json.loads(path.read_text(encoding="utf-8"))
            except Exception as exc:  # noqa: BLE001 - report and skip
                print(f"warning: skipping {rel}: {exc}", file=sys.stderr)
                skipped += 1
                continue
            if not isinstance(data, dict):
                print(f"warning: skipping {rel}: not a JSON object", file=sys.stderr)
                skipped += 1
                continue
            entry = {field: data.get(field) for field in SUMMARY_FIELDS}
            entry["path"] = str(rel).replace("\\", "/")
            # Conference filter = bare venue name, never "Interspeech 2023"
            entry["conference"] = _norm_conf(entry.get("conference")) or _norm_conf(data.get("venue"))
            if isinstance(data.get("citations"), dict):
                entry["citations"] = data["citations"].get("count")
            for field in REQUIRED_SUMMARY:
                if entry.get(field) in (None, "", []):
                    print(f"warning: {rel}: field '{field}' is missing or empty; "
                          "the card may render blank", file=sys.stderr)
            pid = entry.get("id")
            if not isinstance(pid, str) or not pid:
                print(f"warning: {rel}: unusable 'id'; the site cannot link to "
                      "this paper", file=sys.stderr)
            elif pid in seen_ids:
                print(f"warning: duplicate id '{pid}' in {rel} (already used by "
                      f"{seen_ids[pid]}); paper.html lookups resolve to the "
                      "first entry", file=sys.stderr)
            else:
                seen_ids[pid] = str(rel)
            papers.append(entry)
            # Record foundation references for the foundations index. The
            # paper's own id wins; fall back to the file name.
            ref_pid = pid if isinstance(pid, str) and pid else path.stem
            for fid in foundation_refs_of(data):
                paper_refs.setdefault(fid, []).append(ref_pid)
            paper_texts.append(
                (ref_pid, data.get("year"), paper_dataset_text(data)))
    else:
        print(f"warning: {PAPERS_DIR} does not exist; writing an empty index",
              file=sys.stderr)

    papers.sort(key=lambda p: (-(p.get("year") or 0), str(p.get("title") or "")))
    out = {"count": len(papers), "papers": papers}

    OUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    try:
        OUT_PATH.write_text(json.dumps(out, indent=2, ensure_ascii=False) + "\n",
                            encoding="utf-8")
    except OSError as exc:
        print(f"error: cannot write {OUT_PATH}: {exc}", file=sys.stderr)
        return 1

    print(f"wrote {OUT_PATH.relative_to(ROOT)}: {len(papers)} paper(s)"
          + (f", {skipped} skipped" if skipped else ""))
    rc = build_foundations_index(paper_refs)
    ds_rc = build_datasets_index(paper_texts)
    ar_rc = build_arena_index()
    return rc or ds_rc or ar_rc


if __name__ == "__main__":
    sys.exit(main())