import json

P = "data/papers/vision/palm-cvpr2026.json"
d = json.load(open(P))

d["figure_anim"] = {
    "figure": "assets/figs/palm-cvpr2026/fig-arch.png",
    "source": "Figure 1 of the paper",
    "steps": [
        {"caption": "PALM overview: a language-model backbone turns observations, robot state, and an instruction into progress-aware affordance predictions and robot actions."},
        {"caption": "Inputs on the left — the camera observation, the robot state, and the language instruction — are embedded by frozen multi-modal encoders that feed the LLM.",
         "focus": [[0.0, 0.0, 0.24, 1.0]]},
        {"caption": "On top of the LLM, two sets of trainable learnable queries are attached: affordance queries for grasping guidance and action-progress queries that track task advancement.",
         "focus": [[0.26, 0.48, 0.62, 1.0]]},
        {"caption": "The affordance queries decode four complementary predictions — a global grasp map, a local grasp map, a spatial arrow for where to move, and a dynamic map of scene change — shown as image overlays.",
         "focus": [[0.23, 0.0, 0.48, 0.55]]},
        {"caption": "A diffusion transformer consumes these affordance predictions and generates the action-progress signal that steers the robot arm.",
         "focus": [[0.47, 0.05, 0.72, 0.50]]},
        {"caption": "Panel (b) shows the attention layout: a unidirectional mask keeps each token type — text, vision, state, affordance queries, and the action-progress token — reading only earlier tokens in the sequence.",
         "focus": [[0.70, 0.0, 1.0, 1.0]]},
    ],
}

with open(P, "w") as f:
    f.write(json.dumps(d, indent=1, ensure_ascii=False) + "\n")
print("written")