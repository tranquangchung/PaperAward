import json

P = 'data/papers/vision/vitpose-neurips2022.json'
END = {
    'Figure 1:': 'number of model parameters.',
    'Figure 2:': 'The decoders for multiple datasets.',
    'Figure 3:': 'test images from the MS COCO dataset.',
    'Figure 6:': 'from the MPII dataset.',
}
lines = open(P).read().split('\n')
n = 0
for i, l in enumerate(lines):
    if '"caption": "' not in l or not l.rstrip().endswith('"'):
        continue
    for pref, end in END.items():
        if pref in l:
            j = l.find(end)
            if j >= 0:
                lines[i] = l[:j + len(end)] + '"'
                n += 1
            break
open(P, 'w').write('\n'.join(lines))
json.load(open(P))
print('trimmed', n)