import json

PATH = 'data/papers/nlp/simclass-naacl2025.json'

with open(PATH) as f:
    d = json.load(f)

def rep(container, key, old, new):
    v = container[key]
    assert isinstance(v, str), f'{key} is not a string'
    n = v.count(old)
    assert n == 1, f'{key}: found {n} matches for {old[:60]!r}'
    container[key] = v.replace(old, new)
    print('OK', key)

# Fix 1: priority overclaim — paper claims only "a novel multi-agent classroom framework"
rep(d, 'why_it_matters',
    'SimClass is the first to run such a classroom with 400+ real users and quantify',
    'SimClass runs such a classroom with 400+ real users and quantify')

# Fix 2: priority overclaim — "among the first" unsupported
rep(d, 'impact',
    'SimClass was among the first multi-agent classroom simulations with real users at scale, and its open system (THU-MAIC/SimClass) plus released interaction-analysis pipeline gave education-technology researchers a working reference for LLM-staffed classrooms.',
    "SimClass's open system (THU-MAIC/SimClass) plus released interaction-analysis pipeline gave education-technology researchers a working reference for LLM-staffed classrooms with real users at scale.")

# Fix 3: unverifiable historical claim — paper makes no claim about systems that followed
rep(d, 'impact',
    'and its finding that peer agents drive student participation shaped the wave of persona-diverse LLM classroom systems that followed.',
    'and its finding that peer agents drive student participation is a useful datapoint for designing persona-diverse LLM classroom systems.')

with open(PATH, 'w') as f:
    json.dump(d, f, indent=2, ensure_ascii=False)
    f.write('\n')

with open(PATH) as f:
    d2 = json.load(f)
assert 'is the first to run' not in d2['why_it_matters']
assert 'among the first' not in d2['impact']
assert 'shaped the wave' not in d2['impact']
print('ALL FIXED')