import json

path = 'data/papers/nlp/labse-acl2022.json'
with open(path) as f:
    s = f.read()

pairs = [
    # 1) prereq bullet: 84.4% is LASER's score, not LaBSE's (paper lines 208-209)
    (r"(57.3% vs 84.4% on 37 Tatoeba languages)",
     r"(57.3% on 37 Tatoeba languages vs 84.4% for LASER)"),
    # 2) takeaway 2 source: cited numbers live in Tables 2 and 5, not 1 and 4
    (r'"source": "Tables 1 and 4"',
     r'"source": "Tables 2 and 5"'),
    # 3) takeaway 3 evidence: Table 6 columns are dev/test, not STS14/15
    (r"STS14/15 Pearson 74.3/72.8 vs m-USE 83.7/82.5",
     r"STS benchmark Pearson 74.3/72.8 on dev/test vs m-USE 83.7/82.5"),
]
for old, new in pairs:
    n = s.count(old)
    assert n == 1, f'count={n} for {old!r}'
    s = s.replace(old, new)

json.loads(s)
with open(path, 'w') as f:
    f.write(s)
print('OK')