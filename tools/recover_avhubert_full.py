import json

PATH = "/root/.claude/projects/-data-tranquangchung-workspace-My-App-PaperAward/57389108-ef89-4570-a873-21547b3ba50e.jsonl"
TARGET = "data/papers/speech/avhubert-iclr2022.json"

with open(PATH, encoding="utf-8", errors="replace") as f:
    for ln, line in enumerate(f, 1):
        if ln < 46790 or ln > 47120:
            continue
        try:
            obj = json.loads(line)
        except Exception:
            continue
        typ = obj.get("type")
        msg = obj.get("message") or {}
        content = msg.get("content")
        if isinstance(content, str):
            if "avhubert" in content.lower() or (typ == "user" and len(content) < 400):
                print(f"=== line {ln} {typ} (str) ===")
                print(content[:800])
                print()
            continue
        if not isinstance(content, list):
            continue
        for block in content:
            if not isinstance(block, dict):
                continue
            bt = block.get("type")
            if bt == "text" and (typ == "assistant"):
                t = block.get("text", "")
                if t.strip():
                    print(f"=== line {ln} assistant text ===")
                    print(t[:1200])
                    print()
            elif bt == "tool_use":
                inp = block.get("input") or {}
                s = json.dumps(inp)
                if "avhubert" in s and block.get("name") not in ("Read", "Grep", "Bash"):
                    print(f"=== line {ln} tool_use {block.get('name')} ===")
                    if block.get("name") == "Edit":
                        print("OLD:", inp.get("old_string", "")[:400])
                        print("NEW:", inp.get("new_string", "")[:400])
                    else:
                        print(s[:600])
                    print()