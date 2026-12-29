#!/usr/bin/env python3
"""Pick + claim the next paper for an independent ROUND-2 review.
Candidates: has a round-1 review (data/reviews_claude) but no Haiku audit and no round-2 review.
Claims atomically with mkdir .claims/review2-<id>. Prints the paper JSON path, or NONE."""
import glob, os, random, time
done1 = {os.path.basename(p)[:-5] for p in glob.glob('data/reviews_claude/*.json')}
skip = {os.path.basename(p)[:-5] for p in glob.glob('data/audits/*.json') + glob.glob('data/reviews_round2/*.json')}
papers = glob.glob('data/papers/*/*.json'); random.shuffle(papers)
for f in papers:
    i = os.path.basename(f)[:-5]
    if i not in done1 or i in skip: continue
    if time.time() - os.path.getmtime(f) < 1800: continue  # someone edited it in the last 30 min
    if os.path.isdir('.claims/audit-' + i): continue        # Haiku is on it
    try: os.mkdir('.claims/review2-' + i)
    except FileExistsError: continue
    print(f); break
else: print('NONE')
