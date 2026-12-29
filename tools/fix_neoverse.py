import sys

path = sys.argv[1]
with open(path, "r", encoding="utf-8") as f:
    s = f.read()

reps = [
    (
        "are sliced into {$F^{t}$}_{t=1$}^{T-1}$ and {$F^{t}$}_{t=2$}^{T}$; a forward CrossAttn",
        r"are sliced into $\\{F^t\\}_{t=1}^{T-1}$ and $\\{F^t\\}_{t=2}^{T}$; a forward CrossAttn",
    ),
    (
        r"via $\\alpha(t_q) = \\alpha \\exp(-\\gamma d / (1 - \\tau_i))$ (Eq. 5), so a Gaussian fades out as its life span expires.",
        r"via $\\alpha(t_q) = \\alpha \\exp(-\\gamma\\, d^{1/(1-\\tau_i)})$ (Eq. 5), so long-lived Gaussians keep opacity while short-lived ones fade as the gap to their key frame grows.",
    ),
    (
        "alpha(t_q) = alpha * exp(-gamma*d / (1 - tau))",
        "alpha(t_q) = alpha * exp(-gamma * d**(1/(1 - tau)))",
    ),
    ("Pluecker", "Plücker"),
]

for old, new in reps:
    n = s.count(old)
    print("count %d for %r" % (n, old[:60]))
    if n == 0:
        print("MISS: %s" % old[:80])
        sys.exit(1)
    s = s.replace(old, new)

with open(path, "w", encoding="utf-8") as f:
    f.write(s)
print("OK")