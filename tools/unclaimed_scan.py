import json, os, glob

papers = sorted(glob.glob('data/papers/*/*.json'))
out = []
for p in papers:
    pid = os.path.basename(p)[:-5]
    if os.path.isdir(f'.claims/review-{pid}'):
        continue
    if os.path.exists(f'data/reviews_claude/{pid}.json'):
        continue
    out.append(p)
for p in out[:40]:
    print(p)
print('TOTAL', len(out))