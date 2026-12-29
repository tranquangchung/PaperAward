import json

P = "data/papers/vision/waymo-cvpr2019.json"
s = open(P, encoding="utf-8").read()

pairs = [
    # 1. LiDAR range restriction belongs to sensors (Table 2: TOP 75 m, others 20 m);
    #    cameras have no range spec — JSON misattributed 20 m to cameras.
    (
        "The LiDARs label objects out to a restricted 75 m range while cameras see up to 20 m, and the union of the five camera fields of view covers the near field around the vehicle.",
        "The LiDAR sensing ranges are restricted per sensor - 75 m for the top unit and 20 m for the four side and rear units - while the union of the five camera fields of view covers the near field around the vehicle.",
    ),
    # 2-8. LEVEL 2 threshold inverted: paper says <= 5 LiDAR points (or human hard label), not >= 5.
    # what
    (
        "A box is LEVEL 2 only if human-hard-labeled or holding at least 5 LiDAR points inside; the rest stay LEVEL 1. Scores report both tiers.",
        "A box is LEVEL 2 only if human-hard-labeled or holding five or fewer LiDAR points inside; the rest stay LEVEL 1. Scores report both tiers.",
    ),
    # analogy ("a")
    (
        "LEVEL 2 keeps only boxes a human confirmed or that hold at least 5 LiDAR points, so LEVEL 2 scores measure accuracy against high-confidence ground truth while LEVEL 1 reports the permissive view.",
        "LEVEL 2 keeps only boxes a human flagged as hard or that hold five or fewer LiDAR points, so LEVEL 2 scores measure accuracy on hard sparse-return examples while LEVEL 1 reports the permissive view.",
    ),
    # pseudocode
    (
        "LEVEL 2 if hard-labeled or >= 5 LiDAR points inside, else LEVEL 1",
        "LEVEL 2 if hard-labeled or <= 5 LiDAR points inside, else LEVEL 1",
    ),
    # glossary meaning
    (
        "two annotation tiers; LEVEL 2 needs a hard label or five LiDAR points",
        "two annotation tiers; LEVEL 2 needs a hard label or five or fewer LiDAR points",
    ),
    # figure explanation
    (
        "The strict tier: an object keeps its box only if a human confirmed it or at least five LiDAR points fall inside, so scores are computed on high-confidence ground truth.",
        "The strict tier: an object is LEVEL 2 if a human hard-labeled it or five or fewer LiDAR points fall inside, so these scores isolate the hardest examples.",
    ),
    # method prose
    (
        "Labels come in two tiers: LEVEL 2 requires a human hard label or at least five LiDAR points inside the box, LEVEL 1 keeps everything else.",
        "Labels come in two tiers: LEVEL 2 requires a human hard label or five or fewer LiDAR points inside the box, LEVEL 1 keeps everything else.",
    ),
    # remember bullet (<= 15 words)
    (
        "LEVEL 2 labels need a human hard label or five LiDAR points inside the box.",
        "LEVEL 2 = human hard label or five or fewer LiDAR points.",
    ),
]

for old, new in pairs:
    n = s.count(old)
    assert n == 1, f"count={n} for {old!r}"
    s = s.replace(old, new)

json.loads(s)
open(P, "w", encoding="utf-8").write(s)
print("OK", len(pairs), "fixes")