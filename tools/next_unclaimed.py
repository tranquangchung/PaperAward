import json, os

with open("data/queue_backlog.json") as f:
    items = json.load(f)

for it in items:
    key = it.get("key")
    if not key:
        continue
    if not os.path.isdir(os.path.join(".claims", key)):
        print(json.dumps(it, ensure_ascii=False))
        break
else:
    print("ALL CLAIMED")