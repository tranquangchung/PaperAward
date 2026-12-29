"""One-off fixes for data/papers/ml/obfuscated-gradients-icml2018.json."""
import json

P = "data/papers/ml/obfuscated-gradients-icml2018.json"
with open(P, encoding="utf-8") as fh:
    d = json.load(fh)

# 1) venue must end with a 4-digit year
d["venue"] = "ICML 2018"

# 2) glossary: 'definition' -> 'explanation'
for g in d["glossary"]:
    if "definition" in g and "explanation" not in g:
        g["explanation"] = g.pop("definition")

# 3) key_equations: symbols as list of {symbol, meaning}
SYM = [
    [
        {"symbol": "$f$", "meaning": "differentiable outer model"},
        {"symbol": "$g$", "meaning": "non-differentiable defense step (quantization, flooring, projection)"},
        {"symbol": "$x$", "meaning": "input"},
        {"symbol": "$\\hat{x}$", "meaning": "current iterate of the attack"},
        {"symbol": "$k/l$", "meaning": "quantization threshold; $l$ = number of levels (e.g., 256)"},
    ],
    [
        {"symbol": "$t$", "meaning": "one random transformation sample"},
        {"symbol": "$T$", "meaning": "the defense's transformation distribution"},
        {"symbol": "$f$", "meaning": "the defended classifier"},
        {"symbol": "$x$", "meaning": "input image"},
    ],
    [
        {"symbol": "$x_{i,j,c}$", "meaning": "pixel value at row $i$, column $j$, channel $c$"},
        {"symbol": "$l$", "meaning": "number of thermometer levels"},
        {"symbol": "$k$", "meaning": "level (threshold) index"},
        {"symbol": "$\\tau(x)_{i,j,c,k}$", "meaning": "the $k$-th binary output channel"},
    ],
    [
        {"symbol": "$G$", "meaning": "the GAN generator"},
        {"symbol": "$z$", "meaning": "latent vector (the attack's own free parameter)"},
        {"symbol": "$x$", "meaning": "input image"},
        {"symbol": "$\\ell$", "meaning": "classifier loss on the projected image"},
        {"symbol": "$c$", "meaning": "weighting constant for the loss term"},
    ],
]
for eq, syms in zip(d["key_equations"], SYM):
    eq["symbols"] = syms

# 4) results_takeaways as objects {claim, evidence, source}
d["results_takeaways"] = [
    {
        "claim": "Seven of nine defenses rely on obfuscated gradients; six fall fully, one partially.",
        "evidence": "Table 1: Buckman 0%, Ma 5%, Guo 0%, Dhillon 0%, Xie 0%, Song 9%; Defense-GAN 55% only via implementation imperfections.",
        "source": "Table 1, §5",
    },
    {
        "claim": "Each obfuscation type has a matching countermeasure.",
        "evidence": "BPDA repairs shattered gradients, EOT repairs stochastic gradients, reparameterization repairs vanishing gradients; none require retraining.",
        "source": "§4",
    },
    {
        "claim": "Only adversarial training retains meaningful robustness.",
        "evidence": "Madry et al. hold 47% accuracy at $\\epsilon = 0.031$ under a strong iterative attack, while obfuscated defenses collapse toward 0%.",
        "source": "Table 1",
    },
]

# 5) method: add a cost/caveats subsection (>= 600 words after math strip)
d["method"] = d["method"].replace(
    "## The case study",
    "## Costs and caveats of the countermeasures\n\n"
    "Each countermeasure has a cost. EOT multiplies the work of every gradient "
    "step by the number of transformations sampled; Xie et al. had dismissed "
    "attacks over a wider distribution of randomness as "
    "\u201ccomputationally impossible,\u201d yet optimizing the expectation "
    "converges anyway and drives accuracy from 32.8% to 0.0%. BPDA returns an "
    "*approximate* gradient, so its effectiveness depends on how well the "
    "surrogate matches the broken step. Reparameterization requires solving the "
    "defense's internal optimization \u2014 50,000 iterations, under a minute per "
    "image for Defense-GAN \u2014 making it the most expensive of the three.\n\n"
    "## The case study",
)

with open(P, "w", encoding="utf-8") as fh:
    json.dump(d, fh, indent=2, ensure_ascii=False)
    fh.write("\n")
print("fixed")