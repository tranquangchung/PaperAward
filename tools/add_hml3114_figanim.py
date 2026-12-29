import json

p = "data/papers/ml/hml3114.json"
d = json.load(open(p, encoding="utf-8"))
assert d.get("figure_anim") is None, "figure_anim already set"
fig = d["paper_figures"][0]
assert fig["file"] == "assets/figs/hml3114/fig1.png", fig["file"]

d["figure_anim"] = {
    "figure": fig["file"],
    "source": fig["caption"],
    "steps": [
        {
            "caption": "ReCogDrive at a glance: a large-scale training data recipe on the left feeds a vision-language model architecture in the middle, and the trained system then runs perception, prediction, and planning on the right.",
            "focus": None,
        },
        {
            "caption": "The data stack: general visual instruction data (COCO, Text-VQA, ...), 2.3M open-sourced driving samples, and 752K automatically annotated driving Q&As built from signals like traffic lights and stop signs.",
            "focus": [[0.015, 0.01, 0.285, 0.99]],
        },
        {
            "caption": "The architecture: a vision encoder and a text tokenizer feed a Large-Language Model, which emits reasoning tokens (an explicit chain-of-thought about the next move) and action tokens handled by a diffusion planner, reaching 13.3 Hz versus 1.7 Hz and 0.9 Hz for fine-tuned InternVL baselines.",
            "focus": [[0.275, 0.01, 0.66, 0.99]],
        },
        {
            "caption": "Perception reads the scene: weather (cloudy), traffic light (green), road type (urban), and time (daylight), summarized as a natural-language description of a bustling urban intersection.",
            "focus": [[0.655, 0.01, 0.99, 0.345]],
        },
        {
            "caption": "Prediction forecasts the agents: a filmstrip of frames tracks how the pedestrian is moving to the left side of the street over time.",
            "focus": [[0.655, 0.36, 0.99, 0.675]],
        },
        {
            "caption": "Planning turns it all into a decision: the ego car stops because of the red traffic light and braking cars ahead.",
            "focus": [[0.655, 0.685, 0.99, 0.99]],
        },
    ],
}

with open(p, "w", encoding="utf-8") as f:
    json.dump(d, f, indent=2, ensure_ascii=False)
    f.write("\n")
print("written")