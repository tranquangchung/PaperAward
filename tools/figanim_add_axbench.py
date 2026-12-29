import json

P = "data/papers/ml/axbench-icml2025.json"
d = json.load(open(P))
d["figure_anim"] = {
    "figure": "assets/figs/axbench-icml2025/fig2.png",
    "source": "Figure 2 of the paper",
    "steps": [
        {"caption": "Full overview: AxBench probes two tasks on the left, synthetic data generation in the middle, and the comparison between sparse autoencoders and synthetic-data-trained learners on the right."},
        {"caption": "Concept detection: the language model's representations of each word in a sentence are probed to detect which ones activate a target concept, such as the highlighted words matching 'golden gate bridge'.", "focus": [[0.0, 0.10, 0.31, 0.52]]},
        {"caption": "Model steering: an intervention on the model's internals changes a plain user question into a steered response that consistently expresses the target concept.", "focus": [[0.0, 0.52, 0.31, 0.97]]},
        {"caption": "Synthetic data generation starts from a golden concept like the Golden Gate Bridge, pairs it with a contrast concept like the Bay Bridge, filters the concepts, and turns genres into sampled instructions.", "focus": [[0.33, 0.13, 0.78, 0.45]]},
        {"caption": "Each instruction yields responses that are shared across concepts or concept-dependent: hard negative responses, eval-only responses, and positive responses about the target concept.", "focus": [[0.33, 0.45, 0.78, 0.97]]},
        {"caption": "Finally, sparse autoencoders are trained on natural data while the alternative trains on synthetic data, and both are compared on the features they recover for the target concepts.", "focus": [[0.79, 0.08, 1.0, 0.95]]},
    ],
}
with open(P, "w") as f:
    f.write(json.dumps(d, indent=1, ensure_ascii=False) + "\n")
print("written")