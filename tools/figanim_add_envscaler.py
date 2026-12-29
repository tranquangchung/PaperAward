import json

P = "data/papers/nlp/envscaler-acl2026.json"
d = json.load(open(P))
d["figure_anim"] = {
    "figure": "assets/figs/envscaler-acl2026/fig2.png",
    "source": "Figure 2 of the paper",
    "steps": [
        {
            "caption": "EnvScaler scales up environment creation for agent training with two stages: SkelBuilder supplies the structure, ScenGenerator supplies the content, and both feed a growing pool of executable environments."
        },
        {
            "caption": "SkelBuilder mines an environment theme, builds an executable environment around it, and assesses the quality of what it produced - giving the pipeline its structural backbone.",
            "focus": [[0.03, 0.13, 0.53, 0.80]]
        },
        {
            "caption": "ScenGenerator then populates each skeleton: it generates state data, designs tasks on top of it, and writes reward functions so performance can be measured automatically.",
            "focus": [[0.56, 0.15, 1.0, 0.82]]
        },
        {
            "caption": "The finished environments land in a shared pool - each one combining structure from the skeleton stage with content from the scenario stage - ready to train and evaluate agents at scale.",
            "focus": [[0.28, 0.55, 0.72, 1.0]]
        }
    ]
}
with open(P, "w") as f:
    f.write(json.dumps(d, indent=1, ensure_ascii=False) + "\n")
print("written")