import json

PATH = "data/papers/nlp/svamp-naacl2021.json"

REPL = [
    ("Removing questions from SVAMP drops accuracy roughly in half again (30.8)",
     "Removing questions from SVAMP drops the best model to 30.8, about half its question-removed ASDiv-A score"),
    ("question removal halves it again;",
     "question removal drops it to 30.8, about half the question-removed ASDiv-A score;"),
]

counts = {a: 0 for a, _ in REPL}


def walk(o):
    if isinstance(o, dict):
        return {k: walk(v) for k, v in o.items()}
    if isinstance(o, list):
        return [walk(v) for v in o]
    if isinstance(o, str):
        s = o
        for a, b in REPL:
            if a in s:
                counts[a] += s.count(a)
                s = s.replace(a, b)
        return s
    return o


with open(PATH) as f:
    data = json.load(f)

data = walk(data)

for a, _ in REPL:
    assert counts[a] == 1, f"expected 1 occurrence, got {counts[a]}: {a[:60]}"

with open(PATH, "w") as f:
    json.dump(data, f, indent=2, ensure_ascii=False)
    f.write("\n")

print("OK", counts)