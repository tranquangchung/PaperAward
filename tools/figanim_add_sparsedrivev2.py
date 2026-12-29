import json
P = "data/papers/vision/sparse-drivev2-eccv2026.json"
d = json.load(open(P))
d["figure_anim"] = {
    "figure": "assets/figs/sparse-drivev2-eccv2026/fig1.png",
    "source": "Figure 1 of the paper",
    "steps": [
        {
            "caption": "SparseDriveV2 factorizes driving trajectories into a geometric path and a velocity profile, builds scalable vocabularies for both from expert demonstrations, and scores candidates in two stages — a coarse factorized pass followed by a fine-grained joint pass."
        },
        {
            "caption": "On the left, a coupled spatiotemporal trajectory (panel a) is factorized (panel b) into a geometric path sampled at fixed spatial intervals and a velocity profile over time; reconstructing (panel c) interpolates the velocity along the path to recover the full trajectory.",
            "focus": [[0.0, 0.02, 0.31, 1.0]],
        },
        {
            "caption": "Vocabulary construction (panel d) extracts and clusters paths and velocities from demonstration trajectories, yielding a path vocabulary and a velocity vocabulary whose combinations form the trajectory vocabulary the model can express.",
            "focus": [[0.32, 0.0, 1.0, 0.41]],
        },
        {
            "caption": "In coarse factorized scoring (panels e and f), sensor observations and ego status are encoded into scene features; path anchors and velocity anchors are embedded, interact with the scene features separately, and are scored independently to keep the top candidates.",
            "focus": [[0.32, 0.41, 1.0, 0.78]],
        },
        {
            "caption": "Fine-grained trajectory scoring (panel g) composes trajectory anchors from the surviving path and velocity anchors, re-conditions them on the scene features, and applies a joint trajectory scorer to make the final decision.",
            "focus": [[0.32, 0.78, 1.0, 1.0]],
        },
    ],
}
with open(P, "w") as f:
    f.write(json.dumps(d, indent=1, ensure_ascii=False) + "\n")
print("written")