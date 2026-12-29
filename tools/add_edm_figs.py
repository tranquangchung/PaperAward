#!/usr/bin/env python3
"""Replace the broken paper_figures list in edm-neurips2022.json with 6 verified entries.

Splice pattern (same as add_megatron_figs.py): locate the "paper_figures" key,
raw_decode the existing value, assert its labels match EXPECT_LABELS (guards
against clobbering a concurrent worker's newer edit), then swap in PF.
"""
import json
import os
import sys

PATH = "data/papers/vision/edm-neurips2022.json"
EXPECT_LABELS = ["fig3", "fig5", "fig2"]

PF = [
    {
        "file": "assets/figs/edm-neurips2022/fig1.png",
        "label": "Figure 1",
        "section": "idea",
        "what_to_see": "Tank and airplane images at increasing noise levels: noisy inputs (a) turn into color-saturated mush, while the ideal denoiser outputs (b) restore the shape, then fade toward a blurry gray blob.",
        "caption": "Figure 1: Denoising score matching on CIFAR-10. (a) Images from the training set corrupted with varying levels of additive Gaussian noise. High levels of noise lead to oversaturated colors; we normalize the images for cleaner visualization. (b) Optimal denoising result from minimizing Eq. 2 analytically (see Appendix B.3). With increasing noise level, the result approaches dataset mean.",
    },
    {
        "file": "assets/figs/edm-neurips2022/fig3.png",
        "label": "Figure 3",
        "section": "method",
        "what_to_see": "ODE trajectories from two data peaks: in (a) they flatten early, in (b) they curve wildly near the data, in (c) they run nearly straight — straight paths need fewer solver steps.",
        "caption": "Figure 3: A sketch of ODE curvature in 1D where $p_{\\text{data}}$ is two Dirac peaks at $x = \\pm 1$. Horizontal $t$ axis is chosen to show $\\sigma \\in [0, 25]$ in each plot, with insets showing $\\sigma \\in [0, 1]$ near the data. Example local gradients are shown with black arrows. (a) Variance preserving ODE of Song et al. [49] has solution trajectories that flatten out to horizontal lines at large $\\sigma$. Local gradients start pointing towards data only at small $\\sigma$. (b) Variance exploding variant has extreme curvature near data and the solution trajectories are curved everywhere. (c) With the schedule used by DDIM [47] and us, as $\\sigma$ increases the solution trajectories approach straight lines that point towards the mean of data. As $\\sigma \\to 0$, the trajectories become linear and point towards the data manifold.",
    },
    {
        "file": "assets/figs/edm-neurips2022/fig5.png",
        "label": "Figure 5",
        "section": "method",
        "what_to_see": "With EDM training (a), final loss is flat across all noise levels while sampling concentrates at mid-range $\\sigma$; on CIFAR-10 (b) churn now hurts, but on ImageNet-64 (c) it helps again.",
        "caption": "Figure 5: (a) Observed initial (green) and final loss per noise level, representative of the the 32×32 (blue) and 64×64 (orange) models considered in this paper. The shaded regions represent the standard deviation over 10k random samples. Our proposed training sample density is shown by the dashed red curve. (b) Effect of $S_{\\text{churn}}$ on unconditional CIFAR-10 with 256 steps ($NFE = 511$). For the original training setup of Song et al. [49], stochastic sampling is highly beneficial (blue, green), while deterministic sampling ($S_{\\text{churn}} = 0$) leads to relatively poor FID. For our training setup, the situation is reversed (orange, red); stochastic sampling is not only unnecessary but harmful. (c) Effect of $S_{\\text{churn}}$ on class-conditional ImageNet-64 with 256 steps ($NFE = 511$). In this more challenging scenario, stochastic sampling turns out to be useful again. Our training setup improves the results for both deterministic and stochastic sampling.",
    },
    {
        "file": "assets/figs/edm-neurips2022/fig2.png",
        "label": "Figure 2",
        "section": "results",
        "what_to_see": "FID versus NFE for three models. Each dot marks its curve's cheapest budget within 3% of best FID; our red curve hits that bar at just 35 (VP), 27 (VE), and 79 (ImageNet-64) evaluations.",
        "caption": "Figure 2: Comparison of deterministic sampling methods using three pre-trained models. For each curve, the dot indicates the lowest NFE whose FID is within 3% of the lowest observed FID.",
    },
    {
        "file": "assets/figs/edm-neurips2022/fig4.png",
        "label": "Figure 4",
        "section": "results",
        "what_to_see": "Adding churn to our sampler (purple) beats disabling its parts and the deterministic baseline on CIFAR-10 and ImageNet-64; best FIDs labeled 2.27, 2.23, and 1.55 at a few hundred NFE.",
        "caption": "Figure 4: Evaluation of our stochastic sampler (Algorithm 2). The purple curve corresponds to optimal choices for $\\{S_{\\text{churn}}, S_{\\text{tmin}}, S_{\\text{tmax}}, S_{\\text{noise}}\\}$; orange, blue, and green correspond to disabling the effects of $S_{\\text{tmin},\\text{tmax}}$ and/or $S_{\\text{noise}}$. The red curves show reference results for our deterministic sampler (Algorithm 1), equivalent to setting $S_{\\text{churn}} = 0$. The dashed black curves correspond to the original stochastic samplers from previous work: Euler–Maruyama [49] for VP, predictor-corrector [49] for VE, and iDDPM [37] for ImageNet-64. The dots indicate lowest observed FID.",
    },
    {
        "file": "assets/figs/edm-neurips2022/fig12.png",
        "label": "Figure 12",
        "section": "results",
        "what_to_see": "Sample grids on ImageNet-64, CIFAR-10, FFHQ and AFHQv2 at NFE 7 to 79: pictures sharpen quickly, and the FID rows show steady improvement as the step budget grows.",
        "caption": "Figure 12: Image quality and FID as a function of NFE using our deterministic sampler. At $32\\times32$ resolution, reasonable image quality is reached around $NFE = 13$, but FID keeps improving until $NFE = 35$. At $64\\times64$ resolution, reasonable image quality is reached around $NFE = 19$, but FID keeps improving until $NFE = 79$.",
    },
]


def main():
    with open(PATH, "r", encoding="utf-8") as fh:
        raw = fh.read()

    key = raw.find('"paper_figures"')
    if key < 0:
        sys.exit("paper_figures key not found")
    start = raw.find(":", key) + 1
    while raw[start] in " \t\n\r":
        start += 1
    old, val_end = json.JSONDecoder().raw_decode(raw, start)

    labels = [e.get("label") for e in old]
    if labels != EXPECT_LABELS:
        sys.exit("guard failed: current labels %r != expected %r — file changed, abort" % (labels, EXPECT_LABELS))

    for e in PF:
        if not os.path.isfile(e["file"]):
            sys.exit("missing asset: " + e["file"])

    out = raw[:start] + json.dumps(PF, ensure_ascii=False, indent=2) + raw[val_end:]
    json.loads(out)  # validity check before touching disk
    with open(PATH, "w", encoding="utf-8") as fh:
        fh.write(out)
    print("replaced paper_figures: %d entries -> %d entries" % (len(old), len(PF)))


if __name__ == "__main__":
    main()