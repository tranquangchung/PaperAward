import json, re

d = json.load(open('data/papers/vision/enhancenet-iccv2017.json'))
txt = open('.cache/1612.07919.txt', errors='ignore').read()
flat = re.sub(r'[\s\-]+', ' ', txt)
flat_l = flat.lower()

def walk(o):
    if isinstance(o, str):
        yield o
    elif isinstance(o, dict):
        for v in o.values():
            yield from walk(v)
    elif isinstance(o, list):
        for v in o:
            yield from walk(v)

# collect numeric tokens from key prose fields
fields = ['method', 'experiments', 'results_tables', 'results_takeaways',
          'remember', 'idea_in_5', 'problem', 'impact', 'why_it_matters',
          'limitations', 'glossary', 'key_equations', 'metrics']
nums = set()
for f in fields:
    for s in walk(d.get(f)):
        for m in re.finditer(r'\d[\d,\.]*', s):
            tok = m.group(0).strip('.,')
            if len(tok) >= 2 and not tok.startswith('0.'):
                nums.add(tok)
            elif len(tok) >= 3:
                nums.add(tok)
missing = []
for tok in sorted(nums):
    if tok.lower() not in flat_l and tok.replace(',', '') not in flat_l.replace(',', ''):
        missing.append(tok)
print('total nums:', len(nums))
print('MISSING:', missing)