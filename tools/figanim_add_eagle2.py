import json

P = "data/papers/nlp/eagle2-emnlp2024.json"
with open(P) as f:
    d = json.load(f)

d["figure_anim"] = {
    "figure": "assets/figs/eagle2-emnlp2024/fig4.png",
    "source": "Figure 4 of the paper",
    "steps": [
        {
            "caption": "EAGLE (left) and EAGLE-2 (right) draft trees for two queries: the harder '10+2' and the more certain '10+2='. EAGLE uses one fixed tree shape for every context; EAGLE-2 adapts the tree to how confident the draft model is."
        },
        {
            "caption": "First the EAGLE side. Each query gets the same static draft tree: two candidate next tokens for '10+2', and two candidates for '10+2=' as well, regardless of how predictable the continuation is.",
            "focus": [[0.0, 0.0, 0.48, 1.0]]
        },
        {
            "caption": "Now the EAGLE-2 side. For the uncertain query '10+2' the tree still branches into two candidates, but for '10+2=' — where the next tokens are almost certain — the tree collapses to a single chain 1 -> 2, spending no draft budget on branches that would be rejected.",
            "focus": [[0.52, 0.0, 1.0, 1.0]]
        },
        {
            "caption": "Zoom in on the certain query '10+2='. Under EAGLE both drafts are explored in a fixed fan; under EAGLE-2 confidence-based expansion keeps only the high-probability path, which is where the extra speedup over EAGLE comes from.",
            "focus": [[0.24, 0.2, 0.52, 0.95], [0.72, 0.2, 1.0, 1.0]]
        },
        {
            "caption": "The uncertain query '10+2' looks the same on both sides — branching is exactly where the draft model is unsure, and EAGLE-2 preserves those candidates. The whole difference between the methods lives in how each handles certainty.",
            "focus": [[0.0, 0.2, 0.24, 0.95], [0.51, 0.2, 0.75, 0.95]]
        }
    ]
}

with open(P, "w") as f:
    f.write(json.dumps(d, indent=1, ensure_ascii=False) + "\n")
print("written")