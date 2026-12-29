import io

path = "data/papers/nlp/sni-t0-emnlp2022.json"
raw = io.open(path, encoding="utf-8").read()

old = "a model trained with one encoding still scores 50.3 to 54.8 when tested with other encodings"
new = ("a model trained with the definition plus two examples scores 44.5 to 54.8 "
       "on every other encoding that includes examples, collapsing only to 12.4 on a bare task ID")

assert raw.count(old) == 1, raw.count(old)
raw = raw.replace(old, new)
assert raw.count(new) == 1

io.open(path, "w", encoding="utf-8").write(raw)
print("OK")