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
import sys
from pathlib import Path

import os
ROOT = Path(os.environ.get("PA_ROOT") or Path(__file__).resolve().parent.parent).resolve()
PAPERS_DIR = ROOT / "data" / "papers"
FOUNDATIONS_DIR = ROOT / "data" / "foundations"
OUT_PATH = ROOT / "data" / "index.json"
FOUNDATIONS_OUT = ROOT / "data" / "foundations_index.json"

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


def main() -> int:
    papers = []
    skipped = 0
    seen_ids = {}  # id -> first relative path that claimed it
    # foundation id -> paper ids that reference it (for used_in).
    paper_refs = {}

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
    return build_foundations_index(paper_refs)


if __name__ == "__main__":
    sys.exit(main())