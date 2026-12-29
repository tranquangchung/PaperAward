#!/usr/bin/env python3
"""Insert paper_figures into data/papers/ml/zero-sc2020.json (key currently MISSING).

Text-splice: load json to confirm key absent, then insert a new "paper_figures"
key before the file's final closing brace. Validity-checked before write-back.
"""
import json
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PAPER = os.path.join(ROOT, "data/papers/ml/zero-sc2020.json")

PF = [
    {
        "file": "assets/figs/zero-sc2020/fig1.png",
        "label": "Figure 1",
        "section": "method",
        "what_to_see": "Bars shrink as ZeRO shards more state: Baseline 120GB per device, then $P_{os}$ 31.4GB, $P_{os}+g$ 16.6GB, $P_{os}+g+p$ just 1.9GB — optimizer states dominate.",
        "caption": "Figure 1: Comparing the per-device memory consumption of model states, with three stages of ZeRO-DP optimizations. $\\Psi$ denotes model size (number of parameters), $K$ denotes the memory multiplier of optimizer states, and $N_d$ denotes DP degree. In the example, we assume a model size of $\\Psi = 7.5B$ and DP of $N_d = 64$ with $K = 12$ based on mixed-precision training with Adam optimizer.",
    },
    {
        "file": "assets/figs/zero-sc2020/fig2.png",
        "label": "Figure 2",
        "section": "results",
        "what_to_see": "Green dots keep ZeRO throughput near 38 TFlops at every model size; gray speed-up bars peak around 10x at 100B, while the baseline markers stay near the bottom.",
        "caption": "Figure 2: ZeRO training throughput and speedup w.r.t SOTA baseline for varying model sizes. For ZeRO, the MP always fit in a node, while for baseline, models larger than 40B require MP across nodes.",
    },
    {
        "file": "assets/figs/zero-sc2020/fig3.png",
        "label": "Figure 3",
        "section": "results",
        "what_to_see": "From 64 to 400 GPUs the gray total-performance bars grow superlinearly, and the green observed curve stays above the blue perfect-linear-scalability line.",
        "caption": "Figure 3: Superlinear scalability and per GPU training throughput of a 60B parameter model using ZeRO-100B.",
    },
]

VALID_SECTIONS = {"idea", "method", "results"}


def main():
    with open(PAPER, encoding="utf-8") as f:
        raw = f.read()
    data = json.loads(raw)
    if "paper_figures" in data:
        sys.exit("paper_figures already present - re-inspect, refusing to overwrite")

    for e in PF:
        assert os.path.isfile(os.path.join(ROOT, e["file"])), e["file"]
        assert e["section"] in VALID_SECTIONS, e["label"]
        w = len(e["what_to_see"].split())
        assert w <= 35, (e["label"], w)

    block = json.dumps(PF, ensure_ascii=False, indent=2)
    idx = raw.rstrip().rfind("}")
    assert idx > 0, "no closing brace found"
    out = raw[:idx].rstrip().rstrip(",") + ",\n  " + '"paper_figures": ' + block + "\n}"
    json.loads(out)  # validity check
    if out != raw.rstrip() and not out.endswith("\n") and raw.endswith("\n"):
        out += "\n"
    with open(PAPER, "w", encoding="utf-8") as f:
        f.write(out)
    print("OK: inserted", len(PF), "paper_figures entries")


if __name__ == "__main__":
    main()