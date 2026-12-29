import json, sys

PATH = "/root/.claude/projects/-data-tranquangchung-workspace-My-App-PaperAward/57389108-ef89-4570-a873-21547b3ba50e.jsonl"
TARGET = "data/papers/speech/avhubert-iclr2022.json"

edits = []
with open(PATH, encoding="utf-8", errors="replace") as f:
    for ln, line in enumerate(f, 1):
        if "avhubert" not in line:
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
            if not isinstance(block, dict):
                continue
            if block.get("type") != "tool_use":
                continue
            name = block.get("name")
            inp = block.get("input") or {}
            fp = inp.get("file_path") or ""
            if TARGET in str(fp):
                if name == "Edit":
                    edits.append((ln, "Edit", inp.get("old_string", ""), inp.get("new_string", "")))
                elif name == "Write":
                    edits.append((ln, "Write", "", inp.get("content", "")[:400]))
                elif name == "NotebookEdit":
                    edits.append((ln, "NotebookEdit", str(inp)[:200], ""))

print(f"total edits targeting avhubert json: {len(edits)}")
for i, (ln, kind, old, new) in enumerate(edits, 1):
    print(f"\n=== [{i}] line {ln} {kind} ===")
    if old:
        print("--- OLD (first 600 chars) ---")
        print(old[:600])
    if new:
        print("--- NEW (first 600 chars) ---")
        print(new[:600])