import json
P = "data/papers/ml/betatcvae-neurips2018.json"
d = json.load(open(P))
d["figure_anim"] = {
    "figure": "assets/figs/betatcvae-neurips2018/fig1.png",
    "source": "Figure 1 of the paper",
    "steps": [
        {"caption": "Qualitative face traversals on CelebA: sliding one latent variable across its range from left to right, with beta-VAE results on top and the authors' beta-TCVAE below, for four attributes."},
        {"caption": "The beta-VAE rows struggle: moving one variable changes several attributes at once, so hair loss drags along shading, skin tone, and facial hair.", "focus": [[0.0, 0.0, 1.0, 0.50]]},
        {"caption": "The beta-TCVAE rows show the fix: each traversal changes only its intended attribute while identity, pose, and background stay put.", "focus": [[0.0, 0.50, 1.0, 1.0]]},
        {"caption": "The first two attributes, baldness and face width, are swept over their ranges; the bottom grids gain or lose hair and widen faces smoothly without side effects.", "focus": [[0.01, 0.0, 0.52, 1.0]]},
        {"caption": "Gender and mustache traversals complete the comparison, with the authors' model flipping gender and growing or removing a mustache along a single direction.", "focus": [[0.52, 0.0, 0.99, 1.0]]},
    ],
}
with open(P, "w") as f:
    f.write(json.dumps(d, indent=1, ensure_ascii=False) + "\n")
print("written")