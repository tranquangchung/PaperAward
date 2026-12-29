import json

PATH = "data/papers/ml/multi-token-prediction-icml2024.json"

REPL = [
    # 1. Method: fabricated trunk/head layer-trade mechanism + nonexistent Tables S13/S14.
    #    Paper only claims equal-parameter comparisons (results.tex:12).
    (
        "To make comparisons honest at equal parameter count, the authors trade trunk "
        "capacity for heads: an $n$-token model with the same total parameters as a "
        "next-token baseline adds $n-1$ head layers and removes $n-1$ trunk layers "
        "(Tables S13 and S14).",
        "To make comparisons honest at equal parameter count, every experiment compares "
        "an $n$-token model with a next-token baseline having exactly the same total "
        "number of parameters.",
    ),
    # 2. Self-check: same fabricated mechanism + fake citation.
    (
        "Extra heads add capacity that could fake the gains, so an $n$-token model adds "
        "$n-1$ head layers and removes $n-1$ trunk layers versus the baseline "
        "(Tables S13-S14).",
        "Extra heads add capacity that could fake the gains, so experiments always match "
        "the total parameter count of the $n$-token model to its next-token baseline.",
    ),
    # 3. Oracle temperatures live in Table S10 (optimal_temps); S12 = model architectures.
    ("(Table S12)", "(Table S10)"),
    # 4. Evidence spot: 3.0x/2.7x from decoding_nlp (S1); 6.4x byte from decoding_bytes (S2).
    (
        "6.4x for the 8-byte model (Table S3)",
        "6.4x for the 8-byte model (Tables S1 and S2)",
    ),
    # 5. Remaining S3 (Table 2 caption + source field): self-speculative decoding = S1.
    ("Table S3", "Table S1"),
    # 6. Memory/runtime words-per-second table is S4 (wps), not S5.
    ("Table S5", "Table S4"),
    # 7. MBPP pass@1 delta -1.7 is 0.6B (3.0-4.7); 0.3B is -0.8.
    ("-1.7 at 0.3B", "-1.7 at 0.6B"),
]

EXP = {
    "To make comparisons honest at equal parameter count, the authors trade trunk": 1,
    "Extra heads add capacity that could fake the gains, so an $n$-token model adds": 1,
    "(Table S12)": 1,
    "6.4x for the 8-byte model (Table S3)": 1,
    "Table S3": 2,
    "Table S5": 2,
    "-1.7 at 0.3B": 2,
}

counts = {a: 0 for a, _ in REPL}


def walk(o):
    if isinstance(o, dict):
        return {k: walk(v) for k, v in o.items()}
    if isinstance(o, list):
        return [walk(v) for v in o]
    if isinstance(o, str):
        s = o
        for a, b in REPL:
            if a in s:
                counts[a] += s.count(a)
                s = s.replace(a, b)
        return s
    return o


with open(PATH) as f:
    data = json.load(f)

data = walk(data)

for a, _ in REPL:
    key = next(k for k in EXP if a.startswith(k))
    assert counts[a] == EXP[key], f"expected {EXP[key]}, got {counts[a]}: {a[:60]}"

with open(PATH, "w") as f:
    json.dump(data, f, indent=2, ensure_ascii=False)
    f.write("\n")

print("OK", {k: v for k, v in counts.items()})