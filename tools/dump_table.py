#!/usr/bin/env python3
"""Dump an ar5iv-cached table by figure id, e.g. python3 tools/dump_table.py 2112.10752 S4.T3"""
import re, sys

def dump(arxiv_id, table_id, maxchars=4000):
    html = open(f'/data/tranquangchung/workspace/My_App/PaperAward/.cache/html/{arxiv_id}.html',
                encoding='utf-8', errors='ignore').read()
    start = html.find(f'id="{table_id}"')
    if start < 0:
        print(f"id {table_id} not found"); return
    # find next figure/table id after start to bound the segment
    nxt = re.search(r'<figure id="[^"]+"', html[start+10:])
    end = start + 10 + nxt.start() if nxt else start + 40000
    seg = html[start:end]
    rows = re.split(r'<span id="[^"]*" class="ltx_tr">', seg)
    for i, r in enumerate(rows):
        txt = re.sub(r'<[^>]+>', ' ', r)
        txt = re.sub(r'\s+', ' ', txt).strip()
        if txt:
            print(f"[{i}] {txt[:maxchars]}")

if __name__ == '__main__':
    dump(sys.argv[1], sys.argv[2])