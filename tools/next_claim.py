import json, os
root = "/data/tranquangchung/workspace/My_App/PaperAward"
q = json.load(open(os.path.join(root, "data/queue_backlog.json")))
items = q["items"]
shown = 0
for it in items:
    k = it["key"]
    if os.path.isdir(os.path.join(root, ".claims", k)):
        continue
    print(k, it.get("domain"), it.get("year"), it.get("venue_hint"), "|", it.get("title_hint", "")[:60])
    shown += 1
    if shown >= 12:
        break
print("total items:", len(items))