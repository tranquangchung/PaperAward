import json
P = "data/papers/vision/vlabench-iccv2024.json"
d = json.load(open(P))
d["figure_anim"] = {
    "figure": "assets/figs/vlabench-iccv2024/fig1.png",
    "source": "Figure 1 of the paper",
    "steps": [
        {"caption": "Overview of VLABench. The left column shows the two headline abilities the benchmark promotes and evaluates — skill learning and generalization — plus the research directions it targets: vision-language-action architectures and robotic pretraining. The right column lists the six task-related comprehensive ability dimensions, each illustrated with simulation snapshots."},
        {"caption": "Top left: skill learning ability. Eight primitive manipulation skills are covered — pick, place, insert, hang, twist, use tools, open and close — the basic competencies every action policy must master.", "focus": [[0.0, 0.0, 0.20, 0.32]]},
        {"caption": "Top middle: generalization ability. The benchmark stresses six axes: knowledge transfer, semantic language, diverse vision, task planning, similar-but-unseen tasks, and novel spatial layouts — the ability to extend a policy beyond its training distribution.", "focus": [[0.20, 0.0, 0.40, 0.32]]},
        {"caption": "Bottom left: the two research tracks VLABench aims to promote. VLA architectures are probed for long memory and reasoning structure, while robotic pretraining is studied through data automation and scaling with pretrained models.", "focus": [[0.0, 0.55, 0.40, 1.0]]},
        {"caption": "Right, top rows: task-related comprehensive abilities — mesh and texture understanding, spatial understanding, and semantic conversation cognition — each shown with robot manipulation examples from the simulator.", "focus": [[0.40, 0.05, 1.0, 0.60]]},
        {"caption": "Right, bottom rows: the remaining three dimensions — common sense and world knowledge application, physical laws understanding, and long-horizon reasoning that chains many skills and reasoning steps into a single task.", "focus": [[0.40, 0.60, 1.0, 1.0]]}
    ]
}
with open(P, "w") as f:
    f.write(json.dumps(d, indent=1, ensure_ascii=False) + "\n")
print("written")