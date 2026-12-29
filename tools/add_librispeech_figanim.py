import json

path = "data/papers/speech/librispeech-icassp2015.json"
with open(path) as f:
    d = json.load(f)
assert d.get("figure_anim") is None

fa = {
    "figure": "assets/figs/librispeech-icassp2015/fig1.png",
    "source": "Example grammar (G) acceptor for the second stage of the alignment algorithm",
    "steps": [
        {
            "caption": "The grammar acceptor $G$ used in the second stage of alignment: a state chain that must be traversed in lockstep with the phone lattice, scoring each path so that text\u2013audio discrepancies (insertions, deletions, substitutions) are localized instead of merely detected.",
            "focus": None,
        },
        {
            "caption": "The word backbone: states $0\\to1\\to2\\to3\\to4$ are crossed by the expected word sequence WRECK, A, NICE, BEACH. Each arc consumes the word's phones, so the acceptor encodes exactly what the recognizers were told the audio says.",
            "focus": [[0.05, 0.3, 1.0, 0.62]],
        },
        {
            "caption": "Every word arc is paired with an insertion channel from the Phone bigram box above ($\\#ins0\\dots\\#ins9$): extra phone sequences can be inserted at any point, letting the alignment tolerate spurious extra phones in the recognition hypothesis.",
            "focus": [[0.0, 0.0, 1.0, 0.42]],
        },
        {
            "caption": "Beneath each state sit self-loops: $\\#del$ deletes expected phones the recognizers dropped, and the $\\_sil$ loop absorbs short silences. Together these arcs account for the deletions that make forced alignment of audiobook text so error-prone.",
            "focus": [[0.05, 0.55, 1.0, 0.85]],
        },
    ],
}

d["figure_anim"] = fa
with open(path, "w") as f:
    json.dump(d, f, indent=2, ensure_ascii=False)
    f.write("\n")
print("written")