import json, sys

path = "/root/.claude/projects/-data-tranquangchung-workspace-My-App-PaperAward/19f60941-9f3d-41c3-a303-14d89485c2ac.jsonl"
targets = sys.argv[1:]

for line in open(path, encoding="utf-8"):
    if '"Edit"' not in line:
        continue
    try:
        obj = json.loads(line)
    except Exception:
        continue
    msg = obj.get("message") or {}
    content = msg.get("content")
    if not isinstance(content, list):
        continue
    for block in content:
        if not isinstance(block, dict) or block.get("name") != "Edit":
            continue
        inp = block.get("input") or {}
        fp = inp.get("file_path", "")
        if any(t in fp for t in targets):
            old = (inp.get("old_string") or "").replace("\n", " ")[:150]
            new = (inp.get("new_string") or "").replace("\n", " ")[:150]
            print(f"=== {fp.split('/')[-1]}")
            print(f"OLD: {old}")
            print(f"NEW: {new}")