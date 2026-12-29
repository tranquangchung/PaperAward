import json

P = "data/papers/speech/xvector-icassp2018.json"
with open(P) as f:
    d = json.load(f)
assert d.get("figure_anim") is None

fig = d["paper_figures"][0]
source = fig["caption"]

fa = {
    "figure": fig["file"],
    "source": source,
    "steps": [
        {"caption": "A DET curve for speaker verification on the Cantonese portion of NIST SRE16: miss probability is plotted against false-alarm probability, both on log scales. Three systems are compared - two i-vector variants and the x-vector system - and the dashed x-vector curve runs below both i-vector curves at every operating point.", "focus": None},
        {"caption": "The legend names the three curves: a solid line for the acoustic i-vector, a dotted line for the i-vector built on BNF features, and a dashed line for the x-vector proposed in this paper. Solid, dotted, dashed - that ordering is the whole comparison.", "focus": [[0.43, 0.07, 0.92, 0.36]]},
        {"caption": "At the left edge, low false-alarm rates where a verification system is judged most strictly, the three systems are most clearly separated: the acoustic i-vector (solid) starts highest, the BNF i-vector (dotted) is a little lower, and the x-vector (dashed) already sits about ten points below the solid curve.", "focus": [[0.10, 0.06, 0.44, 0.50]]},
        {"caption": "Through the middle of the plot - miss rates from roughly 1% to 20% - the ordering never changes: solid above dotted, dotted above dashed. The gap between the dashed x-vector and the curves above it stays wide across this whole range, so the advantage is a property of the whole curve, not of one threshold.", "focus": [[0.48, 0.20, 0.80, 0.62]]},
        {"caption": "Toward the bottom-right the three curves compress into the low-miss corner at high false-alarm rates. Even here the x-vector holds its edge, keeping a lower miss probability than either i-vector system as all three approach the bottom of the plot.", "focus": [[0.45, 0.55, 0.92, 0.92]]},
    ],
}

d["figure_anim"] = fa
with open(P, "w") as f:
    json.dump(d, f, indent=2, ensure_ascii=False)
    f.write("\n")
print("written")