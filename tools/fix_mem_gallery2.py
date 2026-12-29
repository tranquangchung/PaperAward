import json

path = "data/papers/nlp/mem-gallery-acl2026.json"
s = open(path, encoding="utf-8").read()

pairs = [
    (
        "across the three backbone MLLMs",
        "across the four backbone MLLMs",
    ),
    (
        "generate role-profile backgrounds with an MLLM",
        "have human annotators summarize role-profile backgrounds",
    ),
]

for old, new in pairs:
    assert s.count(old) == 1, (old, s.count(old))
    s = s.replace(old, new)

json.loads(s)
open(path, "w", encoding="utf-8").write(s)
print("OK")