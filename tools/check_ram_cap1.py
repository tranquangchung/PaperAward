import json, re

d = json.load(open('data/papers/vision/ram-visual-attention-nips2014.json'))
src = open('.cache/1406.6247.txt').read()

def norm(s):
    s = s.replace('ﬁ','fi').replace('ﬂ','fl').replace('ﬀ','ff').replace('ﬃ','ffi').replace('ﬄ','ffl')
    s = re.sub(r'[\s\-]+', ' ', s)
    s = s.replace('×','x').replace('ρ','rho')
    return s.strip().lower()

cap = [f['caption'] for f in d['paper_figures'] if 'fig1' in f['file']][0]
pc = norm(re.sub(r'^Figure \d+:\s*', '', cap))

# find the source caption region: from "A) Glimpse Sensor" to "variable number of steps."
i = src.find('A) Glimpse Sensor')
j = src.find('variable number of steps.', i)
sc = norm(src[i:j+len('variable number of steps.')])

# longest common prefix
k = 0
while k < min(len(pc), len(sc)) and pc[k] == sc[k]:
    k += 1
print('page :', repr(pc[max(0,k-40):k+60]))
print('source:', repr(sc[max(0,k-40):k+60]))
print('page tail:', repr(pc[len(sc):][:100]) if len(pc) > len(sc) else '')