import json

PATH = "/root/.claude/projects/-data-tranquangchung-workspace-My-App-PaperAward/57389108-ef89-4570-a873-21547b3ba50e.jsonl"

# print assistant text blocks between transcript lines 46900 and 47100 mentioning avhubert / fix
with open(PATH, encoding="utf-8", errors="replace") as f:
    for ln, line in enumerate(f, 1):
        if ln < 46700 or ln > 47120:
            continue
        if "avhubert" not in line.lower() and "fix" not in line.lower():
            continue
        try:
            obj = json.loads(line)
        except Exception:
            continue
        if obj.get("type") != "assistant":
            continue
        msg = obj.get("message") or {}
        for block in msg.get("content") or []:
            if isinstance(block, dict) and block.get("type") == "text":
                t = block.get("text", "")
                if "avhubert" in t.lower():
                    print(f"=== line {ln} assistant text ===")
                    print(t[:1500])
                    print()