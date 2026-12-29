import json

P = "data/papers/nlp/plot2code-arxiv2024.json"
d = json.load(open(P))
d["figure_anim"] = {
    "figure": "assets/figs/plot2code-arxiv2024/fig1.png",
    "source": "Figure 1 of the paper",
    "steps": [
        {"caption": "Plot2Code at a glance: real plots on the top left, model-generated plots on the bottom left, an automatic judge scoring the match in the middle, and the full generation pipeline on the right."},
        {"caption": "Ground truth plot samples: the dataset contains diverse real matplotlib figures such as multi-panel scientific plots, sine curves with shaded regions, and heatmaps.", "focus": [[0.04, 0.02, 0.63, 0.46]]},
        {"caption": "Generated plot samples: given only the image of a plot, the model writes plotting code whose execution reproduces a visually similar figure.", "focus": [[0.04, 0.55, 0.64, 1.0]]},
        {"caption": "GPT-4V judgement: a vision language model compares the generated image with the reference plot and outputs a similarity rating, replacing brittle pixel-level metrics.", "focus": [[0.24, 0.35, 0.58, 0.57]]},
        {"caption": "Overall pipeline: the model receives a requirement describing the target plot, an optional natural-language instruction, and produces executable plotting code as its response.", "focus": [[0.62, 0.0, 1.0, 1.0]]},
    ],
}
with open(P, "w") as f:
    f.write(json.dumps(d, indent=1, ensure_ascii=False) + "\n")
print("written")