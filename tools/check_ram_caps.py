import json, re

d = json.load(open('data/papers/vision/ram-visual-attention-nips2014.json'))
src = open('.cache/1406.6247.txt').read()

def norm(s):
    s = s.replace('ﬁ','fi').replace('ﬂ','fl').replace('ﬀ','ff').replace('ﬃ','ffi').replace('ﬄ','ffl')
    s = re.sub(r'[\s\-]+', ' ', s)
    s = s.replace('×','x').replace('ρ','rho')
    return s.strip().lower()

ns = norm(src)

for f in d['paper_figures']:
    cap = f['caption']
    # strip leading "Figure N:" from both
    pc = norm(re.sub(r'^Figure \d+:\s*', '', cap))
    m = re.search(r'Figure \d+: (.+?)(?:\ninformation only|\nExamples of the learned|\nExamples of test|The location network)', src.replace('ﬁ','fi').replace('ﬂ','fl'), re.S)
    print(f['file'], '-> caption len', len(cap))
    # find the source caption: locate "Figure N: A)"/"Figure N: Examples" and take until blank-ish end
    idx = src.find(f['caption'].split(':')[0].split(' ')[0])
    # simpler: search normalized src for normalized caption prefix of 60 chars
    print('  head match:', pc[:60] in ns)
    print('  tail match:', pc[-60:] in ns)
    print('  FULL match:', pc in ns)