import json

path = "data/papers/nlp/hnl3417.json"
anim = {
    "figure": "assets/figs/hnl3417/fig-overview.png",
    "source": "Figure 1 of the paper",
    "steps": [
        {
            "caption": "The K-RagRec pipeline has five parts: semantic indexing of item knowledge graphs, a popularity selective retrieval policy, sub-graph retrieval, sub-graph re-ranking, and knowledge-augmented recommendation.",
            "focus": [],
        },
        {
            "caption": "Item knowledge graphs feed a frozen sentence encoder and hop-by-hop graph layers, producing embedding vectors stored in the knowledge vector database.",
            "focus": [[0.045, 0.135, 0.265, 0.475], [0.265, 0.135, 0.52, 0.46]],
        },
        {
            "caption": "The popularity selective retrieval policy scores the user's historical movies and keeps the popular ones, marked RET, as retrieval queries.",
            "focus": [[0.03, 0.50, 0.52, 0.635]],
        },
        {
            "caption": "Each selected query is encoded by a language model, and the top-K most similar sub-graphs are retrieved for it.",
            "focus": [[0.03, 0.645, 0.52, 0.80], [0.03, 0.80, 0.52, 0.99]],
        },
        {
            "caption": "Retrieved sub-graphs are then re-ranked by the similarity between the query and each sub-graph embedding, keeping only the best matches.",
            "focus": [[0.535, 0.06, 0.99, 0.50]],
        },
        {
            "caption": "The best sub-graphs are encoded by a GNN and projected into soft prompt tokens injected into the frozen LLM, which writes the final recommendation.",
            "focus": [[0.535, 0.515, 0.99, 0.985]],
        },
    ],
}

s = open(path).read()
assert '"figure_anim"' not in s, "figure_anim already present"
assert s.rstrip().endswith("}")
body = json.dumps(anim, indent=1)
body = "\n".join(" " + ln for ln in body.split("\n"))
head = s.rstrip()[: s.rstrip().rfind("}")]
out = head + ',\n "figure_anim": ' + body + "\n}\n"
json.loads(out)
open(path, "w").write(out)
print("inserted, steps:", len(anim["steps"]))