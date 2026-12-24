#!/usr/bin/env python3
"""Merge a SPEC_V2 snippet into a paper JSON.

Usage: python3 tools/apply_v2.py <paper.json> <snippet.json>

Keeps every v1 field. Rebuilds the file with v1 fields in their original
order, then v2 fields in the gold-sample order (wav2vec2-neurips2020.json).
"""
import json
import sys

GOLD_ORDER = [
    "one_liner", "keywords", "time_to_read", "read_first", "read_next",
    "diagram", "animation", "idea_in_5", "analogy", "toy_example",
    "walkthrough", "pseudocode", "results_table", "metrics",
    "results_takeaways", "remember", "self_check", "prerequisites_v2",
]


def main(paper_path: str, snippet_path: str) -> None:
    with open(paper_path, encoding="utf-8") as f:
        paper = json.load(f)
    with open(snippet_path, encoding="utf-8") as f:
        snip = json.load(f)

    # keep the paper's original field order; overwrite values from the snippet
    merged = {k: snip.get(k, v) for k, v in paper.items()}
    # append brand-new snippet keys, v2 fields first in gold order
    for key in GOLD_ORDER:
        if key in snip and key not in merged:
            merged[key] = snip[key]
    for key, val in snip.items():
        if key not in merged:
            merged[key] = val

    with open(paper_path, "w", encoding="utf-8") as f:
        f.write(json.dumps(merged, indent=2, ensure_ascii=False) + "\n")
    print(f"merged {len(snip)} fields into {paper_path}")


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])