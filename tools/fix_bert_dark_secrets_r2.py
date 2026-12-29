import json

P = 'data/papers/nlp/bert-dark-secrets-emnlp2019.json'
d = json.load(open(P))

fixes = [
    ("Scores rise on\\nall tasks", "Most heads: removal\\nhelps, a few drop"),
    ('"Acc (corr)"', None),  # handled below
]

count = 0

def walk(o):
    global count
    if isinstance(o, str):
        return o
    if isinstance(o, list):
        return [walk(x) for x in o]
    if isinstance(o, dict):
        return {k: walk(v) for k, v in o.items()}
    return o

def replace_once(old, new):
    global count
    hits = []
    def rec(o, path):
        if isinstance(o, str):
            if old in o:
                hits.append(path)
        elif isinstance(o, list):
            for i, x in enumerate(o):
                rec(x, path + [i])
        elif isinstance(o, dict):
            for k, v in o.items():
                rec(v, path + [k])
    rec(d, [])
    assert len(hits) == 1, (old, hits)
    i = hits[0][:-1]
    if isinstance(d, list):
        pass
    node = d
    for k in hits[0][:-1]:
        node = node[k]
    node[hits[0][-1]] = node[hits[0][-1]].replace(old, new)
    count += 1

replace_once("Scores rise on\\nall tasks", "Most heads: removal\\nhelps, a few drop")
replace_once("Acc (corr)", "Corr.")

json.dump(d, open(P, 'w'), indent=2, ensure_ascii=False)
open(P, 'a').write('\n')
json.load(open(P))
print('fixes applied:', count)