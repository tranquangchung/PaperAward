#!/usr/bin/env python3
"""Turn plain-text symbols like 't_model_stop', 'X_hat', 'pi_theta', 'D_KL' in
key_equations[].symbols[].symbol into proper LaTeX (KaTeX renders that field).
  python3 tools/fix_symbols.py [--check] [files...]   (default: all papers + foundations)
Skips files that tools/claude_review_next.py --check calls UNSAFE (Qwen may be editing)."""
import glob, json, re, subprocess, sys
GREEK = "alpha beta gamma delta epsilon varepsilon zeta eta theta vartheta iota kappa lambda mu nu xi pi rho sigma tau upsilon phi varphi chi psi omega Gamma Delta Theta Lambda Xi Pi Sigma Phi Psi Omega".split()
ACC = {"hat": "\\hat", "tilde": "\\tilde", "bar": "\\bar", "dot": "\\dot", "vec": "\\vec"}
PAT = re.compile(r'^\$?(\\?[A-Za-z]+)_([A-Za-z]{2,}[A-Za-z0-9_]*)\$?$')
def base(b):
    b = b.lstrip("\\")
    return "\\" + b if b in GREEK else b
def conv(sym):
    m = PAT.match(sym.strip())
    if not m: return None
    b, rest = m.group(1), m.group(2)
    parts = rest.split("_")
    if parts[0] in ACC and len(parts) == 1:                 # X_hat -> \hat{X}
        return ACC[parts[0]] + "{" + base(b) + "}"
    if rest in GREEK:                                       # pi_theta -> \pi_{\theta}
        return base(b) + "_{\\" + rest + "}"
    if len(parts) == 1 and len(rest) <= 2 and rest.islower():
        return base(b) + "_{" + rest + "}"                  # A_ij -> A_{ij}
    if len(parts) > 1 and len(parts[-1]) == 1:              # h_pred_v -> h_{\text{pred},v}
        return base(b) + "_{\\text{" + " ".join(parts[:-1]) + "}," + parts[-1] + "}"
    if len(parts) == 1 and len(rest) <= 4 and rest.isupper():
        return base(b) + "_{\\mathrm{" + rest + "}}"        # D_KL -> D_{\mathrm{KL}}
    return base(b) + "_{\\text{" + " ".join(parts) + "}}"  # t_model_stop -> t_{\text{model stop}}
def main():
    check = "--check" in sys.argv
    files = [a for a in sys.argv[1:] if a.endswith(".json")] or \
        glob.glob("data/papers/*/*.json") + glob.glob("data/foundations/*.json")
    n = skipped = 0
    for f in files:
        try: d = json.load(open(f, encoding="utf-8"))
        except Exception: continue
        changes = []
        for e in d.get("key_equations") or []:
            for s in e.get("symbols") or []:
                if isinstance(s, dict) and isinstance(s.get("symbol"), str):
                    new = conv(s["symbol"])
                    if new and new != s["symbol"]:
                        changes.append((s["symbol"], new)); s["symbol"] = new
        if not changes: continue
        safe = "SAFE" if "--nosafe" in sys.argv else subprocess.run([sys.executable, "tools/claude_review_next.py", "--check", f],
                              capture_output=True, text=True).stdout.strip()
        if safe != "SAFE":
            skipped += 1; print("SKIP", f, safe); continue
        n += len(changes)
        if "--quiet" not in sys.argv: print(f, "; ".join(f"{a} -> {b}" for a, b in changes))
        if not check:
            json.dump(d, open(f, "w", encoding="utf-8"), ensure_ascii=False, indent=2)
    print(("would fix" if check else "fixed"), n, "symbols; skipped files:", skipped)
if __name__ == "__main__":
    main()
