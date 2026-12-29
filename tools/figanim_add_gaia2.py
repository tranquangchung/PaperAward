import json
P = "data/papers/ml/gaia2-iclr2026.json"
d = json.load(open(P))
d["figure_anim"] = {
    "figure": "assets/figs/gaia2-iclr2026/fig4-capabilities.png",
    "source": "Figure 4 of the paper",
    "steps": [
        {
            "caption": "Gaia2 organizes its benchmark around seven core agent capabilities, and each row of the table pairs a capability with an example task drawn from the environment and a short explanation of what the split measures."
        },
        {
            "caption": "The left column names the capabilities the splits cover: Execution, Search, Ambiguity, Adaptability, Time, Agent2Agent, and Noise.",
            "focus": [[0.20, 0.21, 0.30, 0.97]],
        },
        {
            "caption": "The middle column shows a concrete task for each capability, such as chaining contact updates for Execution or scheduling a daily yoga event for Ambiguity, so the abstract capability becomes a runnable scenario.",
            "focus": [[0.30, 0.21, 0.55, 0.97]],
        },
        {
            "caption": "The right column explains the point of each split: Execution and Search reward long chains of write and read actions, Ambiguity rewards asking for clarification, Adaptability rewards reacting to environmental changes, and Noise rewards robustness to tool errors and distractors.",
            "focus": [[0.56, 0.21, 0.80, 0.97]],
        },
        {
            "caption": "The Time split deserves special attention: because Gaia2 environments run asynchronously, the agent must complete tasks in due time while keeping temporal awareness, and reasoning-heavy models that are slower end up missing deadlines.",
            "focus": [[0.20, 0.57, 0.80, 0.72]],
        },
    ],
}
with open(P, "w") as f:
    f.write(json.dumps(d, indent=1, ensure_ascii=False) + "\n")
print("written")