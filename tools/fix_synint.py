import json

P = "data/papers/ml/synint-icml2017.json"
d = json.load(open(P))
fixes = []


def replace_all(obj, old, new):
    n = 0
    if isinstance(obj, str):
        c = obj.count(old)
        if c:
            return obj.replace(old, new), c
        return obj, 0
    if isinstance(obj, dict):
        for k in obj:
            obj[k], c = replace_all(obj[k], old, new)
            n += c
        return obj, n
    if isinstance(obj, list):
        for i in range(len(obj)):
            obj[i], c = replace_all(obj[i], old, new)
            n += c
        return obj, n
    return obj, 0


def scan(obj, path="", pat=""):
    hits = []
    if isinstance(obj, str):
        c = obj.count(pat)
        if c:
            hits.append((path, c))
    elif isinstance(obj, dict):
        for k, v in obj.items():
            hits += scan(v, path + "." + k, pat)
    elif isinstance(obj, list):
        for i, v in enumerate(obj):
            hits += scan(v, path + "[%d]" % i, pat)
    return hits


# --- fix 1+2: sign error g = tau dtheta/dt -> g = -tau dtheta/dt (paper eq 7)
pat_sign = "g = \\tau\\,d\\theta/dt"
print("sign hits:", scan(d, pat=pat_sign))
d, n = replace_all(d, pat_sign, "g = -\\tau\\,d\\theta/dt")
assert n == 2, "expected 2 sign fixes, got %d" % n
fixes.append("eq7 explanation and method: g = -tau dtheta/dt (missing minus sign, per paper eq 7)")

# --- fixes 3-5: broken inline math spans
pat_mu = "\\$\\omega_k^$\\mu"
hits = scan(d, pat=pat_mu)
assert len(hits) == 2, "mu glitch sites: %s" % hits
d, n = replace_all(d, pat_mu, "$\\omega_k^\\mu$")
assert n == 2
pat_nu = "\\$\\omega_k^$\\nu"
hits = scan(d, pat=pat_nu)
assert len(hits) == 1, "nu glitch sites: %s" % hits
d, n = replace_all(d, pat_nu, "$\\omega_k^\\nu$")
assert n == 1
fixes.append("repaired 3 broken inline-math spans in key_equations explanations (omega_k^mu x2, omega_k^nu)")

# --- pseudocode fixes
pc = d["pseudocode"]
code = pc["code"]

old = "g = loss_grad(task, theta)"
assert code.count(old) == 1, "pc anchor g"
code = code.replace(old,
    "g_task = loss_grad(task, theta)\n"
    "        g = g_task + 2 * c * Omega * (theta - theta_tilde)  # penalized grad (eq 4)")

old = "omega += g * (theta - theta_prev)"
assert code.count(old) == 1, "pc anchor omega"
code = code.replace(old, "omega -= g_task * (theta - theta_prev)")

old = "# Step 2: online credit g_k * theta'_k"
assert code.count(old) == 1, "pc anchor step2 comment"
code = code.replace(old, "# Step 2: online credit -g_k * theta'_k (eq 3)")

old = "# fresh optimizer each task"
assert code.count(old) == 1, "pc anchor optimizer comment"
code = code.replace(old, "# split-task runs reset state (permuted keeps it)")

pc["code"] = code
fixes.append("pseudocode: omega accumulates -g_task*(theta-theta_prev) per eq 3 (was +g)")
fixes.append("pseudocode: descent gradient now includes the eq-4 penalty term 2*c*Omega*(theta-theta_tilde)")
fixes.append("pseudocode comments: eq-3 credit sign; optimizer reset scoped to split-task runs")

# --- walkthrough step 5: optimizer reset is not universal (permuted MNIST keeps Adam state)
w4 = d["walkthrough"][4]
assert w4["what"].count("and the optimizer state resets.") == 1, "wt4 anchor"
w4["what"] = w4["what"].replace("and the optimizer state resets.",
    "and the optimizer state resets on split-task runs.")
fixes.append("walkthrough step 5: optimizer reset scoped to split-task runs (permuted MNIST keeps state)")

with open(P, "w") as f:
    json.dump(d, f, indent=2, ensure_ascii=False)
    f.write("\n")
print("OK")
for x in fixes:
    print("-", x)