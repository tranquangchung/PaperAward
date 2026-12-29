import json
P = "data/papers/ml/irs-mvue-icassp2020.json"
d = json.load(open(P))
d["figure_anim"] = {
    "figure": "assets/figs/irs-mvue-icassp2020/fig1.png",
    "source": "Figure 1 of the paper",
    "steps": [
        {"caption": "System model of an intelligent-reflecting-surface (IRS) aided wireless link: a multi-antenna access point reaches a single-antenna receiver directly and also through reflections off a programmable surface."},
        {"caption": "Alice transmits from a uniform linear array; the paper's goal is to estimate the wireless channels so the surface can be configured well, even when only noisy observations of the reflected signals are available.", "focus": [[0.0, 0.35, 0.35, 1.0]]},
        {"caption": "A control mechanism at Alice sets the phase profile of the IRS elements before transmission, steering the reflected energy toward the receiver.", "focus": [[0.05, 0.02, 0.75, 0.25]]},
        {"caption": "The IRS is a surface of reflecting elements; each element applies a phase shift chosen from the control mechanism, and the whole surface acts as a reconfigurable mirror for the wireless signal.", "focus": [[0.70, 0.02, 1.0, 0.40]]},
        {"caption": "The signal reaches Bob over the direct Alice-to-Bob link plus the two-hop path through the surface: from Alice's array to the IRS, and from the IRS on to Bob.", "focus": [[0.30, 0.35, 1.0, 1.0]]},
    ],
}
with open(P, "w") as f:
    f.write(json.dumps(d, indent=1, ensure_ascii=False) + "\n")
print("written")