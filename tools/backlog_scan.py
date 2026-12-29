#!/usr/bin/env python3
"""Scan queue_backlog.json for items not yet claimed or covered by a paper.

Prints up to N unprocessed backlog items in file order. An item counts as
processed when (a) .claims/<key> exists with a non-empty status, or (b) some
paper JSON carries the item's arxiv id, or (c) its title_hint (normalized)
matches an existing paper's title.
"""
import json
import os
import re
import sys
import glob

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def norm(s):
    return re.sub(r'[^a-z0-9]+', '', (s or '').lower())


def main():
    n = int(sys.argv[1]) if len(sys.argv) > 1 else 15
    q = json.load(open(os.path.join(ROOT, 'data/queue_backlog.json')))
    items = q if isinstance(q, list) else q.get('items', q)

    # titles + arxiv ids of existing papers
    titles, arxids = set(), set()
    for f in glob.glob(os.path.join(ROOT, 'data/papers/*/*.json')):
        try:
            d = json.load(open(f))
        except Exception:
            continue
        titles.add(norm(d.get('title')))
        if d.get('arxiv_id'):
            arxids.add(d['arxiv_id'])

    shown = 0
    for it in items:
        if not isinstance(it, dict):
            continue
        key = it.get('key')
        if not key:
            continue
        status_path = os.path.join(ROOT, '.claims', key, 'status')
        try:
            if os.path.getsize(status_path) > 0:
                continue
        except OSError:
            pass
        ax = it.get('arxiv')
        if ax and norm(ax) in {norm(a) for a in arxids}:
            continue
        if norm(it.get('title_hint')) in titles:
            continue
        print(json.dumps(it))
        shown += 1
        if shown >= n:
            break
    if shown == 0:
        print('(no unprocessed items found)')


if __name__ == '__main__':
    main()