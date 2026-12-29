import json

path = "data/papers/speech/mfa-interspeech2017.json"
with open(path) as f:
    d = json.load(f)
assert d.get("figure_anim") is None

fa = {
    "figure": "assets/figs/mfa-interspeech2017/fig1.png",
    "source": "Histograms of absolute differences (on log scale) between force-aligned word and phone boundaries using MFA-LS aligner and gold-standard annotations. Dashed line is at 1/2 frame rate (5 msec), which is a lower bound on average absolute difference.",
    "steps": [
        {
            "caption": "Accuracy of forced alignment measured against gold-standard annotations: three histograms of the absolute boundary error in milliseconds, on a log axis from 1 to 1000 msec — word boundaries and phone boundaries for Buckeye, and phone boundaries for Phonsay.",
            "focus": None,
        },
        {
            "caption": "Word boundaries (Buckeye): counts peak near 20-30 msec error with about 43,000 boundaries in the tallest bin, and a long thin tail runs out past 1000 msec. Most words land within a couple of frames of the manual annotation.",
            "focus": [[0.0, 0.0, 0.35, 1.0]],
        },
        {
            "caption": "Phone boundaries on Buckeye show the same shape at a smaller scale: a peak around 8,000 counts near 10-20 msec, mass concentrated between roughly 5 and 100 msec.",
            "focus": [[0.34, 0.0, 0.68, 1.0]],
        },
        {
            "caption": "Phone boundaries on Phonsay — a different language, same aligner — mirror the Buckeye histogram almost exactly, peaking a bit under 800 counts. The agreement suggests the alignment accuracy is a property of the method, not the language.",
            "focus": [[0.67, 0.0, 1.0, 1.0]],
        },
        {
            "caption": "The dashed line in each panel marks 1/2 frame rate (5 msec): since MFA searches on a fixed grid, no aligner can score below this average error. The peaks sit several bins to the right of it, so the residual error is genuine boundary disagreement, not grid quantization.",
            "focus": [[0.10, 0.0, 0.30, 0.9]],
        },
    ],
}

d["figure_anim"] = fa
with open(path, "w") as f:
    json.dump(d, f, indent=2, ensure_ascii=False)
    f.write("\n")
print("written")