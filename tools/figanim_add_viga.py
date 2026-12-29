import json
P = "data/papers/vision/viga-eccv2026.json"
d = json.load(open(P))
d["figure_anim"] = {
    "figure": "assets/figs/viga-eccv2026/fig2.png",
    "source": "Figure 2 of the paper",
    "steps": [
        {"caption": "VIGA builds a 3D scene as an executable program: it loops over code, render, and visual inspection, driven by an evolving multimodal memory."},
        {"caption": "The task starts from a start state and a goal state, here expressed by the instruction to move the basketball to the goal state.", "focus": [[0.0, 0.03, 0.25, 0.97]]},
        {"caption": "A panel of tools is available to the agent: set the camera, investigate objects, set keyframes, make plans, execute code, and get scene information.", "focus": [[0.84, 0.0, 1.0, 0.55]]},
        {"caption": "At each step the agent writes a program that builds or edits the scene, renders it, and inspects the result with spatial tools such as camera moves and object queries.", "focus": [[0.40, 0.0, 0.72, 0.50]]},
        {"caption": "An evolving memory stores every rendered view with its object state, here the basketball position, together with verbal observations such as the ball being too low or too far left.", "focus": [[0.26, 0.42, 0.80, 1.0]]},
        {"caption": "The code-render-inspect loop repeats, each pass refining the position recorded in memory, until the scene reaches the goal and editing can end.", "focus": [[0.66, 0.42, 0.82, 1.0]]},
    ],
}
with open(P, "w") as f:
    f.write(json.dumps(d, indent=1, ensure_ascii=False) + "\n")
print("written")