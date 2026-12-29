import json
d = json.load(open('data/papers/vision/giou-cvpr2019.json'))
print("=== metrics ===")
for i, m in enumerate(d.get('metrics', [])):
    print(i, repr(m))
print("=== remember ===")
for i, r in enumerate(d.get('remember', [])):
    print(i, repr(r))
print("=== discussion_questions ===")
for i, q in enumerate(d.get('discussion_questions', [])):
    print(i, repr(q))
print("=== method tail ===")
print(repr(d['method'][-400:]))
print("=== experiments ===")
print(repr(d['experiments']))
print("=== results_tables ===")
for i, t in enumerate(d.get('results_tables', [])):
    print(f"--- table {i} keys:", list(t.keys()))
    print("name:", repr(t.get('name')))
    print("caption:", repr(t.get('caption')))
    for k in ('columns', 'rows'):
        v = t.get(k)
        print(k, ":", repr(v)[:1200])