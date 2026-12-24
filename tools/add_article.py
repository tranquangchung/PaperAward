#!/usr/bin/env python3
"""Merge a markdown article + new paper_figures entries into a paper JSON.

Usage: python3 -I tools/add_article.py <paper.json> <article.md> <figs.json>
figs.json: {"figures": [{label, file, what_to_see, caption, number}], "results_tables": [...], "article_key": "article"}
Keeps existing fields; appends paper_figures entries with section="article".
"""
import json
import sys


def main():
    paper_path, article_path, figs_path = sys.argv[1:4]
    with open(paper_path) as f:
        data = json.load(f)
    with open(article_path) as f:
        article = f.read().strip()
    with open(figs_path) as f:
        meta = json.load(f)

    data["article"] = article

    existing = {e["label"] for e in data.get("paper_figures", [])}
    figs = data.setdefault("paper_figures", [])
    for fg in meta.get("figures", []):
        if fg["label"] in existing:
            continue
        figs.append({
            "file": fg["file"],
            "label": fg["label"],
            "section": "article",
            "what_to_see": fg["what_to_see"],
            "caption": fg["caption"],
        })

    if "results_tables" in meta:
        data["results_tables"] = meta["results_tables"]

    with open(paper_path, "w") as f:
        json.dump(data, f, indent=2, ensure_ascii=False)
        f.write("\n")
    print(f"updated {paper_path}: article {len(article.split())} words, {len(figs)} figures total")


if __name__ == "__main__":
    main()