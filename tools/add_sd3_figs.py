#!/usr/bin/env python3
"""Splice paper_figures into data/papers/vision/sd3-icml2024.json (empty stub -> 7 entries)."""
import json
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PATH = os.path.join(ROOT, "data/papers/vision/sd3-icml2024.json")

PF = [
    {
        "file": "assets/figs/sd3-icml2024/fig1.png",
        "label": "Figure 1",
        "section": "idea",
        "what_to_see": "Ten 8B-model samples showing typography inside scenes ('Go with the flow', wizard speech bubbles), precise prompt following and spatial reasoning across many styles.",
        "caption": "Figure 1. High-resolution samples from our 8B rectified flow model, showcasing its capabilities in typography, precise prompt following and spatial reasoning, attention to fine details, and high image quality across a wide variety of styles.",
    },
    {
        "file": "assets/figs/sd3-icml2024/fig2.png",
        "label": "Figure 2",
        "section": "method",
        "what_to_see": "Panel (a) chains caption through CLIP-G/14, CLIP-L/14 and T5 XXL into stacked MM-DiT blocks; panel (b) opens one block: attention plus modulation shifting ($\\alpha$, $\\beta$, $\\delta$, $\\epsilon$) for text and image streams.",
        "caption": "Figure 2. Our model architecture. Concatenation is indicated by $⊙$ and element-wise multiplication by $*$. The RMS-Norm for Q and K can be added to stabilize training runs. Best viewed zoomed in.",
    },
    {
        "file": "assets/figs/sd3-icml2024/fig3.png",
        "label": "Figure 3",
        "section": "results",
        "what_to_see": "FID against number of sampling steps: green rf curves stay lowest at 5–25 steps; edm (orange) and eps/linear degrade, confirming rectified flows are sample efficient.",
        "caption": "Figure 3. Rectified flows are sample efficient. Rectified Flows perform better then other formulations when sampling fewer steps. For 25 and more steps, only rf/lognorm(0.00, 1.00) remains competitive to eps/linear.",
    },
    {
        "file": "assets/figs/sd3-icml2024/fig6.png",
        "label": "Figure 6",
        "section": "method",
        "what_to_see": "Top: the shifting formula mapping $t_n$ to $t_m$ with Elo bars per shift factor; bottom: the same prompt sampled unshifted (top row) vs shifted (bottom row) at higher resolution.",
        "caption": "Figure 6. Timestep shifting at higher resolutions. Top right: Human quality preference rating when applying the shifting based on Equation (23). Bottom row: A $512^2$ model trained and sampled with $\\sqrt{m/n} = 1.0$ (top) and $\\sqrt{m/n} = 3.0$ (bottom). See Section 5.3.2.",
    },
    {
        "file": "assets/figs/sd3-icml2024/fig7.png",
        "label": "Figure 7",
        "section": "results",
        "what_to_see": "Winrate [%] bars for Visual Aesthetics, Typography and Prompt Following against PixArt-α, SDXL, SDXL-Turbo, Stable Cascade, Playground-V2.5, MJ-V6, Ideogram-V1.0, DALLE-3 and Ours w/o T5, with a 50% reference line.",
        "caption": "Figure 7. Human Preference Evaluation against currrent closed and open SOTA generative image models. Our 8B model compares favorable against current state-of-the-art text-to-image models when evaluated on the parti-prompts (Yu et al., 2022) across the categories visual quality, prompt following and typography generation.",
    },
    {
        "file": "assets/figs/sd3-icml2024/fig8.png",
        "label": "Figure 8",
        "section": "results",
        "what_to_see": "Eight panels: validation loss falling with training steps and FLOPs for depths 15–38; bottom row: loss correlates with GenEval, human-preference ELO and T2I-CompBench, $r$ from $-0.898$ to $-0.982$.",
        "caption": "Figure 8. Quantitative effects of scaling. We analyze the impact of model size on performance, maintaining consistent training hyperparameters throughout. An exception is depth=38, where learning rate adjustments at $3 \\times 10^5$ steps were necessary to prevent divergence. (Top) Validation loss smoothly decreases as a function of both model size and training steps for both image (columns 1 and 2) and video models (columns 3 and 4). (Bottom) Validation loss is a strong predictor of overall model performance. There is a marked correlation between validation loss and holistic image evaluation metrics, including GenEval (Ghosh et al., 2023), column 1, human preference, column 2, and T2I-CompBench (Huang et al., 2023), column 3. For video models we observe a similar correlation between validation loss and human preference, column 4.",
    },
    {
        "file": "assets/figs/sd3-icml2024/fig15.png",
        "label": "Figure 15",
        "section": "results",
        "what_to_see": "Input | Output 1 | Output 2 grid: the 2B Edit model rewrites sign text ('GO BIG'→'GO SMALL'), chalkboard and cloud words (UNET→UNOT) and fills blank cat signs, keeping style.",
        "caption": "Figure 15. Zero Shot Text manipulation and insertion with the 2B Edit model",
    },
]

raw = open(PATH, encoding="utf-8").read()
data = json.loads(raw)
if "paper_figures" not in data:
    sys.exit("paper_figures key missing — switch to insert pattern")
cur = data["paper_figures"]
if cur:
    sys.exit(f"paper_figures already populated: {[e.get('label') for e in cur]} — aborting")

for e in PF:
    if not os.path.isfile(os.path.join(ROOT, e["file"])):
        sys.exit(f"missing asset {e['file']}")
    if e["section"] not in ("idea", "method", "results"):
        sys.exit(f"bad section in {e['label']}")
    n = len(e["what_to_see"].split())
    if n > 35:
        sys.exit(f"what_to_see too long ({n} words) in {e['label']}")

key = '"paper_figures"'
idx = raw.index(key)
start = idx + len(key)
while raw[start] != ":":
    start += 1
start += 1
while raw[start] in " \t\n\r":
    start += 1
val, val_end = json.JSONDecoder().raw_decode(raw, start)
if val != []:
    sys.exit("value changed under us — aborting")

block = json.dumps(PF, ensure_ascii=False, indent=2)
lines = block.split("\n")
block = lines[0] + "".join("\n  " + ln for ln in lines[1:])
out = raw[:start] + block + raw[val_end:]
json.loads(out)
with open(PATH, "w", encoding="utf-8") as f:
    f.write(out)
print("OK: spliced", len(PF), "entries into", PATH)