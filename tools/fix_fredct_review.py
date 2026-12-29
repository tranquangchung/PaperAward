import io

P = "data/papers/ml/fredct-icml2020.json"
s = io.open(P, encoding="utf-8").read()

reps = [
    # 1) toy_example: Table 2 gives bilinear 85.96 (84.20 is binomial)
    ("98.24% versus 84.20% ridge-regression gap",
     "98.24% versus 85.96% ridge-regression gap", 1),
    # 2) impact: "FRE-DCT" is not a name used in the paper or repo
    ("FRE-DCT (as the code repository names it) became",
     "This frequency-domain detector became", 1),
    # 3) problem: the "75% on public challenges" stat is not in the paper
    ("GAN-generated faces now fool humans at rates that peaked around 75% on public challenges, and",
     "GAN-generated faces are now convincing enough that people struggle to tell them from real photographs, and", 1),
    # 4) reading_guide: Figures 5-6 are training curves (Section 4.4), not source ID
    ("source identification against Yu et al. (Table 3, Figures 5-6), data efficiency (Table 4)",
     "source identification against Yu et al. (Table 3), data efficiency (Table 4, Figures 5-6)", 1),
]

for old, new, n in reps:
    c = s.count(old)
    assert c == n, (old, c)
    s = s.replace(old, new)

io.open(P, "w", encoding="utf-8").write(s)
print("OK", len(reps), "fixes")