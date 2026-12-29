import json

P = "data/papers/vision/gameworld-eccv2026.json"
d = json.load(open(P))
d["figure_anim"] = {
    "figure": "assets/figs/gameworld-eccv2026/fig2_overview.png",
    "source": "Figure 2 of the paper",
    "steps": [
        {
            "caption": "The GameWorld framework for evaluating multimodal language models as playable game agents, organized into four connected parts: the agent interfaces, a browser-based sandbox environment, a library of games and tasks, and outcome-based evaluation."
        },
        {
            "caption": "On the left, multimodal language models act through two families of game agent interfaces: generalist multimodal agents can either issue semantic control commands or parse actions, while computer-use agents use computer-use control. Both are driven by control configs that bind high-level actions to concrete key presses, and both run inside a harness that provides structured templates, context memory, reasoning, and tool calling.",
            "focus": [[0.0, 0.0, 0.44, 1.0]]
        },
        {
            "caption": "In the middle and upper right, each game runs in a browser-based sandbox environment: the model's action, such as pressing the right arrow key, is delivered to the virtual game display, and the resulting screenshot comes back as the observation in a continuous action-observation loop. Environments support dynamic speed, deterministic seeds, and parallel instances for reproducible large-scale evaluation.",
            "focus": [[0.44, 0.0, 1.0, 0.48]]
        },
        {
            "caption": "The games and tasks library supplies the content: thirty-four game roles and rules plus one hundred seventy task instructions and goals. Each entry bundles a role configuration describing the game world, a task instruction such as collecting three coins, and an evaluator configuration that names which field in the game state determines the score.",
            "focus": [[0.42, 0.48, 0.70, 1.0]]
        },
        {
            "caption": "Finally, outcome-based evaluation reads the machine-readable game state continuously: a state-verifiable evaluator tracks lives, coins collected, distance, and time left, and turns them into task-oriented metrics, reporting a progress score and a success flag for every attempt instead of judging raw screenshots.",
            "focus": [[0.70, 0.52, 1.0, 1.0]]
        }
    ]
}
with open(P, "w") as f:
    f.write(json.dumps(d, indent=1, ensure_ascii=False) + "\n")
print("written")