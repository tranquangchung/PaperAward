import json

P = "data/papers/ml/cada-neurips2018.json"
d = json.load(open(P))

d["figure_anim"] = {
    "figure": "assets/figs/cada-neurips2018/fig1.png",
    "source": "Figure 1 of the paper",
    "steps": [
        {
            "caption": "Two conditioning architectures for conditional domain-adversarial domain adaptation. Source and target examples travel through a shared deep network, and a conditional domain discriminator tries to tell the domains apart from a combination of features and predictions. Panel (a) uses plain multilinear conditioning; panel (b) randomizes the features and predictions first."
        },
        {
            "caption": "Both streams start at the left: a source image and a target image enter the same deep backbone (AlexNet or ResNet), which turns each input into an intermediate feature vector. The two rows mirror each other because the feature extractor is shared across domains.",
            "focus": [[0.0, 0.0, 0.22, 1.0]]
        },
        {
            "caption": "In panel (a), the source features and source predictions are combined with the target counterparts by a multilinear map (the circled product), and the conditioned product is fed to the conditional domain discriminator. This lets the discriminator see class-level structure, not just raw features.",
            "focus": [[0.2, 0.0, 0.5, 1.0]]
        },
        {
            "caption": "The discriminator's judgment drives a loss that updates the shared representation: when the discriminator cannot distinguish the conditioned source and target quantities, the cross-domain gap has been reduced and the prediction heads produce domain-invariant labels.",
            "focus": [[0.24, 0.15, 0.44, 0.9]]
        },
        {
            "caption": "Panel (b) improves the recipe with randomized multilinear conditioning: small random linear maps are applied to the features and to the predictions before the product, which smooths the discriminator signal and makes the conditional alignment more stable during training.",
            "focus": [[0.5, 0.0, 1.0, 1.0]]
        }
    ]
}

with open(P, "w") as f:
    f.write(json.dumps(d, indent=1, ensure_ascii=False) + "\n")
print("written")