#!/usr/bin/env python3
"""Wrap bare math in $...$ inside paper JSON prose fields (owner rule: formulas never bare)."""
import json, sys

SKIP = {"latex", "code", "pseudocode", "mermaid", "diagram"}

def dollar_paren(s):
    return s.replace(r"\(", "$").replace(r"\)", "$")

FIXES = {}

FIXES["data/papers/vision/adam-iclr2015.json"] = [
 (r"The first moment m_t is a momentum: m_t = β1·m_{t−1} + (1−β1)·g_t, with β1 = 0.9 by default.",
  r"The first moment $m_t$ is a momentum: $m_t = \beta_1 m_{t-1} + (1-\beta_1) g_t$, with $\beta_1 = 0.9$ by default."),
 (r"The second moment v_t is a raw second-moment estimate: v_t = β2·v_{t−1} + (1−β2)·g_t², with β2 = 0.999.",
  r"The second moment $v_t$ is a raw second-moment estimate: $v_t = \beta_2 v_{t-1} + (1-\beta_2) g_t^2$, with $\beta_2 = 0.999$."),
 (r"at step t, the expectation of m_t is (1−β1^t)·E[g], not E[g]. Dividing by (1−β1^t) for the first moment and (1−β2^t) for the second",
  r"at step $t$, the expectation of $m_t$ is $(1-\beta_1^t)E[g]$, not $E[g]$. Dividing by $(1-\beta_1^t)$ for the first moment and $(1-\beta_2^t)$ for the second"),
 (r"when β2 is close to 1 (0.999, 0.9999",
  r"when $\beta_2$ is close to 1 (0.999, 0.9999"),
 (r"across a wide grid of α, β1, β2 and shows that without bias correction, β2 close to 1 destabilizes",
  r"across a wide grid of $\alpha$, $\beta_1$, $\beta_2$ and shows that without bias correction, $\beta_2$ close to 1 destabilizes"),
 (r"numerical stability: θ_t = θ_{t−1} − α·m̂_t/(√v̂_t + ε), with α = 0.001 and ε = 1e−8 as good defaults.",
  r"numerical stability: $\theta_t = \theta_{t-1} - \alpha\hat{m}_t/(\sqrt{\hat{v}_t} + \varepsilon)$, with $\alpha = 0.001$ and $\varepsilon = 10^{-8}$ as good defaults."),
 (r"step is approximately bounded by α: since |m̂| ≤ √v̂ in rough terms, |Δθ| ≲ α, giving",
  r"step is approximately bounded by $\alpha$: since $|\hat{m}| \le \sqrt{\hat{v}}$ in rough terms, $|\Delta\theta| \lesssim \alpha$, giving"),
 (r"The paper proves an O(√T) regret bound",
  r"The paper proves an $O(\sqrt{T})$ regret bound"),
 (r"provided α decays as t^(−1/2) and β1 decays toward zero",
  r"provided $\alpha$ decays as $t^{-1/2}$ and $\beta_1$ decays toward zero"),
 (r"replace √v̂_t with the infinity-norm estimate u_t = max(β2·u_{t−1}, |g_t|)",
  r"replace $\sqrt{\hat{v}_t}$ with the infinity-norm estimate $u_t = \max(\beta_2 u_{t-1}, |g_t|)$"),
 (r"more strictly (|Δt| ≤ α exactly)",
  r"more strictly ($|\Delta t| \le \alpha$ exactly)"),
 (r"The same defaults (α = 0.001, β1 = 0.9, β2 = 0.999, ε = 1e−8, mini-batch 128) are used",
  r"The same defaults ($\alpha = 0.001$, $\beta_1 = 0.9$, $\beta_2 = 0.999$, $\varepsilon = 10^{-8}$, mini-batch 128) are used"),
 (r"(784-d inputs, α with 1/√t decay as the theory suggests)",
  r"(784-d inputs, $\alpha$ with $1/\sqrt{t}$ decay as the theory suggests)"),
 (r"v̂_t collapses toward zero after a few epochs and is dominated by ε, so",
  r"$\hat{v}_t$ collapses toward zero after a few epochs and is dominated by $\varepsilon$, so"),
]

FIXES["data/papers/speech/star-icassp2024.json"] = [
 (r"The added cost is the matrix product itself, O(N^2 d) per layer",
  r"The added cost is the matrix product itself, $O(N^2 d)$ per layer"),
]

FIXES["data/papers/speech/effuse-interspeech2024.json"] = [
 (r"## Why prediction is plausible: an R² analysis",
  r"## Why prediction is plausible: an $R^2$ analysis"),
]

FIXES["data/papers/nlp/cogen-emnlp2024.json"] = [
 (r"Deployment is round-based: round rho begins by interacting",
  r"Deployment is round-based: round $\rho$ begins by interacting"),
 (r"using the current parameters theta_rho, recording",
  r"using the current parameters $\theta_\rho$, recording"),
 (r"to estimate theta_{rho+1}, which is deployed",
  r"to estimate $\theta_{\rho+1}$, which is deployed"),
 (r"map directly to a binary reward r in {-1, +1}",
  r"map directly to a binary reward $r \in \{-1, +1\}$"),
 (r"the listener probability raised to lambda_l times the speaker probability of the utterance raised to 1 - lambda_l, normalized exactly over the 10 targets (lambda_l = 0.5 in experiments)",
  r"the listener probability raised to $\lambda_l$ times the speaker probability of the utterance raised to $1 - \lambda_l$, normalized exactly over the 10 targets ($\lambda_l = 0.5$ in experiments)"),
 (r"Generation uses the analogous form with lambda_s, but enumerating",
  r"Generation uses the analogous form with $\lambda_s$, but enumerating"),
 (r"toward short utterances, so lambda_s = 0 performs best",
  r"toward short utterances, so $\lambda_s = 0$ performs best"),
 (r"(log P goes to minus infinity)",
  r"($\log P$ goes to minus infinity)"),
]

PRE = {
 "data/papers/speech/star-icassp2024.json": dollar_paren,
 "data/papers/speech/effuse-interspeech2024.json": dollar_paren,
}

def walk(v, path, counts):
    if isinstance(v, dict):
        return {k: (x if k in SKIP else walk(x, path + "." + k, counts)) for k, x in v.items()}
    if isinstance(v, list):
        return [walk(x, f"{path}[{i}]", counts) for i, x in enumerate(v)]
    if isinstance(v, str):
        s = v
        pre = PRE.get(CUR)
        if pre: s = pre(s)
        for old, new in FIXES[CUR]:
            if old in s:
                s = s.replace(old, new)
                counts[old] = counts.get(old, 0) + 1
        return s
    return v

total = 0
for path in sys.argv[1:]:
    global CUR
    CUR = path
    d = json.load(open(path))
    counts = {}
    d2 = walk(d, "", counts)
    unused = [o[:60] for o, _ in FIXES[path] if o not in counts]
    if unused:
        print(f"UNUSED in {path}:")
        for u in unused: print("  ", u)
    with open(path, "w") as f:
        json.dump(d2, f, indent=2, ensure_ascii=False)
        f.write("\n")
    n = sum(counts.values()); total += n
    print(f"{path}: {n} replacements")
print("total:", total)