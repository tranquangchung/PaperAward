"""BPE toy check for the tokenization animation.

Corpus: low x2, lower x1. Rule: merge the most frequent adjacent pair;
on a tie, prefer the pair whose both pieces are original characters.
"""

CORPUS = [["l", "o", "w"], ["l", "o", "w", "e", "r"]]
WEIGHTS = [2, 1]
ORIG = set("lower")


def pair_counts(words):
    counts = {}
    for w, wt in zip(words, WEIGHTS):
        for a, b in zip(w, w[1:]):
            counts[(a, b)] = counts.get((a, b), 0) + wt
    return counts


def merge(w, pick, merged):
    out = []
    i = 0
    while i < len(w):
        if i < len(w) - 1 and w[i] == pick[0] and w[i + 1] == pick[1]:
            out.append(merged)
            i += 2
        else:
            out.append(w[i])
            i += 1
    return out


words = [list(w) for w in CORPUS]
for r in range(4):
    counts = pair_counts(words)
    mx = max(counts.values())
    cands = [p for p in counts if counts[p] == mx]
    plain = [p for p in cands if p[0] in ORIG and p[1] in ORIG]
    pick = (plain or cands)[0]
    merged = pick[0] + pick[1]
    words = [merge(w, pick, merged) for w in words]
    print("round", r + 1, ": merge", pick, "x", mx, "->", merged, "| corpus:", words)

vocab = set(ORIG) | {m for m in ("lo", "low", "er", "lower")}
print("vocab size:", len(vocab))
print("final tokens:", words)