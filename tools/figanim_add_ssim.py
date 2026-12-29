import json

P = "data/papers/vision/ssim-tip2004.json"
d = json.load(open(P))
d["figure_anim"] = {
    "figure": "assets/figs/ssim-tip2004/fig3_ssim_diagram.png",
    "source": "Figure 3 of the paper",
    "steps": [
        {
            "caption": "The structural similarity system compares two image signals through three parallel routes — luminance, contrast and structure — then combines the three comparisons into a single similarity measure."
        },
        {
            "caption": "The upper chain starts with the first input signal: a luminance measurement summarizes its brightness, and a parallel contrast measurement summarizes its variation. Subtracting the local average from the signal feeds the contrast stage.",
            "focus": [[0.1, 0.0, 0.5, 0.45]]
        },
        {
            "caption": "The same processing mirrors for the second input signal in the lower chain. Division by the contrast in each chain isolates the residual pattern — the structure information — from brightness and contrast levels.",
            "focus": [[0.1, 0.45, 0.5, 1.0]]
        },
        {
            "caption": "The three routes converge on three comparison blocks: luminance, contrast and structure are each compared between the two signals, so a difference in any single aspect can be spotted on its own.",
            "focus": [[0.54, 0.2, 0.68, 0.82]]
        },
        {
            "caption": "Finally a combination block pools the three comparisons into the overall similarity measure, which peaks when the two images agree in luminance, contrast and structure alike.",
            "focus": [[0.67, 0.32, 0.92, 0.68]]
        }
    ]
}
with open(P, "w") as f:
    f.write(json.dumps(d, indent=1, ensure_ascii=False) + "\n")
print("written")